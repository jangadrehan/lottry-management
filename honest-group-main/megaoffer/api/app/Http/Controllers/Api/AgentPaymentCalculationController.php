<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Agent;
use App\Models\Scheme;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\AgentPaymentCalculation;

class AgentPaymentCalculationController extends Controller
{
    public function show(Request $request, int $agentId)
    {
        $request->validate([
            'scheme_id' => 'required|integer|exists:schemes,id',
        ]);

        $schemeId = (int) $request->scheme_id;

        /* ── Agent & Scheme ───────────────────────────── */
        $agent = Agent::withoutGlobalScope('not_promoted')->withTrashed()->with([
            'fieldMaster' => function($q) {
                $q->withoutGlobalScope('not_promoted')->withTrashed();
            },
        ])->find($agentId);

        if (!$agent) {
            return response()->json(['message' => 'Agent not found.'], 404);
        }

        $scheme = Scheme::find($schemeId);
        if (!$scheme) {
            return response()->json(['message' => 'Scheme not found.'], 404);
        }
        $totalDraws = (int) ($scheme->total_draws ?? 1);
        
        // Use Scheme's agent_commission (fallback to scheme commission)
        $commRate = (float) ($scheme->agent_commission > 0 ? $scheme->agent_commission : ($scheme->commission ?? 0));


        /* ── Get all customers under this agent for this scheme ── */
        $agentSubAgentIds = DB::table('sub_agents')
            ->where('agent_id', $agentId)
            ->pluck('id');

        $allCustomers = DB::table('customers')
            ->where('scheme_id', $schemeId)
            ->where('is_active', true)
            ->whereIn('sub_agent_id', $agentSubAgentIds)
            ->select('id', 'sub_agent_id', 'draw_payments')
            ->get();

        // Total tickets across all draws (count of all 'paid' statuses)
        $agentTicketsCount = $allCustomers->sum(function ($c) {
            $payments = json_decode($c->draw_payments, true) ?? [];
            return collect($payments)->filter(fn($status) => $status === 'paid')->count();
        });

        /* ── Saved calc records ────────────────── */
        $calcRecords = collect();
        try {
            $calcRecords = DB::table('agent_payment_calculations')
                ->where('agent_id', $agentId)
                ->where('scheme_id', $schemeId)
                ->get()
                ->keyBy('draw_number');
        } catch (\Exception $e) { }

        /* ── Build rows ────────────────────────── */
        $drawRows = [];
        $totals   = [
            'tickets'    => 0,
            'commission' => 0,
            'deposit'    => 0,
            'pending'    => 0,
        ];

        for ($dn = 1; $dn <= $totalDraws; $dn++) {
            // Count customers who have 'paid' status for this draw number
            $ticketCount = $allCustomers->filter(function ($c) use ($dn) {
                $payments = json_decode($c->draw_payments, true) ?? [];
                return ($payments[$dn] ?? 'pending') === 'paid';
            })->count();

            $commission  = $ticketCount * $commRate;

            $calc    = $calcRecords->get($dn);
            $deposit = $calc ? (float) $calc->deposit : 0.0;
            $pending = max(0.0, $commission - $deposit);

            $drawRows[] = [
                'draw_number'  => $dn,
                'ticket_count' => $ticketCount,
                'commission'   => round($commission, 2),
                'deposit'      => round($deposit, 2),
                'pending'      => round($pending, 2),
                'payment_date' => $calc->payment_date ?? null,
                'notes'        => $calc->notes ?? null,
                'nondh'        => $calc->nondh ?? null,
                'user'         => $calc->user ?? null,
                'record_id'    => $calc->id ?? null,
            ];

            $totals['commission'] += $commission;
            $totals['deposit']    += $deposit;
            $totals['pending']    += $pending;
        }
        
        $totals['tickets'] = $agentTicketsCount;

        /* ── Hierarchy List (Sub Agents) ────────────────────────── */
        $subAgents = DB::table('sub_agents')
            ->where('agent_id', $agentId)
            ->select('id as sub_agent_id', 'sub_agent_code', 'name as sub_agent_name')
            ->get();

        $drawNumberFilter = $request->query('draw_number');

        if ($drawNumberFilter) {
            // When a specific draw is selected, count customers who have 'paid' for that draw
            $saTickets = collect();
            foreach ($subAgents as $sa) {
                $count = $allCustomers->filter(function ($c) use ($sa, $drawNumberFilter) {
                    if ($c->sub_agent_id != $sa->sub_agent_id) return false;
                    $payments = json_decode($c->draw_payments, true) ?? [];
                    return ($payments[$drawNumberFilter] ?? 'pending') === 'paid';
                })->count();
                if ($count > 0) {
                    $saTickets[$sa->sub_agent_id] = $count;
                }
            }
            $saTickets = collect($saTickets);
        } else {
            // When no draw is selected, count total 'paid' tickets across all draws per sub-agent
            $saTickets = collect();
            foreach ($subAgents as $sa) {
                $count = $allCustomers->filter(fn($c) => $c->sub_agent_id == $sa->sub_agent_id)->sum(function ($c) {
                    $payments = json_decode($c->draw_payments, true) ?? [];
                    return collect($payments)->filter(fn($status) => $status === 'paid')->count();
                });
                if ($count > 0) {
                    $saTickets[$sa->sub_agent_id] = $count;
                }
            }
            $saTickets = collect($saTickets);
        }

        $saBaseTickets = collect();
        foreach ($subAgents as $sa) {
            $baseCount = $allCustomers->filter(fn($c) => $c->sub_agent_id == $sa->sub_agent_id)->count();
            if ($baseCount > 0) {
                $saBaseTickets[$sa->sub_agent_id] = $baseCount;
            }
        }

        $saDeposits = collect();
        try {
            $saDeposits = DB::table('sub_agent_payment_calculations')
                ->where('scheme_id', $schemeId)
                ->whereIn('sub_agent_id', $subAgents->pluck('sub_agent_id'))
                ->groupBy('sub_agent_id')
                ->selectRaw('sub_agent_id, SUM(deposit) as total_deposit')
                ->pluck('total_deposit', 'sub_agent_id');
        } catch (\Exception $e) {}

        $subAgentRows = [];
        $agTotalTickets = 0;
        $agTotalDeposit = 0;
        $agTotalPending = 0;
        foreach($subAgents as $sa) {
            $tickets = (int) $saTickets->get($sa->sub_agent_id, 0);
            $baseTickets = (int) $saBaseTickets->get($sa->sub_agent_id, 0);
            $deposit = (float) $saDeposits->get($sa->sub_agent_id, 0);
            $pending = max(0, ($tickets * $scheme->ticket_price) - $deposit); // SA pending is based on ticket price

            $subAgentRows[] = [
                'sub_agent_id'      => $sa->sub_agent_id,
                'sub_agent_code'    => $sa->sub_agent_code,
                'sub_agent_name'    => $sa->sub_agent_name,
                'ticket_count'      => $tickets,
                'base_ticket_count' => $baseTickets,
                'deposit'           => round($deposit, 2),
                'pending'           => round($pending, 2),
            ];
            
            $agTotalTickets += $tickets;
            $agTotalDeposit += $deposit;
            $agTotalPending += $pending;
        }

        $agentGroups = [
            [
                'agent_id'      => $agent->id,
                'agent_code'    => $agent->agent_code,
                'agent_name'    => $agent->name,
                'sub_agents'    => $subAgentRows,
                'total_tickets' => $agTotalTickets,
                'total_deposit' => $agTotalDeposit,
                'total_pending' => $agTotalPending,
            ]
        ];

        return response()->json([
            'data' => [
                'agent' => [
                    'id'           => $agent->id,
                    'agent_code'   => $agent->agent_code,
                    'name'         => $agent->name,
                    'phone'        => $agent->phone ?? '',
                    'village'      => $agent->village ?? '',
                    'photo'        => $agent->photo ?? null,
                    'commission'   => $commRate,
                    'field_master' => $agent->fieldMaster ? [
                        'id'      => $agent->fieldMaster->id,
                        'fm_code' => $agent->fieldMaster->fm_code,
                        'name'    => $agent->fieldMaster->name,
                        'phone'   => $agent->fieldMaster->phone,
                        'village' => $agent->fieldMaster->village,
                    ] : null,
                ],
                'scheme_id'       => $schemeId,
                'scheme_name'     => $scheme->scheme_name,
                'scheme_image'    => $scheme->image ?? null,
                'commission_rate' => $commRate,
                'total_draws'     => $totalDraws,
                'draw_numbers'    => range(1, $totalDraws),
                'draw_rows'       => $drawRows,
                'agent_groups'    => $agentGroups,
                'grand_totals'    => $totals
            ],
        ]);
    }

    public function recordPayment(Request $request)
    {
        $request->validate([
            'agent_id'    => 'required|integer|exists:agents,id',
            'scheme_id'   => 'required|integer|exists:schemes,id',
            'draw_number' => 'required|integer|min:1',
            'amount'      => 'required|numeric|min:0',
            'notes'       => 'nullable|string|max:500',
            'nondh'       => 'nullable|string|max:500',
        ]);

        $agentId    = $request->agent_id;
        $schemeId   = $request->scheme_id;
        $drawNumber = $request->draw_number;
        $deposit    = (float) $request->amount; // This represents Commission Paid
        $notes      = $request->notes ?? null;
        $nondh      = $request->nondh ?? null;
        $userName   = auth()->user()?->name ?? 'admin';

        DB::beginTransaction();
        try {
            $existing = AgentPaymentCalculation::where('agent_id', $agentId)
                ->where('scheme_id', $schemeId)
                ->where('draw_number', $drawNumber)
                ->first();

            if ($existing) {
                $newDeposit = $existing->deposit + $deposit;
                AgentPaymentCalculation::where('id', $existing->id)
                    ->update([
                        'deposit'      => $newDeposit,
                        'rent'         => 0,
                        'notes'        => $notes,
                        'nondh'        => $nondh,
                        'payment_date' => now()->toDateString(),
                        'user'         => $userName,
                        'updated_at'   => now(),
                    ]);
            } else {
                $newDeposit = $deposit;
                AgentPaymentCalculation::create([
                    'agent_id'        => $agentId,
                    'scheme_id'       => $schemeId,
                    'draw_number'     => $drawNumber,
                    'deposit'         => $deposit,
                    'rent'            => 0,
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
                'message' => 'Commission Payment recorded successfully.',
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