<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Management;
use App\Models\Scheme;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\ManagementPaymentCalculation;

class ManagementPaymentCalculationController extends Controller
{
    public function show(Request $request, int $managementId)
    {
        $request->validate([
            'scheme_id' => 'required|integer|exists:schemes,id',
        ]);

        $schemeId = (int) $request->scheme_id;

        /* ── Management & Scheme ───────────────────────────── */
        $management = Management::withTrashed()->find($managementId);
        if (!$management) {
            return response()->json(['message' => 'Management not found.'], 404);
        }
        $scheme = Scheme::find($schemeId);
        if (!$scheme) {
            return response()->json(['message' => 'Scheme not found.'], 404);
        }
        $totalDraws = (int) ($scheme->total_draws ?? 1);
        
        // Use Scheme's management_commission (fallback to scheme commission)
        $commRate = (float) ($scheme->management_commission > 0 ? $scheme->management_commission : ($scheme->commission ?? 0));

        /* ── Installment Rates ────────────────────────────── */
        $installmentAmounts = [];
        try {
            $installmentAmounts = DB::table('installments')
                ->where('scheme_id', $schemeId)
                ->orderBy('draw_number')
                ->pluck('amount')->toArray();
        } catch (\Exception $e) { }
        
        if (empty($installmentAmounts)) {
            $installmentAmounts = array_fill(0, $totalDraws, (float) $scheme->ticket_price);
        }

        /* ── Get all customers under this management for this scheme ── */
        $mgmtSubAgentIds = DB::table('sub_agents')
            ->join('agents', 'sub_agents.agent_id', '=', 'agents.id')
            ->join('field_masters', 'agents.field_master_id', '=', 'field_masters.id')
            ->where('field_masters.management_id', $managementId)
            ->pluck('sub_agents.id');

        $allCustomers = DB::table('customers')
            ->where('scheme_id', $schemeId)
            ->where('is_active', true)
            ->whereIn('sub_agent_id', $mgmtSubAgentIds)
            ->select('id', 'sub_agent_id', 'draw_payments')
            ->get();

        // Total tickets across all draws (count of all 'paid' statuses)
        $mgmtTicketsCount = $allCustomers->sum(function ($c) {
            $payments = json_decode($c->draw_payments, true) ?? [];
            return collect($payments)->filter(fn($status) => $status === 'paid')->count();
        });

        /* ── Saved Calc Records ────────────────────────────── */
        $calcRecords = collect();
        try {
            $calcRecords = DB::table('management_payment_calculations')
                ->where('management_id', $managementId)
                ->where('scheme_id', $schemeId)
                ->get()->keyBy('draw_number');
        } catch (\Exception $e) { }

        /* ── Build Draw Rows ──────────────────────────────── */
        $drawRows = [];
        $totals   = ['tickets' => 0, 'commission' => 0, 'deposit' => 0, 'pending' => 0];

        for ($dn = 1; $dn <= $totalDraws; $dn++) {
            $rate = (float) ($installmentAmounts[$dn - 1] ?? (float) $scheme->ticket_price);
            
            // Count customers who have 'paid' status for this draw number
            $ticketCount = $allCustomers->filter(function ($c) use ($dn) {
                $payments = json_decode($c->draw_payments, true) ?? [];
                return ($payments[$dn] ?? 'pending') === 'paid';
            })->count();

            $commission  = $ticketCount * $commRate;

            $calc        = $calcRecords->get($dn);
            $deposit     = $calc ? (float) $calc->deposit : 0.0; // Deposit = Commission Paid
            $pending     = max(0.0, $commission - $deposit);

            $drawRows[] = [
                'draw_number'      => $dn,
                'installment_rate' => $rate,
                'ticket_count'     => $ticketCount,
                'commission'       => round($commission, 2),
                'deposit'          => round($deposit, 2),
                'pending'          => round($pending, 2),
                'payment_date'     => $calc->payment_date ?? null,
                'notes'            => $calc->notes ?? null,
                'nondh'            => $calc->nondh ?? null,
                'user'             => $calc->user ?? null,
                'record_id'        => $calc->id ?? null,
            ];

            $totals['commission'] += $commission;
            $totals['deposit']    += $deposit;
            $totals['pending']    += $pending;
        }
        
        $totals['tickets'] = $mgmtTicketsCount;

        /* ── Build Hierarchy (FM -> Agent -> SA) ───────────── */
        $hierarchyData = DB::table('sub_agents')
            ->join('agents', 'sub_agents.agent_id', '=', 'agents.id')
            ->join('field_masters', 'agents.field_master_id', '=', 'field_masters.id')
            ->where('field_masters.management_id', $managementId)
            ->select(
                'field_masters.id as fm_id', 'field_masters.fm_code', 'field_masters.name as fm_name',
                'agents.id as agent_id', 'agents.agent_code', 'agents.name as agent_name',
                'sub_agents.id as sub_agent_id', 'sub_agents.sub_agent_code', 'sub_agents.name as sub_agent_name'
            )->get();

        $drawNumberFilter = $request->query('draw_number');

        if ($drawNumberFilter) {
            // When a specific draw is selected, count customers who have 'paid' for that draw
            $saTickets = collect();
            foreach ($hierarchyData->pluck('sub_agent_id')->unique() as $saId) {
                $count = $allCustomers->filter(function ($c) use ($saId, $drawNumberFilter) {
                    if ($c->sub_agent_id != $saId) return false;
                    $payments = json_decode($c->draw_payments, true) ?? [];
                    return ($payments[$drawNumberFilter] ?? 'pending') === 'paid';
                })->count();
                if ($count > 0) {
                    $saTickets[$saId] = $count;
                }
            }
            $saTickets = collect($saTickets);
        } else {
            // When no draw is selected, count total 'paid' tickets across all draws per sub-agent
            $saTickets = collect();
            foreach ($hierarchyData->pluck('sub_agent_id')->unique() as $saId) {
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
        foreach ($hierarchyData->pluck('sub_agent_id')->unique() as $saId) {
            $baseCount = $allCustomers->filter(fn($c) => $c->sub_agent_id == $saId)->count();
            if ($baseCount > 0) {
                $saBaseTickets[$saId] = $baseCount;
            }
        }

        $saDeposits = collect();
        try {
            $saDeposits = DB::table('sub_agent_payment_calculations')->where('scheme_id', $schemeId)
                ->whereIn('sub_agent_id', $hierarchyData->pluck('sub_agent_id'))
                ->groupBy('sub_agent_id')
                ->selectRaw('sub_agent_id, SUM(deposit) as total_deposit')
                ->pluck('total_deposit', 'sub_agent_id');
        } catch (\Exception $e) {}

        $fmGroupsRaw = [];
        $grandTotalTickets = 0;

        foreach($hierarchyData as $row) {
            $tickets = (int) $saTickets->get($row->sub_agent_id, 0);
            $baseTickets = (int) $saBaseTickets->get($row->sub_agent_id, 0);
            $deposit = (float) $saDeposits->get($row->sub_agent_id, 0);
            $pending = max(0, ($tickets * $scheme->ticket_price) - $deposit);

            if (!isset($fmGroupsRaw[$row->fm_id])) {
                $fmGroupsRaw[$row->fm_id] = [
                    'fm_id' => $row->fm_id, 'fm_code' => $row->fm_code, 'fm_name' => $row->fm_name,
                    'total_tickets' => 0, 'total_deposit' => 0, 'total_pending' => 0, 'agents' => []
                ];
            }
            if (!isset($fmGroupsRaw[$row->fm_id]['agents'][$row->agent_id])) {
                $fmGroupsRaw[$row->fm_id]['agents'][$row->agent_id] = [
                    'agent_id' => $row->agent_id, 'agent_code' => $row->agent_code, 'agent_name' => $row->agent_name,
                    'total_tickets' => 0, 'total_deposit' => 0, 'total_pending' => 0, 'sub_agents' => []
                ];
            }

            $fmGroupsRaw[$row->fm_id]['agents'][$row->agent_id]['sub_agents'][] = [
                'sub_agent_id'      => $row->sub_agent_id,
                'sub_agent_code'    => $row->sub_agent_code,
                'sub_agent_name'    => $row->sub_agent_name,
                'ticket_count'      => $tickets,
                'base_ticket_count' => $baseTickets,
                'deposit'           => round($deposit, 2),
                'pending'           => round($pending, 2),
            ];

            $fmGroupsRaw[$row->fm_id]['agents'][$row->agent_id]['total_tickets'] += $tickets;
            $fmGroupsRaw[$row->fm_id]['agents'][$row->agent_id]['total_deposit'] += $deposit;
            $fmGroupsRaw[$row->fm_id]['agents'][$row->agent_id]['total_pending'] += $pending;

            $fmGroupsRaw[$row->fm_id]['total_tickets'] += $tickets;
            $fmGroupsRaw[$row->fm_id]['total_deposit'] += $deposit;
            $fmGroupsRaw[$row->fm_id]['total_pending'] += $pending;

            $grandTotalTickets += $tickets; 
        }

        $fmGroups = [];
        foreach($fmGroupsRaw as $fm) {
            $fm['agents'] = array_values($fm['agents']);
            $fmGroups[] = $fm;
        }

        return response()->json([
            'data' => [
                'management' => [
                    'id'              => $management->id,
                    'management_code' => $management->management_code ?? $management->id,
                    'name'            => $management->name,
                    'phone'           => $management->phone ?? '',
                    'village'         => $management->village ?? '',
                    'photo'           => $management->photo ?? null,
                    'commission'      => $commRate,
                ],
                'scheme_id'           => $schemeId,
                'scheme_name'         => $scheme->scheme_name,
                'scheme_image'        => $scheme->image ?? null,
                'ticket_price'        => (float) $scheme->ticket_price,
                'commission_rate'     => $commRate,
                'total_draws'         => $totalDraws,
                'draw_numbers'        => range(1, $totalDraws),
                'draw_rows'           => $drawRows,
                'totals'              => $totals,
                'fm_groups'           => $fmGroups,
                'grand_totals'        => [
                    'total_tickets'    => $grandTotalTickets,
                    'total_commission' => $grandTotalTickets * $commRate,
                ]
            ],
        ]);
    }

    public function recordPayment(Request $request)
    {
        $request->validate([
            'management_id' => 'required|integer|exists:managements,id',
            'scheme_id'     => 'required|integer|exists:schemes,id',
            'draw_number'   => 'required|integer|min:1',
            'amount'        => 'required|numeric|min:0',
        ]);

        $managementId = $request->management_id;
        $schemeId     = $request->scheme_id;
        $drawNumber   = $request->draw_number;
        $deposit      = (float) $request->amount; // This is the Commission Paid Amount
        $notes        = $request->notes ?? null;
        $nondh        = $request->nondh ?? null;
        $userName     = auth()->user()?->name ?? 'admin';

        DB::beginTransaction();
        try {
            $existing = ManagementPaymentCalculation::where('management_id', $managementId)->where('scheme_id', $schemeId)->where('draw_number', $drawNumber)->first();

            if ($existing) {
                $newDeposit = $existing->deposit + $deposit;
                ManagementPaymentCalculation::where('id', $existing->id)->update([
                    'deposit' => $newDeposit, 'notes' => $notes, 'nondh' => $nondh, 
                    'payment_date' => now()->toDateString(), 'user' => $userName, 'updated_at' => now(),
                ]);
            } else {
                $newDeposit = $deposit;
                ManagementPaymentCalculation::create([
                    'management_id' => $managementId, 'scheme_id' => $schemeId, 'draw_number' => $drawNumber,
                    'deposit' => $deposit, 'rent' => 0, 'notes' => $notes, 'nondh' => $nondh,
                    'payment_date' => now()->toDateString(), 'user' => $userName, 'created_at' => now(), 'updated_at' => now(),
                ]);
            }
            DB::commit();
            return response()->json(['message' => 'Payment recorded successfully.', 'deposit' => $newDeposit]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Failed to record payment: ' . $e->getMessage()], 500);
        }
    }
}