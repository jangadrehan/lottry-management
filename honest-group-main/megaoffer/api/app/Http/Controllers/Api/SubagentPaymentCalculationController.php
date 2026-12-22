<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SubAgent;
use App\Models\Scheme;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\SubAgentPaymentCalculation;

class SubAgentPaymentCalculationController extends Controller
{
    /**
     * GET /api/admin/subscriptions/payment-calculation/{subAgentId}?scheme_id=1
     */
    public function show(Request $request, int $subAgentId)
    {
        $request->validate([
            'scheme_id' => 'required|integer|exists:schemes,id',
        ]);

        $schemeId = (int) $request->scheme_id;

        /* ── Sub Agent with relations ─────────── */
        $subAgent = SubAgent::withoutGlobalScope('not_promoted')->withTrashed()->with([
            'agent' => fn($q) => $q->withoutGlobalScope('not_promoted')->withTrashed(),
            'agent.fieldMaster' => fn($q) => $q->withoutGlobalScope('not_promoted')->withTrashed(),
        ])->find($subAgentId);

        if (!$subAgent) {
            return response()->json(['message' => 'Sub Agent not found.'], 404);
        }

        /* ── Scheme ───────────────────────────── */
        $scheme = Scheme::find($schemeId);
        if (!$scheme) {
            return response()->json(['message' => 'Scheme not found.'], 404);
        }
        $totalDraws = (int) ($scheme->total_draws ?? 1);
        
        // Fetch commission directly from the newly added Scheme commission
        // $commRate   = (float) ($subAgent->commission ?? 0); // commented old logic
        $commRate   = (float) ($scheme->sub_agent_commission > 0 ? $scheme->sub_agent_commission : ($scheme->commission ?? 0));

        /* ── Installment rates — try multiple relationship names ── */
        $installmentAmounts = [];

        // Try the installments relationship (most common name in your codebase)
        try {
            $installmentAmounts = DB::table('installments')
                ->where('scheme_id', $schemeId)
                ->orderBy('draw_number')
                ->pluck('amount')
                ->toArray();
        } catch (\Exception $e) {
            $installmentAmounts = [];
        }

        // Fallback: fill with ticket_price
        if (empty($installmentAmounts)) {
            $installmentAmounts = array_fill(0, $totalDraws, (float) $scheme->ticket_price);
        }

        /* ── Subscriptions: SUM ticket_count & commission per draw ─ */
        $subscriptions = DB::table('subscriptions')
            ->where('sub_agent_id', $subAgentId)
            ->where('scheme_id', $schemeId)
            ->select(
                'draw_number',
                DB::raw('SUM(COALESCE(ticket_count, 0)) as ticket_count'),
                DB::raw('SUM(COALESCE(commission, 0)) as commission')
            )
            ->groupBy('draw_number')
            ->get()
            ->keyBy('draw_number');

        /* ── Separate calc table (deposit/rent/notes) ─────────────── */
        $calcRecords = collect();
        try {
            $calcRecords = DB::table('sub_agent_payment_calculations')
                ->where('sub_agent_id', $subAgentId)
                ->where('scheme_id', $schemeId)
                ->get()
                ->keyBy('draw_number');
        } catch (\Exception $e) {
            // Table may not exist yet — migration not run
            // Silently continue with empty collection
        }

        /* ── Build draw rows ──────────────────── */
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
            $rate        = (float) ($installmentAmounts[$dn - 1] ?? (float) $scheme->ticket_price);
            $sub         = $subscriptions->get($dn);
            $ticketCount = $sub ? (int) $sub->ticket_count : 0;
            $commission  = $sub ? (float) $sub->commission : ($ticketCount * $commRate);
            $totalAmount = $ticketCount * $rate;

            $calc           = $calcRecords->get($dn);
            $rent           = $calc ? (float) $calc->rent            : 0.0;
            $advanceBalance = $calc ? (float) $calc->advance_balance : 0.0;
            $deposit        = $calc ? (float) $calc->deposit         : 0.0;
            $notes          = $calc->notes          ?? null;
            $nondh          = $calc->nondh          ?? null;
            $user           = $calc->user           ?? null;
            $paymentDate    = $calc->payment_date   ?? null;
            $calcId         = $calc->id             ?? null;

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
                'subscription_id'  => $calcId,
            ];

            $totals['tickets']         += $ticketCount;
            $totals['total_amount']    += $totalAmount;
            $totals['commission']      += $commission;
            $totals['rent']            += $rent;
            $totals['advance_balance'] += $advanceBalance;
            $totals['net_total']       += $netTotal;
            $totals['deposit']         += $deposit;
            $totals['pending']         += $pending;
        }

        foreach ($totals as $k => $v) {
            $totals[$k] = round($v, 2);
        }

        /* ── Build response ───────────────────── */
        $fm = $subAgent->agent?->fieldMaster;

        return response()->json([
            'data' => [
                'sub_agent' => [
                    'id'             => $subAgent->id,
                    'sub_agent_code' => $subAgent->sub_agent_code,
                    'name'           => $subAgent->name,
                    'phone'          => $subAgent->phone,
                    'village'        => $subAgent->village,
                    'photo'          => $subAgent->photo,
                    'commission'     => (float) ($scheme->sub_agent_commission > 0 ? $scheme->sub_agent_commission : ($scheme->commission ?? 0)), // passed to frontend
                    'agent'          => [
                        'id'           => $subAgent->agent?->id,
                        'agent_code'   => $subAgent->agent?->agent_code,
                        'name'         => $subAgent->agent?->name,
                        'phone'        => $subAgent->agent?->phone,
                        'village'      => $subAgent->agent?->village,
                        'field_master' => $fm ? [
                            'name'    => $fm->name,
                            'fm_code' => $fm->fm_code,
                            'phone'   => $fm->phone,
                            'village' => $fm->village,
                        ] : null,
                    ],
                ],
                'scheme_id'           => $schemeId,
                'scheme_name'         => $scheme->scheme_name,
                'scheme_image'        => $scheme->image ?? null,
                'ticket_price'        => (float) $scheme->ticket_price,
                'commission_rate'     => $commRate, // ✅ Outputs SubAgent's specific commission
                'total_draws'         => $totalDraws,
                'draw_numbers'        => range(1, $totalDraws),
                'installment_amounts' => $installmentAmounts,
                'draw_rows'           => $drawRows,
                'totals'              => $totals,
            ],
        ]);
    }

    /**
     * POST /api/admin/subscriptions/record-payment-calc
     */
    public function recordPayment(Request $request)
    {
        $request->validate([
            'sub_agent_id' => 'required|integer|exists:sub_agents,id',
            'scheme_id'    => 'required|integer|exists:schemes,id',
            'draw_number'  => 'required|integer|min:1',
            'amount'       => 'required|numeric|min:0',
            'rent'         => 'nullable|numeric|min:0',
            'notes'        => 'nullable|string|max:500',
            'nondh'        => 'nullable|string|max:500',
        ]);

        $subAgentId = $request->sub_agent_id;
        $schemeId   = $request->scheme_id;
        $drawNumber = $request->draw_number;
        $deposit    = (float) $request->amount;
        $rent       = (float) ($request->rent ?? 0);
        $notes      = $request->notes ?? null;
        $nondh      = $request->nondh ?? null;
        $userName   = auth()->user()?->name ?? 'admin';

        DB::beginTransaction();
        try {
            $existing = SubAgentPaymentCalculation::where('sub_agent_id', $subAgentId)
                ->where('scheme_id', $schemeId)
                ->where('draw_number', $drawNumber)
                ->first();

            if ($existing) {
                $newDeposit = $existing->deposit + $deposit;
                SubAgentPaymentCalculation::where('id', $existing->id)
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
                SubAgentPaymentCalculation::create([
                    'sub_agent_id'    => $subAgentId,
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

    /**
     * Alias — same as show()
     */
    public function commissionReport(Request $request, int $subAgentId)
    {
        return $this->show($request, $subAgentId);
    }
}