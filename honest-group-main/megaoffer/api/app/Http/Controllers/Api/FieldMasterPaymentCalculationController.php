<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FieldMaster;
use App\Models\Scheme;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\FieldMasterPaymentCalculation;

class FieldMasterPaymentCalculationController extends Controller
{
    /**
     * GET /api/admin/field-masters/payment-calculation/{fieldMasterId}?scheme_id=1
     */
    public function show(Request $request, int $fieldMasterId)
    {
        $request->validate([
            'scheme_id' => 'required|integer|exists:schemes,id',
        ]);

        $schemeId = (int) $request->scheme_id;

        /* ── Field Master ───────────────────────────── */
        $fieldMaster = FieldMaster::withoutGlobalScope('not_promoted')->withTrashed()->find($fieldMasterId);
        if (!$fieldMaster) {
            return response()->json(['message' => 'Field Master not found.'], 404);
        }

        /* ── Scheme ───────────────────────────── */
        $scheme = Scheme::find($schemeId);
        if (!$scheme) {
            return response()->json(['message' => 'Scheme not found.'], 404);
        }
        $totalDraws = (int) ($scheme->total_draws ?? 1);
        
        // Use Scheme's field_master_commission (fallback to scheme commission)
        $commRate = (float) ($scheme->field_master_commission > 0 ? $scheme->field_master_commission : ($scheme->commission ?? 0));

        /* ── Installment rates ─────────────────── */
        $installmentAmounts = [];
        try {
            $installmentAmounts = DB::table('installments')
                ->where('scheme_id', $schemeId)
                ->orderBy('installment_number')
                ->pluck('amount')
                ->toArray();
        } catch (\Exception $e) {
            $installmentAmounts = [];
        }
        if (empty($installmentAmounts)) {
            $installmentAmounts = array_fill(0, $totalDraws, (float) $scheme->ticket_price);
        }
        $schemeTotalValue = array_sum($installmentAmounts);

        /* ── Get all customers under this field master for this scheme ── */
        $fmSubAgentIds = DB::table('sub_agents')
            ->join('agents', 'sub_agents.agent_id', '=', 'agents.id')
            ->where('agents.field_master_id', $fieldMasterId)
            ->pluck('sub_agents.id');

        $allCustomers = DB::table('customers')
            ->where('scheme_id', $schemeId)
            ->where('is_active', true)
            ->whereIn('sub_agent_id', $fmSubAgentIds)
            ->select('id', 'sub_agent_id', 'draw_payments')
            ->get();

        // Total tickets across all draws (count of all 'paid' statuses)
        $fmTicketsCount = $allCustomers->sum(function ($c) {
            $payments = json_decode($c->draw_payments, true) ?? [];
            return collect($payments)->filter(fn($status) => $status === 'paid')->count();
        });

        /* ── Saved calc records ────────────────── */
        $calcRecords = collect();
        try {
            $calcRecords = DB::table('field_master_payment_calculations')
                ->where('field_master_id', $fieldMasterId)
                ->where('scheme_id', $schemeId)
                ->get()
                ->keyBy('draw_number');
        } catch (\Exception $e) {
            // Table may not exist yet
        }

        /* ── Build rows ────────────────────────── */
        $drawRows = [];
        $totals   = [
            'tickets'         => 0,
            'total_amount'    => 0,
            'commission'      => 0,
            'rent'            => 0,
            'advance_balance' => 0,
            'net_total'       => 0,
            'deposit'         => 0,
            'pending'         => 0,
        ];

        for ($dn = 1; $dn <= $totalDraws; $dn++) {
            $rate = (float) ($installmentAmounts[$dn - 1] ?? (float) $scheme->ticket_price);

            // Count customers who have 'paid' status for this draw number
            $ticketCount = $allCustomers->filter(function ($c) use ($dn) {
                $payments = json_decode($c->draw_payments, true) ?? [];
                return ($payments[$dn] ?? 'pending') === 'paid';
            })->count();

            $commission  = $ticketCount * $commRate;
            $totalAmount = $ticketCount * $rate;

            $calc           = $calcRecords->get($dn);
            $rent           = $calc ? (float) $calc->rent            : 0.0;
            $advanceBalance = $calc ? (float) $calc->advance_balance : 0.0;
            $deposit        = $calc ? (float) $calc->deposit         : 0.0;
            $notes          = $calc->notes        ?? null;
            $nondh          = $calc->nondh         ?? null;
            $user           = $calc->user          ?? null;
            $paymentDate    = $calc->payment_date  ?? null;
            $recordId       = $calc->id            ?? null;

            $netTotal = max(0.0, $totalAmount - $commission - $rent + $advanceBalance);
            $pending  = max(0.0, $netTotal - $deposit);

            $drawRows[] = [
                'draw_number'      => $dn,
                'installment_rate' => $rate,
                'ticket_count'     => $ticketCount,
                'total_amount'     => round($totalAmount, 2),
                'commission'       => round($commission, 2),
                'rent'             => round($rent, 2),
                'advance_balance'  => round($advanceBalance, 2),
                'net_total'        => round($netTotal, 2),
                'deposit'          => round($deposit, 2),
                'pending'          => round($pending, 2),
                'payment_date'     => $paymentDate,
                'notes'            => $notes,
                'nondh'            => $nondh,
                'user'             => $user,
                'record_id'        => $recordId,
            ];

            $totals['total_amount']    += $totalAmount;
            $totals['commission']      += $commission;
            $totals['rent']            += $rent;
            $totals['advance_balance'] += $advanceBalance;
            $totals['net_total']       += $netTotal;
            $totals['deposit']         += $deposit;
            $totals['pending']         += $pending;
        }
        
        $totals['tickets'] = $fmTicketsCount;

        foreach ($totals as $k => $v) {
            $totals[$k] = round($v, 2);
        }

        /* ── Build Agent / Sub Agent Groups ─────────── */
        $subAgentsData = DB::table('sub_agents')
            ->join('agents', 'sub_agents.agent_id', '=', 'agents.id')
            ->where('agents.field_master_id', $fieldMasterId)
            ->select(
                'agents.id as agent_id', 'agents.agent_code', 'agents.name as agent_name',
                'sub_agents.id as sub_agent_id', 'sub_agents.sub_agent_code', 'sub_agents.name as sub_agent_name'
            )
            ->get();

        $drawNumberFilter = $request->query('draw_number');

        $saLastDrawTickets = collect();
        // --- Added for Baki Rakam calculation (Using Subscription Ledger) ---
        $saPreviousPending = collect();
        $saLastDrawPayment = collect();
        
        if ($drawNumberFilter > 1) {
            $lastDrawNumber = $drawNumberFilter - 1;
            $saIds = $subAgentsData->pluck('sub_agent_id');
            
            // Fetch Last Draw Deposit (Amount paid in Draw N-1)
            $lastDrawPayments = DB::table('subscriptions')
                ->where('scheme_id', $schemeId)
                ->whereIn('sub_agent_id', $saIds)
                ->whereNull('deleted_at')
                ->where('draw_number', $lastDrawNumber)
                ->select('sub_agent_id', DB::raw('SUM(deposit) as last_draw_deposit'))
                ->groupBy('sub_agent_id')
                ->pluck('last_draw_deposit', 'sub_agent_id');
                
            foreach ($lastDrawPayments as $saId => $depositAmount) {
                $saLastDrawPayment[$saId] = (float) $depositAmount;
            }
            
            // Fetch the ledger data UP TO lastDrawNumber
            $ledgerTotals = DB::table('subscriptions')
                ->where('scheme_id', $schemeId)
                ->whereIn('sub_agent_id', $saIds)
                ->whereNull('deleted_at')
                ->where('draw_number', '<=', $lastDrawNumber)
                ->select(
                    'sub_agent_id',
                    DB::raw('SUM(net_total) as total_charged'),
                    DB::raw('SUM(deposit) as total_deposited')
                )
                ->groupBy('sub_agent_id')
                ->get();
                
            foreach ($ledgerTotals as $lt) {
                $charged = (float) $lt->total_charged;
                $deposited = (float) $lt->total_deposited;
                $saPreviousPending[$lt->sub_agent_id] = max(0.0, $charged - $deposited);
            }
        }
        // ----------------------------------------

        if ($drawNumberFilter) {
            // When a specific draw is selected, count customers who have 'paid' for that draw
            $saTickets = collect();
            $lastDrawNumber = $drawNumberFilter - 1;
            foreach ($subAgentsData->pluck('sub_agent_id')->unique() as $saId) {
                $count = 0;
                $lastDrawCount = 0;
                foreach ($allCustomers as $c) {
                    if ($c->sub_agent_id == $saId) {
                        $payments = json_decode($c->draw_payments, true) ?? [];
                        if (($payments[$drawNumberFilter] ?? 'pending') === 'paid') {
                            $count++;
                        }
                        if ($lastDrawNumber > 0 && ($payments[$lastDrawNumber] ?? 'pending') === 'paid') {
                            $lastDrawCount++;
                        }
                    }
                }
                if ($count > 0) $saTickets[$saId] = $count;
                if ($lastDrawCount > 0) $saLastDrawTickets[$saId] = $lastDrawCount;
            }
            $saTickets = collect($saTickets);
        } else {
            // When no draw is selected, count total 'paid' tickets across all draws per sub-agent
            $saTickets = collect();
            foreach ($subAgentsData->pluck('sub_agent_id')->unique() as $saId) {
                $count = $allCustomers->filter(fn($c) => $c->sub_agent_id == $saId)->sum(function ($c) {
                    $payments = json_decode($c->draw_payments, true) ?? [];
                    return collect($payments)->filter(fn($status) => $status === 'paid')->count();
                });
                if ($count > 0) {
                    $saTickets[$saId] = $count;
                }
            }
            $saTickets = collect($saTickets);
        }

        $saBaseTickets = collect();
        foreach ($subAgentsData->pluck('sub_agent_id')->unique() as $saId) {
            $baseCount = $allCustomers->filter(fn($c) => $c->sub_agent_id == $saId)->count();
            if ($baseCount > 0) {
                $saBaseTickets[$saId] = $baseCount;
            }
        }

        // Note: Deposits for sub-agents are fetched from `sub_agent_payment_calculations`
        $saDeposits = collect();
        try {
            $saDeposits = DB::table('sub_agent_payment_calculations')
                ->where('scheme_id', $schemeId)
                ->whereIn('sub_agent_id', $subAgentsData->pluck('sub_agent_id'))
                ->groupBy('sub_agent_id')
                ->selectRaw('sub_agent_id, SUM(deposit) as total_deposit')
                ->pluck('total_deposit', 'sub_agent_id');
        } catch (\Exception $e) {}

        $agentGroupsRaw = [];
        $grandTotalTickets = 0;
        $grandTotalDeposit = 0;
        $grandTotalPending = 0;

        foreach($subAgentsData as $sa) {
            $tickets = (int) $saTickets->get($sa->sub_agent_id, 0);
            $baseTickets = (int) $saBaseTickets->get($sa->sub_agent_id, 0);
            $deposit = (float) $saDeposits->get($sa->sub_agent_id, 0);
            
            // Approximate pending calculation for the summary table
// Calculate pending based on ONE draw's ticket price instead of all draws
            $expectedAmount = $tickets * $scheme->ticket_price;
            $pending = max(0, $expectedAmount - $deposit);

            if (!isset($agentGroupsRaw[$sa->agent_id])) {
                $agentGroupsRaw[$sa->agent_id] = [
                    'agent_id'      => $sa->agent_id,
                    'agent_code'    => $sa->agent_code,
                    'agent_name'    => $sa->agent_name,
                    'sub_agents'    => [],
                    'total_tickets' => 0,
                    'total_deposit' => 0,
                    'total_pending' => 0,
                ];
            }

            $agentGroupsRaw[$sa->agent_id]['sub_agents'][] = [
                'sub_agent_id'      => $sa->sub_agent_id,
                'sub_agent_code'    => $sa->sub_agent_code,
                'sub_agent_name'    => $sa->sub_agent_name,
                'ticket_count'      => $tickets,
                'last_draw_tickets' => (int) $saLastDrawTickets->get($sa->sub_agent_id, 0),
                'last_draw_payment' => (float) $saLastDrawPayment->get($sa->sub_agent_id, 0),
                'previous_pending'  => (float) $saPreviousPending->get($sa->sub_agent_id, 0),
                'base_ticket_count' => $baseTickets,
                'deposit'           => round($deposit, 2),
                'pending'           => round($pending, 2),
            ];
            
            $agentGroupsRaw[$sa->agent_id]['total_tickets'] += $tickets;
            $agentGroupsRaw[$sa->agent_id]['total_deposit'] += $deposit;
            $agentGroupsRaw[$sa->agent_id]['total_pending'] += $pending;

            $grandTotalTickets += $tickets;
            $grandTotalDeposit += $deposit;
            $grandTotalPending += $pending;
        }

        // Re-index array so it serializes cleanly as a JSON list
        $agentGroups = array_values($agentGroupsRaw);

        return response()->json([
            'data' => [
                'field_master' => [
                    'id'         => $fieldMaster->id,
                    'fm_code'    => $fieldMaster->fm_code,
                    'name'       => $fieldMaster->name,
                    'phone'      => $fieldMaster->phone,
                    'village'    => $fieldMaster->village,
                    'photo'      => $fieldMaster->photo,
                    'commission' => $commRate,
                ],
                'scheme_id'           => $schemeId,
                'scheme_name'         => $scheme->scheme_name,
                'scheme_image'        => $scheme->image ?? null,
                'ticket_price'        => (float) $scheme->ticket_price,
                'commission_rate'     => $commRate,
                'total_draws'         => $totalDraws,
                'draw_numbers'        => range(1, $totalDraws),
                'installment_amounts' => $installmentAmounts,
                'draw_rows'           => $drawRows,
                'totals'              => $totals,
                'agent_groups'        => $agentGroups,
                'grand_totals'        => [
                    'total_tickets'    => $grandTotalTickets,
                    'total_deposit'    => $grandTotalDeposit,
                    'total_pending'    => $grandTotalPending,
                    'agav_commission'  => $totals['advance_balance'], // From upper rows
                    'commission_rate'  => $commRate,
                    'total_commission' => $grandTotalTickets * $commRate,
                ]
            ],
        ]);
    }

    /**
     * POST /api/admin/field-masters/record-payment-calc
     */
    public function recordPayment(Request $request)
    {
        $request->validate([
            'field_master_id' => 'required|integer|exists:field_masters,id',
            'scheme_id'       => 'required|integer|exists:schemes,id',
            'draw_number'     => 'required|integer|min:1',
            'amount'          => 'required|numeric|min:0',
            'rent'            => 'nullable|numeric|min:0',
            'notes'           => 'nullable|string|max:500',
            'nondh'           => 'nullable|string|max:500',
        ]);

        $fieldMasterId = $request->field_master_id;
        $schemeId      = $request->scheme_id;
        $drawNumber    = $request->draw_number;
        $deposit       = (float) $request->amount;
        $rent          = (float) ($request->rent ?? 0);
        $notes         = $request->notes ?? null;
        $nondh         = $request->nondh ?? null;
        $userName      = auth()->user()?->name ?? 'admin';

        DB::beginTransaction();
        try {
            $existing = FieldMasterPaymentCalculation::where('field_master_id', $fieldMasterId)
                ->where('scheme_id', $schemeId)
                ->where('draw_number', $drawNumber)
                ->first();

            if ($existing) {
                $newDeposit = $existing->deposit + $deposit;
                FieldMasterPaymentCalculation::where('id', $existing->id)
                    ->update([
                        'deposit'      => $newDeposit,
                        'rent'         => $rent,
                        'notes'        => $notes,
                        'nondh'        => $nondh,
                        'payment_date' => now()->toDateString(),
                        'user'         => $userName,
                        'updated_at'   => now(),
                    ]);
            } else {
                $newDeposit = $deposit;
                FieldMasterPaymentCalculation::create([
                    'field_master_id' => $fieldMasterId,
                    'scheme_id'       => $schemeId,
                    'draw_number'     => $drawNumber,
                    'deposit'         => $deposit,
                    'rent'            => $rent,
                    'advance_balance' => 0,
                    'notes'           => $notes,
                    'nondh'           => $nondh,
                    'payment_date'    => now()->toDateString(),
                    'user'            => $userName,
                    'created_at'      => now(),
                    'updated_at'      => now(),
                ]);
            }

            DB::commit();

            return response()->json([
                'message' => 'Payment recorded successfully.',
                'deposit' => $newDeposit,
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Failed to record payment: ' . $e->getMessage(),
            ], 500);
        }
    }
}