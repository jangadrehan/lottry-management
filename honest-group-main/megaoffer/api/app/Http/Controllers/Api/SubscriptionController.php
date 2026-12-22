<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Subscription;
use App\Models\SubAgent;
use App\Models\Customer;
use App\Models\Message;
use App\Models\Scheme;
use App\Models\Installment;
use App\Models\Deposit;
use App\Models\CommissionRate;
use App\Models\Agent;
use App\Models\FieldMaster;
use App\Http\Requests\StoreSubscriptionRequest;
use App\Http\Resources\SubscriptionResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SubscriptionController extends Controller
{
    /* ============================================================
       ✅ NEW HELPER: Fetch Scheme-Specific Commission
    ============================================================ */
    private function getCommissionRate($subAgent, $schemeId)
    {
        if (!$schemeId)
            return 0; // Or return a default

        $scheme = Scheme::find($schemeId);
        if ($scheme) {
            return (float) ($scheme->sub_agent_commission > 0 ? $scheme->sub_agent_commission : ($scheme->commission ?? 0));
        }
        return 0;
    }

    /* ============================================================
       INDEX
    ============================================================ */
    public function index(Request $request)
    {
        try {
            $query = Subscription::with(['subAgent.agent', 'scheme']);
            $query = $this->applyRoleFilters($query);
            $subscriptions = $query->latest()->paginate(20);
            return SubscriptionResource::collection($subscriptions);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to fetch subscriptions: ' . $e->getMessage()], 500);
        }
    }

    private function getAuthContext(): array
    {
        /** @var \App\Models\Admin $admin */
        $admin = auth()->user() ?? auth('sanctum')->user();

        if (!$admin) {
            return ['roleId' => null, 'recordId' => null, 'recordType' => null];
        }

        $pivots = DB::table('admin_roles')->where('admin_id', $admin->id)->get();
        $roleId = isset($admin->role_id) ? (int) $admin->role_id : null;
        if ($pivots->isNotEmpty()) {
            $highestPivotRole = (int) $pivots->min('role_id');
            if (!$roleId || $roleId > $highestPivotRole) {
                $roleId = $highestPivotRole;
            }
        }

        if (in_array($roleId, [1, 2])) {
            return ['roleId' => $roleId, 'recordId' => null, 'recordType' => null];
        }

        $roleTypeMap = [
            3 => 'Management',
            4 => 'FieldMaster',
            5 => 'Agent',
            6 => 'SubAgent',
        ];
        $expectedType = $roleTypeMap[$roleId] ?? null;

        $pivot = DB::table('admin_roles')
            ->where('admin_id', $admin->id)
            ->when($expectedType, fn($q) => $q->where('role_record_type', $expectedType))
            ->orderBy('id')
            ->first();
        $resolvedRoleId = $pivot ? (int) $pivot->role_id : ($roleId ?? 1);
        $recordId = $pivot ? $pivot->role_record_id : null;
        $recordType = $pivot ? $pivot->role_record_type : $expectedType;

        // Fallback: If recordId is missing, lookup the respective model table by user_id
        if (!$recordId && $admin->id) {
            if ($resolvedRoleId === 4 || $roleId === 4) {
                $recordId = DB::table('field_masters')->where('user_id', $admin->id)->value('id');
                $resolvedRoleId = 4;
                $recordType = 'FieldMaster';
            } elseif ($resolvedRoleId === 3 || $roleId === 3) {
                $recordId = DB::table('management')->where('user_id', $admin->id)->value('id');
                $resolvedRoleId = 3;
                $recordType = 'Management';
            } elseif ($resolvedRoleId === 5 || $roleId === 5) {
                $recordId = DB::table('agents')->where('user_id', $admin->id)->value('id');
                $resolvedRoleId = 5;
                $recordType = 'Agent';
            } elseif ($resolvedRoleId === 6 || $roleId === 6) {
                $recordId = DB::table('sub_agents')->where('user_id', $admin->id)->value('id');
                $resolvedRoleId = 6;
                $recordType = 'SubAgent';
            }
        }

        return [
            'roleId' => $resolvedRoleId,
            'recordId' => $recordId,
            'recordType' => $recordType,
        ];
    }

    private function applyRoleFilters($query)
    {
        $ctx = $this->getAuthContext();

        switch ($ctx['roleId']) {
            case 1:
            case 2:
                break;
            case 3: // Management
                if (!$ctx['recordId']) return $query->whereRaw('1 = 0');
                if ($query->getModel() instanceof SubAgent) {
                    $query->whereHas('agent.fieldMaster', fn($q) => $q->where('management_id', $ctx['recordId']));
                } elseif ($query->getModel() instanceof Subscription) {
                    $query->whereHas('subAgent.agent.fieldMaster', fn($q) => $q->where('management_id', $ctx['recordId']));
                }
                break;
            case 4: // Field Master
                if (!$ctx['recordId']) return $query->whereRaw('1 = 0');
                if ($query->getModel() instanceof SubAgent) {
                    $query->whereHas('agent', fn($q) => $q->where('field_master_id', $ctx['recordId']));
                } elseif ($query->getModel() instanceof Subscription) {
                    $query->whereHas('subAgent.agent', fn($q) => $q->where('field_master_id', $ctx['recordId']));
                }
                break;
            case 5: // Main Agent
                if (!$ctx['recordId']) return $query->whereRaw('1 = 0');
                if ($query->getModel() instanceof SubAgent) {
                    $query->where('agent_id', $ctx['recordId']);
                } elseif ($query->getModel() instanceof Subscription) {
                    $query->whereHas('subAgent', fn($q) => $q->where('agent_id', $ctx['recordId']));
                }
                break;
            case 6: // Sub Agent
                if (!$ctx['recordId']) return $query->whereRaw('1 = 0');
                if ($query->getModel() instanceof SubAgent) {
                    $query->where('id', $ctx['recordId']);
                } elseif ($query->getModel() instanceof Subscription) {
                    $query->where('sub_agent_id', $ctx['recordId']);
                }
                break;
            default:
                break;
        }

        return $query;
    }

    private function getScheme($schemeId = null)
    {
        if ($schemeId) {
            return Scheme::with('installments')->findOrFail($schemeId);
        }
        return Scheme::with('installments')->where('is_active', true)->latest()->first();
    }

    /* ============================================================
       SEARCH
    ============================================================ */
    public function search(Request $request)
    {
        try {
            $query = SubAgent::with(['agent.fieldMaster.management'])->where('is_active', true);
            $query = $this->applyRoleFilters($query);

            if ($request->filled('mobile')) {
                $query->where('phone', 'like', '%' . trim($request->mobile) . '%');
            }

            if ($request->filled('code')) {
                $code = trim($request->code);
                $length = strlen($code);

                $query->where(function ($q) use ($code, $length) {
                    $q->where('sub_agent_code', $code)
                        ->orWhere('sub_agent_code', 'LIKE', '%-' . $code)
                        ->orWhereRaw('RIGHT(sub_agent_code, ?) = ?', [$length, $code]);
                });
            }

            if ($request->filled('scheme_id')) {
                $query->whereHas('customers', function ($q) use ($request) {
                    $q->where('scheme_id', $request->scheme_id);
                });
            }

            $subAgents = $query->get();

            $result = $subAgents->map(function ($sa) use ($request) {
                $drawParam = $request->input('draw', $request->input('draw_number'));

                if (!empty($drawParam) && $drawParam !== 'all') {
                    $drawNum = (int) $drawParam;
                    $subForDraw = Subscription::where('sub_agent_id', $sa->id)
                        ->where('scheme_id', $request->scheme_id)
                        ->where('draw_number', $drawNum)
                        ->first();

                    $paidInDraw = Customer::where('sub_agent_id', $sa->id)
                        ->where('scheme_id', $request->scheme_id)
                        ->where(function ($q) use ($drawNum) {
                            $q->whereJsonContains('draw_payments->' . $drawNum, 'paid')
                              ->orWhereRaw("JSON_UNQUOTE(JSON_EXTRACT(draw_payments, '$.\"{$drawNum}\"')) = 'paid'")
                              ->orWhereRaw("JSON_UNQUOTE(JSON_EXTRACT(draw_payments, '$[{$drawNum}]')) = 'paid'");
                        })
                        ->count();

                    $totalTickets = ($subForDraw && $subForDraw->ticket_count > 0)
                        ? (int) $subForDraw->ticket_count
                        : $paidInDraw;

                    $subscriptionTotals = Subscription::where('sub_agent_id', $sa->id)
                        ->where('scheme_id', $request->scheme_id)
                        ->where('draw_number', $drawNum)
                        ->selectRaw('
                        COALESCE(SUM(total_amount), 0) as total_amount,
                        COALESCE(SUM(deposit), 0) as total_deposit,
                        COALESCE(SUM(remaining), 0) as total_remaining
                    ')
                        ->first();
                } else {
                    $totalTickets = Customer::where('sub_agent_id', $sa->id)
                        ->when($request->filled('scheme_id'), fn($q) => $q->where('scheme_id', $request->scheme_id))
                        ->count();

                    $subscriptionTotals = Subscription::where('sub_agent_id', $sa->id)
                        ->when($request->filled('scheme_id'), fn($q) => $q->where('scheme_id', $request->scheme_id))
                        ->selectRaw('
                        COALESCE(SUM(total_amount), 0) as total_amount,
                        COALESCE(SUM(deposit), 0) as total_deposit,
                        COALESCE(SUM(remaining), 0) as total_remaining
                    ')
                        ->first();
                }

                return [
                    'id' => $sa->id,
                    'sub_agent_code' => $sa->sub_agent_code,
                    'name' => $sa->name,
                    'phone' => $sa->phone,
                    'village' => $sa->village,
                    'photo' => $sa->photo,
                    // ✅ FIXED: Fetch correct commission based on search criteria
                    'commission_rate' => $request->filled('scheme_id') ? $this->getCommissionRate($sa, $request->scheme_id) : (float) ($sa->commission ?? 0),
                    'agent' => $sa->agent ? [
                        'id' => $sa->agent->id,
                        'name' => $sa->agent->name,
                        'agent_code' => $sa->agent->agent_code,
                        'field_master' => $sa->agent->fieldMaster ? [
                            'name' => $sa->agent->fieldMaster->name,
                            'fm_code' => $sa->agent->fieldMaster->fm_code,
                            'management' => $sa->agent->fieldMaster->management ? [
                                'name' => $sa->agent->fieldMaster->management->name,
                                'management_code' => $sa->agent->fieldMaster->management->management_code,
                            ] : null,
                        ] : null,
                    ] : null,
                    'total_tickets' => $totalTickets,
                    'total_amount' => (float) ($subscriptionTotals->total_amount ?? 0),
                    'total_deposit' => (float) ($subscriptionTotals->total_deposit ?? 0),
                    'total_remaining' => (float) ($subscriptionTotals->total_remaining ?? 0),
                ];
            });

            if ($request->filled('scheme_id')) {
                $subAgents = $subAgents->filter(function ($sa) use ($request) {
                    return $sa->customers()->where('scheme_id', $request->scheme_id)->exists();
                });
            }

            return response()->json(['data' => $result]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Search failed: ' . $e->getMessage()], 500);
        }
    }

    /* ============================================================
       FM HIERARCHY (Only for Field Master role)
    ============================================================ */
    public function fmHierarchy(Request $request)
    {
        try {
            $ctx = $this->getAuthContext();
            $admin = auth()->user();

            $fmId = null;
            if ($ctx['roleId'] === 4 && !empty($ctx['recordId'])) {
                $fmId = $ctx['recordId'];
            } elseif ($admin) {
                $fmId = DB::table('field_masters')->where('user_id', $admin->id)->value('id');
            }

            // Fallback for testing with fm_id parameter
            if (!$fmId && $request->filled('fm_id')) {
                $fmId = (int) $request->fm_id;
            }

            if (!$fmId) {
                return response()->json(['data' => []]);
            }

            $schemeId = $request->input('scheme_id', $request->input('params.scheme_id'));
            $drawParam = $request->input('draw', $request->input('draw_number', $request->input('params.draw')));
            $isSpecificDraw = !empty($drawParam) && $drawParam !== 'all';
            $drawNum = $isSpecificDraw ? (int) $drawParam : null;

            $mobile = trim($request->input('mobile', $request->input('params.mobile', '')));
            $code = trim($request->input('code', $request->input('params.code', '')));

            // Helper closures for precise code matching (exact, padded, or with '-' prefix)
            $buildCodeFilter = function ($query, $column, $codeVal) {
                $raw = trim($codeVal);
                $clean = ltrim($raw, '0');
                if ($clean === '') $clean = '0';
                $variants = array_values(array_unique(array_filter([
                    $raw,
                    $clean,
                    str_pad($clean, 2, '0', STR_PAD_LEFT),
                    str_pad($clean, 3, '0', STR_PAD_LEFT),
                    str_pad($clean, 4, '0', STR_PAD_LEFT),
                ])));

                $query->where(function ($q) use ($column, $variants) {
                    $q->whereIn($column, $variants);
                    foreach ($variants as $v) {
                        $q->orWhere($column, 'LIKE', '%-' . $v);
                    }
                });
            };

            $matchesCode = function ($targetCode, $codeVal) {
                if (empty($codeVal) || empty($targetCode)) return false;
                $raw = trim($codeVal);
                $clean = ltrim($raw, '0');
                if ($clean === '') $clean = '0';
                $variants = array_values(array_unique(array_filter([
                    $raw,
                    $clean,
                    str_pad($clean, 2, '0', STR_PAD_LEFT),
                    str_pad($clean, 3, '0', STR_PAD_LEFT),
                    str_pad($clean, 4, '0', STR_PAD_LEFT),
                ])));

                if (in_array((string) $targetCode, $variants, true)) {
                    return true;
                }
                foreach ($variants as $v) {
                    if (str_ends_with((string) $targetCode, '-' . $v)) {
                        return true;
                    }
                }
                return false;
            };

            // Fetch active Main Agents under this Field Master
            $agentsQuery = Agent::where('field_master_id', $fmId)
                ->where('is_active', true);

            // Scheme Filter: match agents via sub_agents→customers, commission_rates, or legacy scheme_id
            if ($schemeId) {
                $agentsQuery->where(function ($q) use ($schemeId) {
                    // Primary: agent has sub_agents with customers in this scheme
                    $q->whereHas('subAgents.customers', function ($sub) use ($schemeId) {
                        $sub->where('scheme_id', $schemeId)->whereNull('deleted_at');
                    })
                    // Secondary: agent has a commission rate for this scheme
                    ->orWhereHas('commissionRates', function ($sub) use ($schemeId) {
                        $sub->where('scheme_id', $schemeId);
                    })
                    // Fallback: legacy scheme_id column on agents table
                    ->orWhere('scheme_id', $schemeId);
                });
            }

            // Code Filter: Match Main Agent code OR Sub Agent code
            if ($code) {
                $agentsQuery->where(function ($q) use ($buildCodeFilter, $code) {
                    $buildCodeFilter($q, 'agent_code', $code);
                    $q->orWhereHas('subAgents', function ($sq) use ($buildCodeFilter, $code) {
                        $sq->where('is_active', true);
                        $buildCodeFilter($sq, 'sub_agent_code', $code);
                    });
                });
            }

            // Mobile Filter: Match Main Agent phone OR Sub Agent phone
            if ($mobile) {
                $cleanPhone = preg_replace('/[^0-9]/', '', $mobile);
                $agentsQuery->where(function ($q) use ($mobile, $cleanPhone) {
                    $q->where('phone', 'like', "%{$mobile}%");
                    if ($cleanPhone) {
                        $q->orWhere('phone', 'like', "%{$cleanPhone}%");
                    }
                    $q->orWhereHas('subAgents', function ($sq) use ($mobile, $cleanPhone) {
                        $sq->where('is_active', true)
                           ->where(function ($subQ) use ($mobile, $cleanPhone) {
                               $subQ->where('phone', 'like', "%{$mobile}%");
                               if ($cleanPhone) {
                                   $subQ->orWhere('phone', 'like', "%{$cleanPhone}%");
                               }
                           });
                    });
                });
            }

            $agents = $agentsQuery->orderBy('name')->get();
            $result = [];

            foreach ($agents as $agent) {
                $cleanPhone = !empty($mobile) ? preg_replace('/[^0-9]/', '', $mobile) : '';
                $agentPhone = preg_replace('/[^0-9]/', '', $agent->phone ?? '');
                $agentMatchesMobile = !empty($mobile) && (
                    str_contains($agent->phone ?? '', $mobile) ||
                    ($cleanPhone && str_contains($agentPhone, $cleanPhone))
                );
                $agentMatchesCode = $matchesCode($agent->agent_code, $code);

                $subAgentsQuery = SubAgent::where('agent_id', $agent->id)
                    ->where('is_active', true);

                // If Main Agent itself did not match the code search, filter sub agents by code
                if (!empty($code) && !$agentMatchesCode) {
                    $buildCodeFilter($subAgentsQuery, 'sub_agent_code', $code);
                }

                // If Main Agent itself did not match the mobile search, filter sub agents by mobile
                if (!empty($mobile) && !$agentMatchesMobile) {
                    $subAgentsQuery->where(function ($q) use ($mobile, $cleanPhone) {
                        $q->where('phone', 'like', "%{$mobile}%");
                        if ($cleanPhone) {
                            $q->orWhere('phone', 'like', "%{$cleanPhone}%");
                        }
                    });
                }

                $subAgents = $subAgentsQuery->orderBy('sub_agent_code')->get();

                $subAgentsData = [];
                $agentTotalTickets = 0;

                foreach ($subAgents as $sa) {
                    if ($isSpecificDraw && $schemeId) {
                        $subForDraw = Subscription::where('sub_agent_id', $sa->id)
                            ->where('scheme_id', $schemeId)
                            ->where('draw_number', $drawNum)
                            ->first();

                        $paidInDraw = Customer::where('sub_agent_id', $sa->id)
                            ->where('scheme_id', $schemeId)
                            ->where(function ($q) use ($drawNum) {
                                $q->whereJsonContains('draw_payments->' . $drawNum, 'paid')
                                  ->orWhereRaw("JSON_UNQUOTE(JSON_EXTRACT(draw_payments, '$.\"" . $drawNum . "\"')) = 'paid'")
                                  ->orWhereRaw("JSON_UNQUOTE(JSON_EXTRACT(draw_payments, '$[" . $drawNum . "]')) = 'paid'");
                            })
                            ->count();

                        $saTickets = ($subForDraw && $subForDraw->ticket_count > 0)
                            ? (int) $subForDraw->ticket_count
                            : $paidInDraw;
                    } else {
                        $saTickets = Customer::where('sub_agent_id', $sa->id)
                            ->when($schemeId, fn($q) => $q->where('scheme_id', $schemeId))
                            ->count();
                    }

                    $agentTotalTickets += $saTickets;

                    $subAgentsData[] = [
                        'id' => $sa->id,
                        'sub_agent_code' => $sa->sub_agent_code,
                        'name' => $sa->name,
                        'phone' => $sa->phone,
                        'village' => $sa->village,
                        'photo' => $sa->photo,
                        'total_tickets' => $saTickets,
                    ];
                }

                // Always include the agent (even if 0 sub agents) so FM can see all their agents

                $result[] = [
                    'id' => $agent->id,
                    'agent_code' => $agent->agent_code,
                    'name' => $agent->name,
                    'phone' => $agent->phone,
                    'village' => $agent->village,
                    'photo' => $agent->photo,
                    'total_tickets' => $agentTotalTickets,
                    'total_sub_agents' => count($subAgentsData),
                    'sub_agents' => $subAgentsData,
                ];
            }

            return response()->json([
                'success' => true,
                'data' => $result,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'error' => 'Failed to load FM hierarchy: ' . $e->getMessage()
            ], 500);
        }
    }

    /* ============================================================
       GET INSTALLMENT AMOUNTS FOR A SCHEME
    ============================================================ */
    public function getInstallmentAmounts($schemeId)
    {
        try {
            $scheme = Scheme::with('installments')->findOrFail($schemeId);

            $installmentAmounts = $scheme->installments
                ->sortBy('installment_number')
                ->pluck('amount')
                ->values()
                ->toArray();

            if (empty($installmentAmounts)) {
                $installmentAmounts = array_fill(0, $scheme->total_draws, $scheme->ticket_price);
            }

            return response()->json([
                'scheme_id' => $scheme->id,
                'scheme_name' => $scheme->scheme_name,
                'total_draws' => $scheme->total_draws,
                'ticket_price' => $scheme->ticket_price,
                'installment_amounts' => $installmentAmounts,
                'draw_numbers' => range(1, $scheme->total_draws),
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to fetch installment amounts: ' . $e->getMessage()], 500);
        }
    }

    /* ============================================================
       LEDGER — Full ledger for one sub agent
    ============================================================ */
    public function ledger(string $subAgentId, Request $request)
    {
        try {
            $subAgent = SubAgent::with(['agent.fieldMaster.management'])
                ->where('id', $subAgentId)
                ->orWhere('sub_agent_code', $subAgentId)
                ->firstOrFail();

            $realId = $subAgent->id;

            $schemeId = $request->input('scheme_id');
            $scheme = $this->getScheme($schemeId);

            if (!$scheme) {
                return response()->json(['error' => 'No active scheme found'], 404);
            }

            $scheme->loadMissing('installments');
            $totalDraws = (int) $scheme->total_draws;
            $drawNumbers = $totalDraws > 0 ? range(1, $totalDraws) : [];
            
            $drawDates = $scheme->installments->mapWithKeys(function ($installment) {
                return [$installment->installment_number => $installment->draw_date];
            });
            $ticketPrice = (float) $scheme->ticket_price;
            $schemeName = $scheme->scheme_name;

            // ✅ FIXED: Fetch dynamic commission rate
            $commissionRate = $this->getCommissionRate($subAgent, $scheme->id);

            $installmentAmounts = $scheme->installments
                ->sortBy('installment_number')
                ->pluck('amount')
                ->values()
                ->toArray();

            if (empty($installmentAmounts)) {
                $installmentAmounts = array_fill(0, $totalDraws, $ticketPrice);
            }

            // ==========================================
            // 🧹 CLEANUP ORPHANED DUMMY RECORDS
            // ==========================================
            // Dummy records (total_amount = 0 and deposit = 0) track past unbilled tickets.
            // If the user deletes a future REAL receipt, the dummy records for past draws become orphaned.
            // We delete any dummy records that have a draw_number greater than the maximum real draw_number.
            $maxRealDraw = Subscription::where('sub_agent_id', $realId)
                ->where('scheme_id', $scheme->id)
                ->where(function ($q) {
                    $q->where('total_amount', '>', 0)->orWhere('deposit', '>', 0);
                })
                ->max('draw_number') ?? 0;

            Subscription::where('sub_agent_id', $realId)
                ->where('scheme_id', $scheme->id)
                ->where('total_amount', 0)
                ->where('deposit', 0)
                ->where('draw_number', '>', $maxRealDraw)
                ->delete();

            $subscriptions = Subscription::where('sub_agent_id', $realId)
                ->where('scheme_id', $scheme->id)
                ->orderBy('draw_number')
                ->orderBy('payment_date')
                ->get();

            $customers = Customer::where('sub_agent_id', $realId)
                ->where('scheme_id', $scheme->id)
                ->orderBy('series')
                ->orderBy('ticket_number')
                ->get();

            // ==========================================
            // Removed Self-Healing routine as requested by user to prevent dummy entries

            $drawSummaries = Subscription::where('sub_agent_id', $realId)
                ->where('scheme_id', $scheme->id)
                ->groupBy('draw_number')
                ->selectRaw('
                    draw_number,
                    SUM(ticket_count) as ticket_count,
                    SUM(commission)   as commission,
                    SUM(rent)         as rent,
                    SUM(total_amount) as amount,
                    SUM(deposit)      as deposit,
                    SUM(remaining)    as remaining,
                    SUM(advance_balance) as advance_balance,
                    MAX(user)         as user
                ')
                ->orderBy('draw_number')
                ->get();

            $totalDeposited = (float) $subscriptions->sum('deposit');
            $totalCharged = (float) $subscriptions->sum('net_total');
            $previousPending = max(0, $totalCharged - $totalDeposited);

            $totals = [
                'tickets' => $customers->count(),
                'commission' => (float) $drawSummaries->sum('commission'),
                'rent' => (float) $drawSummaries->sum('rent'),
                'amount' => (float) $drawSummaries->sum('amount'),
                'deposit' => (float) $drawSummaries->sum('deposit'),
                'remaining' => (float) $drawSummaries->sum('remaining'),
                'advance_balance' => (float) $subscriptions->sum('advance_balance'),
                'previous_pending' => $previousPending,
            ];

            $latestMessage = \App\Models\Message::latest()->first();
            $dynamicNotice = $latestMessage ? $latestMessage->message : null;

            return response()->json([
                'data' => [
                    'sub_agent' => [
                        'id' => $subAgent->id,
                        'sub_agent_code' => $subAgent->sub_agent_code,
                        'name' => $subAgent->name,
                        'phone' => $subAgent->phone,
                        'village' => $subAgent->village,
                        'photo' => $subAgent->photo,
                        'commission_rate' => $commissionRate,
                        'agent' => $subAgent->agent ? [
                            'id' => $subAgent->agent->id,
                            'name' => $subAgent->agent->name,
                            'agent_code' => $subAgent->agent->agent_code,
                            'phone' => $subAgent->agent->phone ?? null,
                            'village' => $subAgent->agent->village ?? null,
                            'field_master' => $subAgent->agent->fieldMaster ? [
                                'name' => $subAgent->agent->fieldMaster->name,
                                'fm_code' => $subAgent->agent->fieldMaster->fm_code,
                                'phone' => $subAgent->agent->fieldMaster->phone ?? null,
                                'village' => $subAgent->agent->fieldMaster->village ?? null,
                                'management' => $subAgent->agent->fieldMaster->management ? [
                                    'name' => $subAgent->agent->fieldMaster->management->name,
                                    'management_code' => $subAgent->agent->fieldMaster->management->management_code,
                                ] : null,
                            ] : null,
                        ] : null,
                    ],
                    'scheme_image' => $scheme->thumbnail ?? null,
                    'scheme_name' => $schemeName,
                    'scheme_id' => $scheme->id,
                    'ticket_price' => $ticketPrice,
                    'commission_rate' => $commissionRate,
                    'total_draws' => $totalDraws,
                    'draw_numbers' => $drawNumbers,
                    'draw_dates' => $drawDates,
                    'installment_amounts' => $installmentAmounts,
                    'dynamic_notice' => $dynamicNotice,
                    'draw_summaries' => $drawSummaries->map(fn($d) => [
                        'draw_number' => (int) $d->draw_number,
                        'ticket_count' => (int) $d->ticket_count,
                        'commission' => (float) $d->commission,
                        'rent' => (float) $d->rent,
                        'amount' => (float) $d->amount,
                        'deposit' => (float) $d->deposit,
                        'remaining' => (float) $d->remaining,
                        'advance_balance' => (float) $d->advance_balance,
                        'user' => $d->user,
                    ]),
                    'subscriptions' => $subscriptions->map(fn($s) => [
                        'id' => $s->id,
                        'draw_number' => $s->draw_number,
                        'ticket_count' => $s->ticket_count,
                        'total_amount' => (float) $s->total_amount,
                        'commission' => (float) $s->commission,
                        'rent' => (float) $s->rent,
                        'advance_balance' => (float) $s->advance_balance,
                        'total' => (float) $s->net_total,
                        'deposit' => (float) $s->deposit,
                        'remaining' => (float) $s->remaining,
                        'payment_date' => $s->payment_date,
                        'notes' => $s->notes,
                        'nondh' => $s->notes,
                        'user' => $s->user,
                    ]),
                    'tickets' => $customers->map(fn($c) => [
                        'id' => $c->id,
                        'ticket_number' => $c->ticket_number,
                        'series' => $c->series,
                        'name' => $c->name,
                        'phone' => $c->phone,
                        'village' => $c->village ?? null,
                        'gift_choice' => $c->gift_choice,
                        'note' => $c->note,
                        'created_at' => $c->created_at,
                        'draw_marked_by' => $c->draw_marked_by ?: new \stdClass(),
                        'draw_payments' => $c->draw_payments ?: new \stdClass(),
                    ]),
                    'totals' => $totals,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to load ledger: ' . $e->getMessage()], 500);
        }
    }

    /* ============================================================
       SUBSCRIPTION PAYMENT LIST
    ============================================================ */
    public function subscriptionPaymentList(Request $request)
    {
        try {
            $request->validate([
                'scheme_id' => 'required|exists:schemes,id',
            ]);

            $schemeId = $request->input('scheme_id');
            $drawNumber = $request->input('draw_number');
            $date = $request->input('date');
            $scheme = Scheme::with('installments')->findOrFail($schemeId);

            $installmentAmounts = $scheme->installments
                ->sortBy('installment_number')
                ->pluck('amount')
                ->values()
                ->toArray();

            $query = SubAgent::with(['agent.fieldMaster.management'])
                ->where('is_active', true)
                ->whereHas('agent', function ($q) {
                    $q->where('is_active', true)
                      ->whereHas('fieldMaster', function ($q2) {
                          $q2->where('is_active', true)
                             ->whereHas('management', function ($q3) {
                                 $q3->where('is_active', true);
                             });
                      });
                })
                ->orderBy('sub_agent_code');
            $query = $this->applyRoleFilters($query);
            $subAgents = $query->get();

            $result = [];

            foreach ($subAgents as $sa) {
                $ticketCount = Customer::where('sub_agent_id', $sa->id)
                    ->where('scheme_id', $schemeId)
                    ->count();

                if ($ticketCount === 0)
                    continue;

                if (!empty($date)) {
                    $hasPaymentOnDate = Subscription::where('sub_agent_id', $sa->id)
                        ->where('scheme_id', $schemeId)
                        ->whereDate('payment_date', $date)
                        ->exists();
                    if (!$hasPaymentOnDate)
                        continue;
                }

                $baseQuery = Subscription::where('sub_agent_id', $sa->id)
                    ->where('scheme_id', $schemeId);

                if (!empty($date)) {
                    $baseQuery->whereDate('payment_date', $date);
                }

                $allSubs = $baseQuery->get();

                $selectedDrawSub = null;
                if (!empty($drawNumber)) {
                    $selectedDrawSub = Subscription::where('sub_agent_id', $sa->id)
                        ->where('scheme_id', $schemeId)
                        ->where('draw_number', $drawNumber)
                        ->when(!empty($date), fn($q) => $q->whereDate('payment_date', $date))
                        ->first();
                }

                $totalAmount = (float) $allSubs->sum('total_amount');
                $commission = (float) $allSubs->sum('commission');
                $rent = (float) $allSubs->sum('rent');
                $netTotal = (float) $allSubs->sum('net_total');
                $deposit = (float) $allSubs->sum('deposit');
                $remaining = (float) $allSubs->sum('remaining');

                if (!empty($drawNumber)) {
                    $drawRemaining = $selectedDrawSub ? (float) $selectedDrawSub->remaining : 0;
                } else {
                    $drawRemaining = $remaining;
                }

                if ($allSubs->isEmpty()) {
                    $drawIndex = !empty($drawNumber) ? ((int) $drawNumber - 1) : 0;
                    $installmentAmount = $installmentAmounts[$drawIndex] ?? (float) $scheme->ticket_price;

                    // ✅ FIXED: Fetch dynamic commission rate
                    $commissionRate = $this->getCommissionRate($sa, $schemeId);

                    if (!empty($drawNumber)) {
                        $totalAmount = $ticketCount * $installmentAmount;
                        $commission = $ticketCount * $commissionRate;
                    } else {
                        $drawCount = count($installmentAmounts) > 0 ? count($installmentAmounts) : (int) $scheme->total_draws;
                        $totalAmount = collect($installmentAmounts)->sum() * $ticketCount;
                        $commission = $ticketCount * $commissionRate * $drawCount;
                    }

                    $netTotal = $totalAmount - $commission;
                    $deposit = 0;
                    $remaining = $netTotal;
                    $drawRemaining = !empty($drawNumber) ? $netTotal : $remaining;
                    $rent = 0;
                }

                $result[] = [
                    'id' => $sa->id,
                    'sub_agent_code' => $sa->sub_agent_code,
                    'sub_agent_name' => $sa->name,
                    'village' => $sa->village ?? '',
                    'user' => $sa->agent?->name ?? '',
                    'agent_code' => $sa->agent?->agent_code ?? '',
                    'field_master_name' => $sa->agent?->fieldMaster?->name ?? '',
                    'fm_code' => $sa->agent?->fieldMaster?->fm_code ?? '',
                    'management_name' => $sa->agent?->fieldMaster?->management?->name ?? '',
                    'management_code' => $sa->agent?->fieldMaster?->management?->management_code ?? '',
                    'commission_rate' => $commissionRate,
                    'ticket_count' => $ticketCount,
                    'total_amount' => $totalAmount,
                    'commission' => $commission,
                    'rent' => $rent,
                    'net_total' => $netTotal,
                    'draw_remaining' => max(0, $drawRemaining),
                    'grand_total' => $netTotal,
                    'deposit' => $deposit,
                    'remaining' => max(0, $remaining),
                    'payment_date' => $allSubs->max('payment_date'),
                ];
            }

            return response()->json([
                'data' => $result,
                'meta' => [
                    'scheme_id' => $schemeId,
                    'scheme_name' => $scheme->scheme_name,
                    'total_draws' => $scheme->total_draws,
                    'draw_number' => $drawNumber,
                    'date' => $date,
                    'total_rows' => count($result),
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to load payment list: ' . $e->getMessage()], 500);
        }
    }

    /* ============================================================
       PENDING LIST
    ============================================================ */
    public function pendingList(Request $request)
    {
        // ... (Keep existing implementation) ...
        try {
            $schemeId = $request->input('scheme_id');
            $scheme = $this->getScheme($schemeId);
            if (!$scheme)
                return response()->json(['error' => 'No scheme found'], 404);

            $totalDraws = $scheme->total_draws;
            $allDrawNums = range(1, $totalDraws);

            $query = SubAgent::with(['agent.fieldMaster.management'])->where('is_active', true);
            $query = $this->applyRoleFilters($query);

            if ($request->filled('agent_code')) {
                $query->whereHas('agent', function ($q) use ($request) {
                    $q->where('agent_code', 'like', "%{$request->agent_code}%");
                });
            }
            if ($request->filled('fm_code')) {
                $query->whereHas('agent.fieldMaster', function ($q) use ($request) {
                    $q->where('fm_code', 'like', "%{$request->fm_code}%");
                });
            }

            if ($request->filled('scheme_id') || $schemeId) {
                $sid = $request->filled('scheme_id') ? $request->scheme_id : $schemeId;
                $query->whereHas('customers', function ($q) use ($sid) {
                    $q->where('scheme_id', $sid);
                });
            }

            $subAgents = $query->orderBy('id')->get();
            $grandTotalTickets = 0;
            $drawTotals = [];
            foreach ($allDrawNums as $dn) {
                $drawTotals[$dn] = ['deposit' => 0, 'remaining' => 0, 'paid_tickets' => 0];
            }

            $rows = $subAgents->map(function ($sa, $index) use ($allDrawNums, $scheme, &$grandTotalTickets, &$drawTotals) {
                $ticketCount = Customer::where('sub_agent_id', $sa->id)
                    ->where('scheme_id', $scheme->id)
                    ->count();

                $grandTotalTickets += $ticketCount;

                $customers = Customer::where('sub_agent_id', $sa->id)
                    ->where('scheme_id', $scheme->id)
                    ->get();

                $subscriptions = Subscription::where('sub_agent_id', $sa->id)
                    ->where('scheme_id', $scheme->id)
                    ->get()
                    ->keyBy('draw_number');

                $drawPayments = collect($allDrawNums)->map(function ($dn) use ($subscriptions, $customers, &$drawTotals) {
                    $sub = $subscriptions->get($dn);

                    $paidTickets = $customers->filter(function ($c) use ($dn) {
                        $payments = $c->draw_payments ?? [];
                        return ($payments[$dn] ?? 'pending') === 'paid';
                    })->count();

                    if ($sub) {
                        $isPaid = $sub->remaining <= 0;
                        $deposit = (float) $sub->deposit;
                        $remaining = (float) $sub->remaining;
                    } else {
                        $isPaid = false;
                        $deposit = 0;
                        $remaining = 0;
                    }

                    $drawTotals[$dn]['deposit'] += $deposit;
                    $drawTotals[$dn]['remaining'] += $remaining;
                    $drawTotals[$dn]['paid_tickets'] += $paidTickets;

                    return [
                        'draw_number' => $dn,
                        'paid_tickets' => $paidTickets,
                        'deposit' => $deposit,
                        'remaining' => $remaining,
                        'is_paid' => $isPaid,
                        'has_record' => (bool) $sub,
                    ];
                })->values();

                $cumulativePaid = $drawPayments->sum('paid_tickets');

                return [
                    'id' => $sa->id,
                    'rank' => $index + 1,
                    'code' => $sa->agent?->agent_code ?? '—',
                    'main_agent_name' => $sa->agent?->name ?? '—',
                    'sub_agent_code' => $sa->sub_agent_code,
                    'sub_agent_name' => $sa->name,
                    'commission_rate' => $this->getCommissionRate($sa, $scheme->id),
                    'total_tickets' => $ticketCount,
                    'draw_payments' => $drawPayments,
                    'cumulative_paid' => $cumulativePaid,
                    'total_deposit' => (float) $subscriptions->sum('deposit'),
                    'total_remaining' => (float) $subscriptions->sum('remaining'),
                ];
            });

            return response()->json([
                'data' => [
                    'scheme_name' => $scheme->scheme_name,
                    'scheme_id' => $scheme->id,
                    'total_draws' => $totalDraws,
                    'draw_numbers' => $allDrawNums,
                    'sub_agents' => $rows->values(),
                    'grand_totals' => [
                        'total_tickets' => $grandTotalTickets,
                        'draw_totals' => $drawTotals,
                    ],
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to load pending list: ' . $e->getMessage()], 500);
        }
    }

    /* ============================================================
       MEMBER LIST
    ============================================================ */
    public function memberList(string $subAgentId, Request $request)
    {
        // ... (Keep existing implementation) ...
        try {
            $drawNumber = $request->input('draw_number');
            $schemeId = $request->input('scheme_id');

            $customers = Customer::where('sub_agent_id', $subAgentId)
                ->when($schemeId, fn($q) => $q->where('scheme_id', $schemeId))
                ->get()
                ->map(fn($c) => [
                    'id' => $c->id,
                    'ticket_number' => $c->ticket_number,
                    'series' => $c->series,
                    'name' => $c->name,
                    'phone' => $c->phone,
                    'village' => $c->village,
                    'status' => ($c->draw_payments[$drawNumber] ?? 'pending') === 'paid'
                        ? 'paid'
                        : (($c->draw_payments[$drawNumber] ?? 'pending') === 'pending' ? 'pending' : 'not_paid'),
                ]);

            return response()->json(['data' => $customers]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to load members: ' . $e->getMessage()], 500);
        }
    }

    /* ============================================================
       RECORD PAYMENT
    ============================================================ */
    public function recordPayment(Request $request)
    {
        try {
            $request->validate([
                'sub_agent_id' => 'required|exists:sub_agents,id',
                'draw_number' => 'required|integer|min:1',
                'amount' => 'required|numeric|min:0',
                'scheme_id' => 'nullable|exists:schemes,id',
            ]);

            DB::transaction(function () use ($request) {
                $schemeId = $request->input('scheme_id');
                $scheme = Scheme::with('installments')->findOrFail($schemeId);
                $performedBy = auth('sanctum')->user()?->name ?? 'Admin';

                $subAgent = SubAgent::findOrFail($request->sub_agent_id);
                // ✅ FIXED: Fetch dynamic commission rate
                $commissionRate = $this->getCommissionRate($subAgent, $scheme->id);

                $customers = Customer::where('sub_agent_id', $request->sub_agent_id)
                    ->where('scheme_id', $scheme->id)
                    ->get();

                if ($customers->isEmpty()) {
                    throw new \Exception('No customers found. Please add tickets first.');
                }

                $paidCount = $customers->filter(function ($c) use ($request) {
                    $payments = $c->draw_payments ?? [];
                    return ($payments[$request->draw_number] ?? 'pending') === 'paid';
                })->count();

                $pastUnbilled = [];
                $installments = $scheme->installments->sortBy('installment_number')->values();

                for ($dn = 1; $dn < $request->draw_number; $dn++) {
                    $yesCount = $customers->filter(function ($c) use ($dn) {
                        $payments = $c->draw_payments ?? [];
                        return ($payments[$dn] ?? 'pending') === 'paid';
                    })->count();

                    $billedCount = (int) (Subscription::where('sub_agent_id', $request->sub_agent_id)
                        ->where('scheme_id', $scheme->id)
                        ->where('draw_number', $dn)
                        ->sum('ticket_count') ?? 0);

                    $pastDrawIndex = $dn - 1;
                    $pastInstallmentAmount = (float) ($installments->get($pastDrawIndex)?->amount ?? $scheme->ticket_price ?? 0);

                    if ($yesCount > $billedCount) {
                        $pastUnbilled[] = [
                            'dn' => $dn,
                            'unbilled' => $yesCount - $billedCount,
                            'amount' => $pastInstallmentAmount,
                        ];
                    } elseif ($billedCount > $yesCount) {
                        $excess = $billedCount - $yesCount;
                        for ($i = 0; $i < count($pastUnbilled) && $excess > 0; $i++) {
                            $take = min($pastUnbilled[$i]['unbilled'], $excess);
                            $pastUnbilled[$i]['unbilled'] -= $take;
                            $excess -= $take;
                        }
                    }
                }

                $subscription = Subscription::where('sub_agent_id', $request->sub_agent_id)
                    ->where('draw_number', $request->draw_number)
                    ->where('scheme_id', $scheme->id)
                    ->first();

                if ($subscription) {
                    $currentBilledCount = (int) $subscription->ticket_count;
                    $excessInCurrent = max(0, $currentBilledCount - $paidCount);
                    if ($excessInCurrent > 0) {
                        for ($i = 0; $i < count($pastUnbilled) && $excessInCurrent > 0; $i++) {
                            $take = min($pastUnbilled[$i]['unbilled'], $excessInCurrent);
                            $pastUnbilled[$i]['unbilled'] -= $take;
                            $excessInCurrent -= $take;
                        }
                    }
                }

                $extraPastYesCount = 0;
                $extraPastTicketAmount = 0;

                foreach ($pastUnbilled as $item) {
                    if ($item['unbilled'] > 0) {
                        $extraPastYesCount += $item['unbilled'];
                        $extraPastTicketAmount += $item['unbilled'] * $item['amount'];
                    }
                }

                $drawIndex = $request->draw_number - 1;
                $installmentAmount = (float) ($installments->get($drawIndex)?->amount ?? $scheme->ticket_price ?? 0);

                if ($subscription) {
                    $totalCommissionTickets = max((int) $subscription->ticket_count, $paidCount + $extraPastYesCount);
                    $effectiveBilledPastAmt = max(0, (float) $subscription->total_amount - ($paidCount * $installmentAmount));
                    $totalAmount = ($paidCount * $installmentAmount) + $effectiveBilledPastAmt + $extraPastTicketAmount;
                    $commissionAmt = $totalCommissionTickets * $commissionRate;
                    $netTotal = $totalAmount - $commissionAmt;

                    $newDeposit = (float) $subscription->deposit + (float) $request->amount;
                    $subscription->update([
                        'ticket_count' => $totalCommissionTickets,
                        'total_amount' => $totalAmount,
                        'commission' => $commissionAmt,
                        'net_total' => $netTotal,
                        'deposit' => $newDeposit,
                        'remaining' => max(0, $netTotal - $newDeposit),
                        'payment_date' => now()->toDateString(),
                        'user' => $performedBy,
                    ]);
                } else {
                    $totalCommissionTickets = $paidCount + $extraPastYesCount;
                    $commissionAmt = $totalCommissionTickets * $commissionRate;
                    $totalAmount = ($paidCount * $installmentAmount) + $extraPastTicketAmount;
                    $netTotal = $totalAmount - $commissionAmt;

                    $subscription = Subscription::create([
                        'sub_agent_id' => $request->sub_agent_id,
                        'scheme_id' => $scheme->id,
                        'draw_number' => $request->draw_number,
                        'ticket_count' => $totalCommissionTickets,
                        'ticket_price' => $installmentAmount,
                        'total_amount' => $totalAmount,
                        'commission' => $commissionAmt,
                        'rent' => 0,
                        'advance_balance' => 0,
                        'net_total' => $netTotal,
                        'deposit' => (float) $request->amount,
                        'remaining' => max(0, $netTotal - (float) $request->amount),
                        'payment_date' => now()->toDateString(),
                        'user' => $performedBy,
                    ]);
                }

                $currentSub = Subscription::find($subscription->id);
                $currentRemaining = (float) $currentSub->remaining;

                if ($currentRemaining > 0) {
                    $prevAdvances = Subscription::where('sub_agent_id', $request->sub_agent_id)
                        ->where('scheme_id', $scheme->id)
                        ->where('draw_number', '<', $request->draw_number)
                        ->where('advance_balance', '>', 0)
                        ->orderBy('draw_number')
                        ->get();

                    foreach ($prevAdvances as $prevSub) {
                        if ($currentRemaining <= 0)
                            break;

                        $availAdvance = (float) $prevSub->advance_balance;
                        $take = min($availAdvance, $currentRemaining);

                        $prevSub->update([
                            'deposit' => (float) $prevSub->deposit - $take,
                            'advance_balance' => (float) $prevSub->advance_balance - $take,
                        ]);

                        $currentSub->update([
                            'deposit' => (float) $currentSub->deposit + $take,
                            'remaining' => max(0, (float) $currentSub->remaining - $take),
                        ]);

                        $currentRemaining -= $take;
                    }
                }

                $currentSub->refresh();

                // Extra beyond this draw's bill FIRST really clears previous
                // draws' outstanding (oldest first — only the remaining field,
                // deposit attribution stays in the draw that paid). Whatever is
                // left sits as advance balance in this draw.
                $extraLeft = max(0, (float) $currentSub->deposit - (float) $currentSub->net_total);
                if ($extraLeft > 0) {
                    $pendingDraws = Subscription::where('sub_agent_id', $request->sub_agent_id)
                        ->where('scheme_id', $scheme->id)
                        ->where('draw_number', '<', $request->draw_number)
                        ->where('remaining', '>', 0)
                        ->orderBy('draw_number')
                        ->get();

                    foreach ($pendingDraws as $pDraw) {
                        if ($extraLeft <= 0)
                            break;

                        $take = min((float) $pDraw->remaining, $extraLeft);
                        $pDraw->update([
                            'remaining' => max(0, (float) $pDraw->remaining - $take),
                        ]);
                        $extraLeft -= $take;
                    }
                }

                $currentSub->update([
                    'advance_balance' => $extraLeft,
                    'remaining' => max(0, (float) $currentSub->net_total - (float) $currentSub->deposit),
                ]);
            });

            return response()->json(['message' => 'Payment recorded successfully.']);
        } catch (\Illuminate\Validation\ValidationException $e) {
            throw $e;
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to record payment: ' . $e->getMessage()], 500);
        }
    }

    /* ============================================================
       DEPOSIT
    ============================================================ */
    public function deposit(string $subAgentId, Request $request)
    {
        try {
            $subAgent = SubAgent::with(['agent.fieldMaster.management'])
                ->where('id', $subAgentId)
                ->orWhere('sub_agent_code', $subAgentId)
                ->firstOrFail();

            $realId = $subAgent->id;

            $schemeId = $request->input('scheme_id');
            $scheme = $this->getScheme($schemeId);
            if (!$scheme) {
                return response()->json(['error' => 'No active scheme found'], 404);
            }

            $schemeImage = $scheme->thumbnail ?? null;
            $totalDraws = $scheme->total_draws;
            $ticketPrice = (float) $scheme->ticket_price;
            $allDrawNums = range(1, $totalDraws);

            // ✅ FIXED: Fetch dynamic commission rate
            $commissionRate = $this->getCommissionRate($subAgent, $scheme->id);

            $ticketCount = Customer::where('sub_agent_id', $realId)
                ->where('scheme_id', $scheme->id)
                ->count();

            $installmentAmounts = $scheme->installments
                ->sortBy('installment_number')
                ->pluck('amount')
                ->values()
                ->toArray();

            if (empty($installmentAmounts)) {
                $installmentAmounts = array_fill(0, $totalDraws, $ticketPrice);
            }

            $deposits = Deposit::where('sub_agent_id', $realId)
                ->where('scheme_id', $scheme->id)
                ->orderBy('created_at', 'desc')
                ->get();

            $depositRows = $deposits->map(function($d) use ($subAgent) {
                $drawLabel = $d->draw_number;
                $nondh = $d->notes ?? '';
                if ($d->draw_number == 0) {
                    if (str_starts_with($nondh, 'Draws: ')) {
                        $parts = explode(' | ', $nondh, 2);
                        $drawsString = str_replace('Draws: ', '', $parts[0]);
                        $drawArray = array_map('trim', explode(',', $drawsString));
                        if (count($drawArray) > 3) {
                            $drawLabel = $drawArray[0] . ', ' . $drawArray[1] . '...' . end($drawArray);
                        } else {
                            $drawLabel = $drawsString;
                        }
                        $nondh = $parts[1] ?? '';
                    } else {
                        $drawLabel = 'All';
                    }
                }
                return [
                    'id' => $d->id,
                    'draw_number' => $drawLabel,
                    'user' => $subAgent->name,
                    'ticket_count' => $d->ticket_count,
                    'total_amount' => (float) $d->total_amount,
                    'commission' => (float) $d->commission,
                    'advance_balance' => (float) $d->advance_balance,
                    'net_total' => (float) $d->net_total,
                    'deposit' => (float) $d->deposit,
                    'remaining' => (float) $d->remaining,
                    'nondh' => $nondh,
                    'payment_date' => $d->payment_date,
                ];
            });

            $drawSummaries = Subscription::where('sub_agent_id', $realId)
                ->where('scheme_id', $scheme->id)
                ->groupBy('draw_number')
                ->selectRaw('
                draw_number,
                SUM(ticket_count) as ticket_count,
                SUM(commission)   as commission,
                SUM(rent)         as rent,
                SUM(total_amount) as amount,
                SUM(deposit)      as deposit,
                SUM(remaining)    as remaining
            ')
                ->orderBy('draw_number')
                ->get();

            $latestDeposit = Deposit::where('sub_agent_id', $realId)
                ->where('scheme_id', $scheme->id)
                ->orderBy('created_at', 'desc')
                ->first();

            $totalRemaining = $latestDeposit ? (float) $latestDeposit->remaining : 0;
            $totalAdvance = $latestDeposit ? (float) $latestDeposit->advance_balance : 0;

            $totals = [
                'tickets' => $ticketCount,
                'commission' => (float) $drawSummaries->sum('commission'),
                'rent' => (float) $drawSummaries->sum('rent'),
                'amount' => (float) $drawSummaries->sum('amount'),
                'deposit' => (float) $drawSummaries->sum('deposit'),
                'remaining' => $totalRemaining,
                'advance_balance' => $totalAdvance,
            ];

            return response()->json([
                'data' => [
                    'sub_agent' => $subAgent->toArray(),
                    'scheme_name' => $scheme->scheme_name,
                    'scheme_id' => $scheme->id,
                    'scheme_image' => $schemeImage,
                    'ticket_price' => $ticketPrice,
                    'commission_rate' => $commissionRate,
                    'total_draws' => $totalDraws,
                    'draw_numbers' => $allDrawNums,
                    'installment_amounts' => $installmentAmounts,
                    'draw_summaries' => $drawSummaries->values(),
                    'deposits' => $depositRows->values(),
                    'lavajam_detail' => [],
                    'totals' => $totals,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to load deposit: ' . $e->getMessage()], 500);
        }
    }

    /* ============================================================
       DEPOSIT REPORT BATCH — Returns ALL sub-agents data in one go
       Used by DrawDepositReport.tsx to avoid N+1 API calls
    ============================================================ */
    public function depositReportBatch(Request $request)
    {
        try {
            $schemeId = $request->input('scheme_id');
            if (!$schemeId) {
                return response()->json(['error' => 'scheme_id is required'], 422);
            }

            $scheme = Scheme::with('installments')->find($schemeId);
            if (!$scheme) {
                return response()->json(['error' => 'Scheme not found'], 404);
            }

            $totalDraws = (int) $scheme->total_draws;

            // Get all customers for this scheme with their sub-agent hierarchy
            $customers = Customer::where('scheme_id', $schemeId)
                ->select('id', 'sub_agent_id', 'ticket_number', 'series', 'draw_payments')
                ->get();

            // Build sub-agent ticket counts
            $saTicketCounts = $customers->groupBy('sub_agent_id')->map->count();
            $activeSaIds = $saTicketCounts->keys()->toArray();

            if (empty($activeSaIds)) {
                return response()->json(['data' => ['sub_agents' => [], 'scheme_name' => $scheme->scheme_name, 'total_draws' => $totalDraws]]);
            }

            // Get ALL sub-agents with hierarchy in ONE query
            $subAgents = SubAgent::with(['agent.fieldMaster'])
                ->whereIn('id', $activeSaIds)
                ->get()
                ->keyBy('id');

            // Get ALL subscriptions for this scheme grouped by sub_agent_id
            $allSubscriptions = Subscription::where('scheme_id', $schemeId)
                ->whereIn('sub_agent_id', $activeSaIds)
                ->orderBy('draw_number')
                ->orderBy('payment_date')
                ->get()
                ->groupBy('sub_agent_id');

            // Get ALL deposits for this scheme grouped by sub_agent_id
            $allDeposits = Deposit::where('scheme_id', $schemeId)
                ->whereIn('sub_agent_id', $activeSaIds)
                ->orderBy('created_at', 'desc')
                ->get()
                ->groupBy('sub_agent_id');

            $results = [];

            foreach ($activeSaIds as $saId) {
                $sa = $subAgents->get($saId);
                if (!$sa) continue;

                $agent = $sa->agent;
                $fm = $agent?->fieldMaster;

                $hierarchy = [
                    'fm_code' => $fm->fm_code ?? '-',
                    'fm_name' => $fm->name ?? '-',
                    'agent_code' => $agent->agent_code ?? '-',
                    'agent_name' => $agent->name ?? '-',
                    'sub_agent_code' => $sa->sub_agent_code ?? '-',
                    'sub_agent_name' => $sa->name ?? '-',
                ];

                $ticketCount = $saTicketCounts->get($saId, 0);

                // Build subscription entries
                $subscriptions = $allSubscriptions->get($saId, collect());
                $subEntries = $subscriptions
                    ->filter(fn($s) => (float) $s->total_amount > 0 || (float) $s->deposit > 0)
                    ->map(fn($s) => [
                        'id' => $s->id,
                        'draw_number' => $s->draw_number,
                        'user' => $s->user ?? $sa->name,
                        'ticket_count' => (int) $s->ticket_count,
                        'total_amount' => (float) $s->total_amount,
                        'commission' => (float) $s->commission,
                        'advance_balance' => (float) $s->advance_balance,
                        'net_total' => (float) $s->net_total,
                        'deposit' => (float) $s->deposit,
                        'remaining' => (float) $s->remaining,
                        'payment_date' => $s->payment_date,
                        'nondh' => $s->notes ?? '',
                        'source' => 'subscription',
                    ])->values();

                // Build deposit entries
                $deposits = $allDeposits->get($saId, collect());
                $depEntries = $deposits
                    ->filter(fn($d) => (float) $d->total_amount > 0 || (float) $d->deposit > 0)
                    ->map(function($d) use ($sa) {
                        $drawLabel = $d->draw_number;
                        $nondh = $d->notes ?? '';
                        if ($d->draw_number == 0) {
                            if (str_starts_with($nondh, 'Draws: ')) {
                                $parts = explode(' | ', $nondh, 2);
                                $drawsString = str_replace('Draws: ', '', $parts[0]);
                                $drawLabel = $drawsString; // Keep full draw list for frontend parsing
                                $nondh = $parts[1] ?? '';
                            } else {
                                $drawLabel = 'All';
                            }
                        }
                        return [
                            'id' => $d->id,
                            'draw_number' => $drawLabel,
                            'user' => $sa->name,
                            'ticket_count' => (int) $d->ticket_count,
                            'total_amount' => (float) $d->total_amount,
                            'commission' => (float) $d->commission,
                            'advance_balance' => (float) $d->advance_balance,
                            'net_total' => (float) $d->net_total,
                            'deposit' => (float) $d->deposit,
                            'remaining' => (float) $d->remaining,
                            'payment_date' => $d->payment_date,
                            'nondh' => $nondh,
                            'source' => 'deposit',
                        ];
                    })->values();

                // Merge: subscriptions first, then deposit entries
                $allEntries = $subEntries->concat($depEntries)->values();

                if ($allEntries->isEmpty()) continue;

                $grandDeposit = $allEntries->sum('deposit');
                $lastEntry = $allEntries->last();
                $grandRemaining = $lastEntry ? (float) $lastEntry['remaining'] : 0;

                $results[] = array_merge($hierarchy, [
                    'id' => $saId,
                    'total_tickets' => $ticketCount,
                    'entries' => $allEntries->toArray(),
                    'grand_deposit' => $grandDeposit,
                    'grand_remaining' => $grandRemaining,
                ]);
            }

            // Sort by agent_code then sub_agent_code
            usort($results, function($a, $b) {
                $c = strcmp($a['agent_code'], $b['agent_code']);
                return $c !== 0 ? $c : strcmp($a['sub_agent_code'], $b['sub_agent_code']);
            });

            return response()->json([
                'data' => [
                    'sub_agents' => $results,
                    'scheme_name' => $scheme->scheme_name,
                    'scheme_id' => $scheme->id,
                    'total_draws' => $totalDraws,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to load deposit report: ' . $e->getMessage()], 500);
        }
    }

    /* ============================================================
       DEPOSIT PAYMENT
    ============================================================ */
    public function depositPayment(Request $request)
    {
        try {
            $request->validate([
                'sub_agent_id' => 'required|exists:sub_agents,id',
                'draw_numbers' => 'nullable|array',
                'draw_numbers.*' => 'integer|min:1',
                'ticket_counts' => 'nullable|array',
                'ticket_counts.*' => 'integer|min:0',
                'cash_amount' => 'nullable|numeric',
                'online_amount' => 'nullable|numeric',
                'nondh' => 'nullable|string',
                'scheme_id' => 'required|exists:schemes,id',
            ]);

            $totalPayment = (float) ($request->cash_amount ?? 0) + (float) ($request->online_amount ?? 0);
            if ($totalPayment <= 0)
                return response()->json(['message' => 'Enter amount'], 422);

            DB::transaction(function () use ($request, $totalPayment) {
                $scheme = Scheme::findOrFail($request->scheme_id);
                $subAgent = SubAgent::findOrFail($request->sub_agent_id);
                // ✅ Scheme-wise commission rate (the scheme's SUB AGENT COMM.
                // field) — the same rate the Deposit panel displays
                $commRate = $this->getCommissionRate($subAgent, $scheme->id);

                $totalTickets = 0;
                $totalGross = 0;
                $totalCommission = 0;
                $totalNet = 0;

                $drawNumbers = $request->draw_numbers ?? [];
                $ticketCounts = $request->ticket_counts ?? [];

                foreach ($drawNumbers as $index => $drawNumber) {
                    $ticketCount = $ticketCounts[$index] ?? 0;
                    if ($ticketCount <= 0)
                        continue;

                    $price = (float) (
                        $scheme->installments->where('installment_number', $drawNumber)->first()->amount
                        ?? $scheme->ticket_price
                    );

                    $totalTickets += $ticketCount;
                    $totalGross += $ticketCount * $price;
                    $totalCommission += $ticketCount * $commRate;
                    $totalNet += ($ticketCount * $price) - ($ticketCount * $commRate);
                }

                $latestDeposit = Deposit::where('sub_agent_id', $request->sub_agent_id)
                    ->where('scheme_id', $scheme->id)
                    ->orderBy('created_at', 'desc')
                    ->first();

                $currentAdvance = $latestDeposit ? (float) $latestDeposit->advance_balance : 0;
                $previousRemaining = $latestDeposit ? (float) $latestDeposit->remaining : 0;

                $totalOwed = $totalNet + $previousRemaining;
                $netToPay = max(0, $totalOwed - $currentAdvance);
                $deposit = min($totalPayment, $netToPay);
                $remaining = max(0, $netToPay - $deposit);
                $newAdvance = max(0, $totalPayment - $netToPay);

                $totalDraws = (int) $scheme->total_draws;
                $isAll = empty($drawNumbers) || ($totalDraws > 1 && count($drawNumbers) >= $totalDraws);
                $notePrefix = $isAll ? '' : 'Draws: ' . implode(', ', $drawNumbers) . ' | ';
                $finalNotes = $notePrefix . ($request->nondh ?? 'Consolidated payment');

                Deposit::create([
                    'sub_agent_id' => $request->sub_agent_id,
                    'scheme_id' => $scheme->id,
                    'draw_number' => 0,
                    'ticket_count' => $totalTickets,
                    'ticket_price' => 0,
                    'total_amount' => $totalGross,
                    'commission' => $totalCommission,
                    'net_total' => $totalNet,
                    'deposit' => $deposit,
                    'remaining' => $remaining,
                    'advance_balance' => $newAdvance,
                    'payment_date' => now()->toDateString(),
                    'notes' => $finalNotes,
                ]);
            });

            return response()->json(['message' => 'Payment recorded successfully.']);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    /* ============================================================
       STORE
    ============================================================ */
    public function store(StoreSubscriptionRequest $request)
    {
        try {
            $data = $request->validated();

            if (!isset($data['commission']) || $data['commission'] === null) {
                $subAgent = SubAgent::findOrFail($data['sub_agent_id']);
                // ✅ FIXED: Fetch dynamic commission rate
                $data['commission'] = $this->getCommissionRate($subAgent, $data['scheme_id']) * (int) $data['ticket_count'];
            }

            $totalAmount = $data['ticket_count'] * $data['ticket_price'];
            $commission = $data['commission'] ?? 0;
            $rent = $data['rent'] ?? 0;
            $advanceBalance = $data['advance_balance'] ?? 0;
            $netTotal = $totalAmount - $commission - $rent + $advanceBalance;
            $deposit = $data['deposit'];
            $remaining = $netTotal - $deposit;

            $subscription = Subscription::create([
                ...$data,
                'total_amount' => $totalAmount,
                'commission' => $commission,
                'rent' => $rent,
                'advance_balance' => $advanceBalance,
                'net_total' => $netTotal,
                'deposit' => $deposit,
                'remaining' => $remaining,
            ]);

            $subscription->load('subAgent.agent', 'scheme');

            return response()->json([
                'message' => 'Subscription created successfully.',
                'data' => new SubscriptionResource($subscription),
            ], 201);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to create subscription: ' . $e->getMessage()], 500);
        }
    }

    /* ============================================================
       UPDATE
    ============================================================ */
    public function update(StoreSubscriptionRequest $request, Subscription $subscription)
    {
        try {
            $data = $request->validated();

            if (!isset($data['commission']) || $data['commission'] === null) {
                $subAgent = SubAgent::findOrFail($data['sub_agent_id']);
                // ✅ FIXED: Fetch dynamic commission rate
                $data['commission'] = $this->getCommissionRate($subAgent, $data['scheme_id']) * (int) $data['ticket_count'];
            }

            $totalAmount = $data['ticket_count'] * $data['ticket_price'];
            $commission = $data['commission'] ?? 0;
            $rent = $data['rent'] ?? 0;
            $advanceBalance = $data['advance_balance'] ?? 0;
            $netTotal = $totalAmount - $commission - $rent + $advanceBalance;
            $deposit = $data['deposit'];
            $remaining = $netTotal - $deposit;

            $subscription->update([
                ...$data,
                'total_amount' => $totalAmount,
                'commission' => $commission,
                'rent' => $rent,
                'advance_balance' => $advanceBalance,
                'net_total' => $netTotal,
                'deposit' => $deposit,
                'remaining' => $remaining,
            ]);

            $subscription->load('subAgent.agent', 'scheme');

            return response()->json([
                'message' => 'Subscription updated successfully.',
                'data' => new SubscriptionResource($subscription),
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to update subscription: ' . $e->getMessage()], 500);
        }
    }

    /* ============================================================
       OTHER METHODS (Keep existing without change)
    ============================================================ */
    public function show(string $id)
    {
        try {
            $subscription = Subscription::with(['subAgent.agent', 'scheme'])->findOrFail($id);
            return response()->json(['data' => new SubscriptionResource($subscription)]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to fetch subscription: ' . $e->getMessage()], 500);
        }
    }

    public function destroy(Subscription $subscription)
    {
        try {
            $subscription->delete();
            return response()->json(['message' => 'Subscription deleted.']);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to delete subscription: ' . $e->getMessage()], 500);
        }
    }

    public function restore(string $id)
    {
        try {
            $subscription = Subscription::onlyTrashed()->findOrFail($id);
            $subscription->restore();
            return response()->json(['message' => 'Subscription restored.']);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to restore subscription: ' . $e->getMessage()], 500);
        }
    }

    public function destroyDeposit(string $id)
    {
        try {
            $deposit = \App\Models\Deposit::findOrFail($id);
            $deposit->delete();
            return response()->json(['message' => 'Deposit entry deleted.']);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to delete: ' . $e->getMessage()], 500);
        }
    }

    public function toggleDrawPayment(Request $request)
    {
        try {
            $request->validate([
                'customer_id' => 'required|exists:customers,id',
                'draw_number' => 'required|integer|min:1',
                'status' => 'required|in:yes,no',
                'sub_agent_id' => 'required|exists:sub_agents,id',
                'scheme_id' => 'nullable|exists:schemes,id',
            ]);

            $user = auth('sanctum')->user();
            $userName = $user?->name ?? 'Unknown';

            $customer = Customer::findOrFail($request->customer_id);
            $drawPayments = $customer->draw_payments ?? [];
            $drawMarkedBy = $customer->draw_marked_by ?? [];
            $drawDates = $customer->draw_payment_dates ?? [];
            $drawAmounts = $customer->draw_payment_amounts ?? [];

            if ($request->status === 'yes') {
                $ticketPrice = 0;
                if ($request->filled('scheme_id')) {
                    $scheme = Scheme::with('installments')->find($request->scheme_id);
                    if ($scheme) {
                        $installmentAmounts = $scheme->installments
                            ->sortBy('installment_number')
                            ->pluck('amount')
                            ->values()
                            ->toArray();

                        $drawIndex = (int) $request->draw_number - 1;
                        $ticketPrice = (float) ($installmentAmounts[$drawIndex] ?? $scheme->ticket_price ?? 0);
                    }
                }

                $drawPayments[$request->draw_number] = 'paid';
                $drawMarkedBy[$request->draw_number] = $userName;
                $drawDates[$request->draw_number] = now()->toDateString();
                $drawAmounts[$request->draw_number] = $ticketPrice;

            } else {
                $drawPayments[$request->draw_number] = 'pending';
                unset($drawMarkedBy[$request->draw_number]);
                unset($drawDates[$request->draw_number]);
                unset($drawAmounts[$request->draw_number]);
            }

            $customer->draw_payments = $drawPayments;
            $customer->draw_marked_by = $drawMarkedBy;
            $customer->draw_payment_dates = $drawDates;
            $customer->draw_payment_amounts = $drawAmounts;
            $customer->save();

            return response()->json([
                'message' => 'Draw payment status updated.',
                'status' => $request->status,
                'marked_by' => $userName,
                'date' => $drawDates[$request->draw_number] ?? null,
                'amount' => $drawAmounts[$request->draw_number] ?? 0,
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            throw $e;
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to toggle payment: ' . $e->getMessage()], 500);
        }
    }

    public function bulkToggleDrawPayment(Request $request)
    {
        try {
            $request->validate([
                'customer_ids' => 'required|array',
                'customer_ids.*' => 'exists:customers,id',
                'draw_number' => 'required|integer|min:1',
                'status' => 'required|in:yes,no',
                'sub_agent_id' => 'required|exists:sub_agents,id',
                'scheme_id' => 'nullable|exists:schemes,id',
            ]);

            $user = auth('sanctum')->user();
            $userName = $user?->name ?? 'Unknown';

            $ticketPrice = 0;
            if ($request->status === 'yes' && $request->filled('scheme_id')) {
                $scheme = Scheme::with('installments')->find($request->scheme_id);
                if ($scheme) {
                    $installmentAmounts = $scheme->installments
                        ->sortBy('installment_number')
                        ->pluck('amount')
                        ->values()
                        ->toArray();

                    $drawIndex = (int) $request->draw_number - 1;
                    $ticketPrice = (float) ($installmentAmounts[$drawIndex] ?? $scheme->ticket_price ?? 0);
                }
            }

            $customers = Customer::whereIn('id', $request->customer_ids)->get();
            $drawNumber = $request->draw_number;

            foreach ($customers as $customer) {
                $markedBy = $customer->draw_marked_by ?? [];
                // Skip if online payment
                if (isset($markedBy[$drawNumber]) && $markedBy[$drawNumber] === 'Online Payment') {
                    continue;
                }

                $drawPayments = $customer->draw_payments ?? [];
                $drawDates = $customer->draw_payment_dates ?? [];
                $drawAmounts = $customer->draw_payment_amounts ?? [];

                if ($request->status === 'yes') {
                    $drawPayments[$drawNumber] = 'paid';
                    $markedBy[$drawNumber] = $userName;
                    $drawDates[$drawNumber] = now()->toDateString();
                    $drawAmounts[$drawNumber] = $ticketPrice;
                } else {
                    $drawPayments[$drawNumber] = 'pending';
                    unset($markedBy[$drawNumber]);
                    unset($drawDates[$drawNumber]);
                    unset($drawAmounts[$drawNumber]);
                }

                $customer->draw_payments = $drawPayments;
                $customer->draw_marked_by = $markedBy;
                $customer->draw_payment_dates = $drawDates;
                $customer->draw_payment_amounts = $drawAmounts;
                $customer->save();
            }

            return response()->json([
                'message' => 'Bulk draw payment status updated.',
                'status' => $request->status,
                'marked_by' => $userName,
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            throw $e;
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to bulk toggle payment: ' . $e->getMessage()], 500);
        }
    }

    public function togglePayment(Request $request)
    {
        return $this->toggleDrawPayment($request);
    }

    public function rupeeList(Request $request)
    {
        // ... (Keep existing implementation) ...
        try {
            $drawNumber = $request->input('draw_number');
            $query = SubAgent::with(['agent.fieldMaster.management'])->where('is_active', true);
            $query = $this->applyRoleFilters($query);

            if ($request->filled('search')) {
                $query->where(function ($q) use ($request) {
                    $q->where('name', 'like', "%{$request->search}%")
                        ->orWhere('sub_agent_code', 'like', "%{$request->search}%");
                });
            }

            $subAgents = $query->get();

            $result = $subAgents->map(function ($sa) use ($drawNumber) {
                $subscriptionQuery = Subscription::where('sub_agent_id', $sa->id);
                if ($drawNumber) {
                    $subscriptionQuery->where('draw_number', $drawNumber);
                }

                $totals = $subscriptionQuery->selectRaw('
                    COALESCE(SUM(ticket_count), 0) as tickets,
                    COALESCE(SUM(commission), 0)   as commission,
                    COALESCE(SUM(rent), 0)         as rent,
                    COALESCE(SUM(total_amount), 0) as amount,
                    COALESCE(SUM(deposit), 0)      as deposit,
                    COALESCE(SUM(remaining), 0)    as remaining
                ')->first();

                return [
                    'id' => $sa->id,
                    'sub_agent_code' => $sa->sub_agent_code,
                    'name' => $sa->name,
                    'phone' => $sa->phone,
                    'village' => $sa->village,
                    'photo' => $sa->photo,
                    'agent_code' => $sa->agent?->agent_code,
                    'agent_name' => $sa->agent?->name,
                    'commission_rate' => $this->getCommissionRate($sa, request('scheme_id')),
                    'tickets' => (int) $totals->tickets,
                    'commission' => (float) $totals->commission,
                    'rent' => (float) $totals->rent,
                    'amount' => (float) $totals->amount,
                    'deposit' => (float) $totals->deposit,
                    'remaining' => (float) $totals->remaining,
                ];
            });

            return response()->json(['data' => $result]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to load rupee list: ' . $e->getMessage()], 500);
        }
    }

    public function saveNondh(Request $request, string $id)
    {
        try {
            $subscription = Subscription::findOrFail($id);
            $subscription->update([
                'notes' => $request->input('nondh') ?? $request->input('notes') ?? $subscription->notes,
            ]);
            return response()->json(['message' => 'Saved successfully.']);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to save: ' . $e->getMessage()], 500);
        }
    }

    public function userCollectionReport(Request $request)
    {
        // ... (Keep existing implementation) ...
        try {
            $date = $request->input('date');
            $userName = $request->input('user_name');

            $schemesWithInstallments = Scheme::with('installments')->get()->keyBy('id');
            $customers = Customer::with(['subAgent'])->get()->filter(function ($c) {
                $mb = $c->draw_marked_by;
                if (empty($mb))
                    return false;
                if (is_string($mb))
                    $mb = json_decode($mb, true);
                return !empty($mb);
            });

            $grouped = [];

            foreach ($customers as $customer) {
                $drawPayments = is_array($customer->draw_payments) ? $customer->draw_payments : json_decode($customer->draw_payments ?? '{}', true) ?? [];
                $drawMarkedBy = is_array($customer->draw_marked_by) ? $customer->draw_marked_by : json_decode($customer->draw_marked_by ?? '{}', true) ?? [];
                $drawDates = is_array($customer->draw_payment_dates) ? $customer->draw_payment_dates : json_decode($customer->draw_payment_dates ?? '{}', true) ?? [];
                $drawAmounts = is_array($customer->draw_payment_amounts) ? $customer->draw_payment_amounts : json_decode($customer->draw_payment_amounts ?? '{}', true) ?? [];

                $subAgent = $customer->subAgent;
                $schemeId = $customer->scheme_id;

                $scheme = $schemesWithInstallments->get($schemeId);
                if (!$scheme)
                    continue;

                $installmentPriceMap = $scheme->installments->sortBy('installment_number')->pluck('amount', 'installment_number')->toArray();
                $defaultPrice = (float) ($scheme->ticket_price ?? 0);

                $subAgentId = $subAgent->id ?? 0;
                $subAgentName = $subAgent->name ?? 'Unknown';
                $subAgentCode = $subAgent->sub_agent_code ?? '—';
                $schemeName = $scheme->scheme_name ?? 'Unknown';

                foreach ($drawMarkedBy as $drawNum => $markedBy) {
                    if (empty($markedBy))
                        continue;

                    $status = $drawPayments[$drawNum] ?? 'pending';
                    if ($status !== 'paid')
                        continue;

                    $payDate = $drawDates[$drawNum] ?? $customer->updated_at?->toDateString() ?? now()->toDateString();

                    $ticketPrice = 0;
                    if (isset($drawAmounts[$drawNum]) && $drawAmounts[$drawNum] > 0) {
                        $ticketPrice = (float) $drawAmounts[$drawNum];
                    } elseif (isset($installmentPriceMap[(int) $drawNum])) {
                        $ticketPrice = (float) $installmentPriceMap[(int) $drawNum];
                    } else {
                        $ticketPrice = $defaultPrice;
                    }

                    if (!empty($date) && $payDate !== $date)
                        continue;
                    if (!empty($userName) && $userName !== 'all' && $markedBy !== $userName)
                        continue;

                    $groupKey = "{$markedBy}|{$drawNum}|{$subAgentId}|{$payDate}";

                    if (!isset($grouped[$groupKey])) {
                        $grouped[$groupKey] = [
                            'id' => 'TKT_' . $groupKey,
                            'type' => 'Ticket Marked',
                            'user' => $markedBy,
                            'date' => $payDate,
                            'sub_agent_name' => $subAgentName,
                            'sub_agent_code' => $subAgentCode,
                            'scheme_name' => $schemeName,
                            'draw_number' => (int) $drawNum,
                            'ticket_count' => 0,
                            'ticket_price' => $ticketPrice,
                            'cash_amount' => 0,
                            'online_amount' => 0,
                            'collected_amount' => 0,
                            'nondh' => '',
                        ];
                    }

                    $grouped[$groupKey]['ticket_count'] += 1;
                    $grouped[$groupKey]['collected_amount'] += $ticketPrice;
                }
            }

            $ticketMarkedData = array_values($grouped);

            $depositData = [];

            $depositsQuery = \App\Models\Deposit::with(['subAgent', 'scheme'])->where('deposit', '>', 0);
            if (!empty($date)) {
                $depositsQuery->whereDate('payment_date', $date);
            }
            $deposits = $depositsQuery->get();

            foreach ($deposits as $dep) {
                $depUser = $dep->user ?? 'Admin';
                if (!empty($userName) && $userName !== 'all' && $depUser !== $userName)
                    continue;

                $drawLabel = $dep->draw_number;
                $nondh = $dep->notes ?? '';
                if ($dep->draw_number == 0) {
                    if (str_starts_with($nondh, 'Draws: ')) {
                        $parts = explode(' | ', $nondh, 2);
                        $drawsString = str_replace('Draws: ', '', $parts[0]);
                        $drawArray = array_map('trim', explode(',', $drawsString));
                        if (count($drawArray) > 3) {
                            $drawLabel = $drawArray[0] . ', ' . $drawArray[1] . '...' . end($drawArray);
                        } else {
                            $drawLabel = $drawsString;
                        }
                        $nondh = $parts[1] ?? '';
                    } else {
                        $drawLabel = 'All';
                    }
                }

                $depositData[] = [
                    'id' => 'DEP_' . $dep->id,
                    'type' => 'Ledger Deposit',
                    'user' => $depUser,
                    'date' => $dep->payment_date ?? $dep->created_at->toDateString(),
                    'sub_agent_name' => $dep->subAgent->name ?? 'Unknown',
                    'sub_agent_code' => $dep->subAgent->sub_agent_code ?? '—',
                    'scheme_name' => $dep->scheme->scheme_name ?? 'Unknown',
                    'draw_number' => $drawLabel,
                    'ticket_count' => $dep->ticket_count ?? 0,
                    'ticket_price' => $dep->ticket_price ?? 0,
                    'cash_amount' => (float) ($dep->cash_amount ?? $dep->deposit),
                    'online_amount' => (float) ($dep->online_amount ?? 0),
                    'collected_amount' => (float) $dep->deposit,
                    'nondh' => $nondh,
                ];
            }

            $subsQuery = \App\Models\Subscription::with(['subAgent', 'scheme'])->where('deposit', '>', 0);
            if (!empty($date)) {
                $subsQuery->whereDate('payment_date', $date);
            }
            $subs = $subsQuery->get();

            foreach ($subs as $sub) {
                $subUser = $sub->user ?? 'Admin';
                if (!empty($userName) && $userName !== 'all' && $subUser !== $userName)
                    continue;

                $depositData[] = [
                    'id' => 'SUB_' . $sub->id,
                    'type' => 'Ledger Deposit',
                    'user' => $subUser,
                    'date' => $sub->payment_date ?? $sub->created_at->toDateString(),
                    'sub_agent_name' => $sub->subAgent->name ?? 'Unknown',
                    'sub_agent_code' => $sub->subAgent->sub_agent_code ?? '—',
                    'scheme_name' => $sub->scheme->scheme_name ?? 'Unknown',
                    'draw_number' => $sub->draw_number,
                    'ticket_count' => $sub->ticket_count ?? 0,
                    'ticket_price' => $sub->ticket_price ?? 0,
                    'cash_amount' => (float) ($sub->cash_amount ?? $sub->deposit),
                    'online_amount' => (float) ($sub->online_amount ?? 0),
                    'collected_amount' => (float) $sub->deposit,
                    'nondh' => $sub->notes ?? '',
                ];
            }

            $allData = collect($ticketMarkedData)
                ->concat($depositData)
                ->sortByDesc('date')
                ->values();

            $allUsers = $allData->pluck('user')->filter()->unique()->values();

            return response()->json([
                'data' => $allData,
                'users' => $allUsers,
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage(),
                'line' => $e->getLine(),
                'file' => $e->getFile(),
            ], 500);
        }
    }
}