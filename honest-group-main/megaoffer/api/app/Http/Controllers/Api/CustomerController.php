<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Admin;
use App\Models\Customer;
use App\Models\Scheme;
use App\Models\SubAgent;
use App\Models\Winner;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Database\QueryException;
use Illuminate\Validation\ValidationException;

class CustomerController extends Controller
{
    /* ══════════════════════════════════════════════════════════════
       HELPER — Admin Role Context
    ══════════════════════════════════════════════════════════════ */
    private function getAuthContext(): array
    {
        /** @var Admin $admin */
        $admin = auth()->user();

        if (!$admin) {
            return ['roleId' => null, 'recordId' => null, 'recordType' => null];
        }

        $roleTypeMap = [
            3 => 'Management',
            4 => 'FieldMaster',
            5 => 'Agent',
            6 => 'SubAgent',
        ];

        $pivots = DB::table('admin_roles')->where('admin_id', $admin->id)->get();
        $roleId = isset($admin->role_id) ? (int) $admin->role_id : null;

        // If multi-role or pivots exist, always resolve to the highest authority role (minimum role_id)
        if ($pivots->isNotEmpty()) {
            $highestPivotRole = (int) $pivots->min('role_id');
            if (!$roleId || $roleId > $highestPivotRole) {
                $roleId = $highestPivotRole;
            }
        }

        // SuperAdmin roles — no restrictions
        if (in_array($roleId, [1, 2])) {
            return ['roleId' => $roleId, 'recordId' => null, 'recordType' => null];
        }

        $expectedType = $roleTypeMap[$roleId] ?? null;

        $pivot = $pivots->first(function ($p) use ($roleId, $expectedType) {
            if ($p->role_id == $roleId) return true;
            if ($expectedType && $p->role_record_type === $expectedType) return true;
            return false;
        });

        $resolvedRoleId = $pivot ? (int) $pivot->role_id : ($roleId ?? 1);
        $recordId = $pivot ? $pivot->role_record_id : null;
        $recordType = $pivot ? $pivot->role_record_type : $expectedType;

        // Fallback: If recordId is still missing, lookup the respective model table by user_id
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

        if ($resolvedRoleId === 5 && $recordId) {
            $agentPhone = DB::table('agents')
                ->where('id', $recordId)
                ->value('phone');

            if ($agentPhone) {
                $matchedSubAgent = DB::table('sub_agents')
                    ->where('phone', $agentPhone)
                    ->where('is_active', true)
                    ->first();

                if ($matchedSubAgent) {
                    return [
                        'roleId' => 6,
                        'recordId' => $matchedSubAgent->id,
                        'recordType' => 'SubAgent',
                    ];
                }
            }
        }

        return [
            'roleId' => $resolvedRoleId,
            'recordId' => $recordId,
            'recordType' => $recordType,
        ];
    }

    /**
     * Check if user role is restricted from mutating started schemes.
     * Roles 1 (Super Admin), 2 (Staff), and 3 (Management/Admin) are NEVER restricted.
     * Only Roles 4 (Field Master), 5 (Agent), and 6 (Sub Agent) are restricted.
     */
    private function isRestrictedStartedRole(array $ctx): bool
    {
        return !in_array((int) ($ctx['roleId'] ?? 0), [1, 2, 3]);
    }

    /* ══════════════════════════════════════════════════════════════
       HELPER — Validate Series & Per-Series Ticket Range / Limit
    ══════════════════════════════════════════════════════════════ */
    private function checkSeriesLimit(Scheme $scheme, string $series, ?string $ticketNumber = null, int $batchOffsetForSeries = 0, bool $skipSoldCountCheck = false)
    {
        $series = strtoupper(trim($series));

        // 1. Validate series is within allowed range (e.g. A to B)
        if (!empty($scheme->start_series) && !empty($scheme->end_series)) {
            $start = strtoupper(trim($scheme->start_series));
            $end = strtoupper(trim($scheme->end_series));

            if ($series < $start || $series > $end) {
                return response()->json([
                    'success' => false,
                    'message' => "Invalid Series! This scheme only allows series {$start} to {$end}. You entered '{$series}'.",
                    'errors' => ['series' => ["Series must be between {$start} and {$end}."]],
                ], 422);
            }
        }

        // 2. Decode series_config if present
        $seriesConfig = [];
        if (!empty($scheme->series_config)) {
            $seriesConfig = is_string($scheme->series_config)
                ? json_decode($scheme->series_config, true)
                : $scheme->series_config;
        }

        if (!empty($seriesConfig) && is_array($seriesConfig)) {
            $seriesCfg = collect($seriesConfig)->first(function ($r) use ($series) {
                $sName = strtoupper(trim($r['series'] ?? $r['series_name'] ?? $r['name'] ?? ''));
                return $sName === $series;
            });

            if (!$seriesCfg) {
                return response()->json([
                    'success' => false,
                    'message' => "Series '{$series}' is not configured in this scheme.",
                    'errors' => ['series' => ["Series '{$series}' is not configured in this scheme."]],
                ], 422);
            }

            // Ticket range validation for this series
            $startLimit = (int) ($seriesCfg['ticket_start'] ?? $seriesCfg['start_number'] ?? $seriesCfg['start'] ?? 1);
            $endLimit = (int) ($seriesCfg['ticket_end'] ?? $seriesCfg['end_number'] ?? $seriesCfg['end'] ?? 0);

            if ($ticketNumber !== null && $ticketNumber !== '') {
                $cleanTicket = trim($ticketNumber);
                if (!is_numeric($cleanTicket)) {
                    return response()->json([
                        'success' => false,
                        'message' => "Ticket number must be a valid number.",
                        'errors' => ['ticket_number' => ["Ticket number must be a valid number."]],
                    ], 422);
                }

                $ticketInt = (int) $cleanTicket;
                if ($ticketInt < $startLimit || ($endLimit > 0 && $ticketInt > $endLimit)) {
                    return response()->json([
                        'success' => false,
                        'message' => "Ticket No. {$ticketNumber} is out of range for Series {$series}. Allowed range is {$startLimit} to {$endLimit}.",
                        'errors' => ['ticket_number' => ["Ticket number for Series {$series} must be between {$startLimit} and {$endLimit}."]],
                    ], 422);
                }
            }

            // Per-series sold count limit check
            if (!$skipSoldCountCheck) {
                $limit = (int) ($seriesCfg['ticket_limit'] ?? ($endLimit > 0 ? ($endLimit - $startLimit + 1) : 0));
                if ($limit > 0) {
                    $soldInSeries = Customer::where('scheme_id', $scheme->id)
                        ->where('series', $series)
                        ->count();

                    if (($soldInSeries + $batchOffsetForSeries + 1) > $limit) {
                        return response()->json([
                            'success' => false,
                            'message' => "Series {$series} has reached its ticket limit of " . number_format($limit) . ". Currently sold: " . number_format($soldInSeries) . ".",
                            'errors' => ['series' => ["Series {$series} ticket limit reached."]],
                        ], 422);
                    }
                }
            }
        } elseif ($scheme->ticket_limit > 0) {
            if ($ticketNumber !== null && $ticketNumber !== '') {
                $cleanTicket = trim($ticketNumber);
                if (is_numeric($cleanTicket)) {
                    $ticketInt = (int) $cleanTicket;
                    if ($ticketInt < 1 || $ticketInt > $scheme->ticket_limit) {
                        return response()->json([
                            'success' => false,
                            'message' => "Ticket number must be between 1 and " . number_format($scheme->ticket_limit) . ".",
                            'errors' => ['ticket_number' => ["Ticket number must be between 1 and " . number_format($scheme->ticket_limit) . "."]],
                        ], 422);
                    }
                }
            }

            if (!$skipSoldCountCheck) {
                $totalSold = Customer::where('scheme_id', $scheme->id)->count();

                if (($totalSold + $batchOffsetForSeries + 1) > $scheme->ticket_limit) {
                    return response()->json([
                        'success' => false,
                        'message' => "This scheme has reached its maximum ticket limit of " . number_format($scheme->ticket_limit) . ".",
                        'errors' => ['limit' => ['Ticket limit reached.']],
                    ], 422);
                }
            }
        }

        return null;
    }

    /* ══════════════════════════════════════════════════════════════
       INDEX (With Search, Pagination, Trashed, Scheme & RBAC)
    ══════════════════════════════════════════════════════════════ */
    public function index(Request $request)
    {
        $ctx = $this->getAuthContext();

        $query = Customer::with(['subAgent.agent.fieldMaster.management'])
            ->orderBy('series', 'asc')
            ->orderByRaw('CAST(ticket_number AS UNSIGNED) ASC')
            ->orderBy('ticket_number', 'asc');

        $subAgentId = $request->input('sub_agent_id', $request->input('params.sub_agent_id'));
        $schemeId = $request->input('scheme_id', $request->input('params.scheme_id'));
        $searchQuery = $request->input('search', $request->input('params.search'));
        $ticketQuery = $request->input('ticket', $request->input('params.ticket'));
        $phoneQuery = $request->input('phone', $request->input('params.phone'));
        $trashedFlag = $request->input('trashed', $request->input('params.trashed', false));
        $isTrashed = filter_var($trashedFlag, FILTER_VALIDATE_BOOLEAN);

        if ($subAgentId)
            $query->where('sub_agent_id', $subAgentId);
        if ($schemeId)
            $query->where('scheme_id', $schemeId);

        if ($searchQuery) {
            $query->where(function ($q) use ($searchQuery) {
                $cleanCombo = str_replace([' ', '-'], '', $searchQuery);
                $q->where('name', 'like', "%{$searchQuery}%")
                    ->orWhere('ticket_number', 'like', "%{$searchQuery}%")
                    ->orWhere('series', 'like', "%{$searchQuery}%")
                    ->orWhere('phone', 'like', "%{$searchQuery}%")
                    ->orWhereRaw("CONCAT(series, ticket_number) LIKE ?", ["%{$cleanCombo}%"]);
            });
        }

        if ($ticketQuery) {
            $trimmedTicket = trim($ticketQuery);
            $cleanCombo = strtoupper(str_replace([' ', '-'], '', $trimmedTicket));

            // Check if combo matches Series + TicketNumber format (e.g. A51, AA123, B-51)
            if (preg_match('/^([A-Z]+)(\d+)$/', $cleanCombo, $matches)) {
                $seriesPart = $matches[1];
                $ticketPart = $matches[2];
                $query->where(function ($q) use ($seriesPart, $ticketPart, $cleanCombo, $trimmedTicket) {
                    $q->where(function ($sub) use ($seriesPart, $ticketPart) {
                        $sub->where('series', $seriesPart)
                            ->where(function ($sub2) use ($ticketPart) {
                                $sub2->where('ticket_number', $ticketPart)
                                     ->orWhereRaw('CAST(ticket_number AS UNSIGNED) = ?', [(int) $ticketPart]);
                            });
                    })
                    ->orWhereRaw("UPPER(CONCAT(series, ticket_number)) = ?", [$cleanCombo])
                    ->orWhere('ticket_number', $trimmedTicket);
                });
            } elseif (is_numeric($cleanCombo)) {
                // Numeric ticket number: exact match
                $query->where(function ($q) use ($cleanCombo, $trimmedTicket) {
                    $q->where('ticket_number', $trimmedTicket)
                        ->orWhere('ticket_number', $cleanCombo)
                        ->orWhereRaw('CAST(ticket_number AS UNSIGNED) = ?', [(int) $cleanCombo])
                        ->orWhere('series', $trimmedTicket);
                });
            } else {
                // Alphabetical series or general exact match
                $query->where(function ($q) use ($cleanCombo, $trimmedTicket) {
                    $q->where('series', $trimmedTicket)
                        ->orWhere('series', $cleanCombo)
                        ->orWhere('ticket_number', $trimmedTicket)
                        ->orWhereRaw("UPPER(CONCAT(series, ticket_number)) = ?", [$cleanCombo]);
                });
            }
        }

        if ($phoneQuery) {
            $trimmedPhone = trim($phoneQuery);
            $cleanPhone = preg_replace('/[^0-9]/', '', $trimmedPhone);
            $last10 = strlen($cleanPhone) >= 10 ? substr($cleanPhone, -10) : $cleanPhone;

            $query->where(function ($q) use ($trimmedPhone, $cleanPhone, $last10) {
                $q->where('phone', $trimmedPhone)
                  ->orWhere('phone', $cleanPhone)
                  ->orWhere('phone', $last10)
                  ->orWhereRaw("REPLACE(REPLACE(REPLACE(phone, ' ', ''), '-', ''), '+91', '') = ?", [$last10]);
            });
        }

        switch ($ctx['roleId']) {
            case 1:
            case 2:
                break;
            case 3:
                if (!$ctx['recordId']) {
                    $query->whereRaw('1 = 0');
                    break;
                }
                $query->whereHas('subAgent.agent.fieldMaster', fn($q) => $q->where('management_id', $ctx['recordId']));
                break;
            case 4:
                if (!$ctx['recordId']) {
                    $query->whereRaw('1 = 0');
                    break;
                }
                $query->whereHas('subAgent.agent', fn($q) => $q->where('field_master_id', $ctx['recordId']));
                break;
            case 5:
                if (!$ctx['recordId']) {
                    $query->whereRaw('1 = 0');
                    break;
                }
                $query->whereHas('subAgent', fn($q) => $q->where('agent_id', $ctx['recordId']));
                break;
            case 6:
                if (!$ctx['recordId']) {
                    $query->whereRaw('1 = 0');
                    break;
                }
                $query->where('sub_agent_id', $ctx['recordId']);
                break;
            default:
                $query->whereRaw('1 = 0');
        }

        if ($isTrashed)
            $query->onlyTrashed();

        $page = $request->input('page', $request->input('params.page', 1));
        $perPage = $request->input('per_page', $request->input('params.per_page', 10));

        $customers = $query->paginate($perPage, ['*'], 'page', $page);

        return response()->json(['success' => true, 'data' => $customers]);
    }

    /* ══════════════════════════════════════════════════════════════
       GET BY SUB AGENT
    ══════════════════════════════════════════════════════════════ */
    public function getBySubAgent($subAgentId, Request $request)
    {
        $query = Customer::where('sub_agent_id', $subAgentId)->where('is_active', true);

        if ($request->filled('scheme_id')) {
            $query->where('scheme_id', $request->scheme_id);
        }

        $customers = $query->orderBy('name', 'asc')
            ->get(['id', 'name', 'ticket_number', 'series', 'phone', 'village', 'address', 'gift_choice', 'is_active', 'scheme_id']);

        return response()->json(['success' => true, 'data' => $customers]);
    }

    /* ══════════════════════════════════════════════════════════════
       STORE (single customer)
    ══════════════════════════════════════════════════════════════ */
    public function store(Request $request)
    {
        $ctx = $this->getAuthContext();

        $validated = $request->validate([
            'sub_agent_id' => 'required|exists:sub_agents,id',
            'scheme_id' => 'required|exists:schemes,id',
            'series' => 'required|string|max:255',
            'ticket_number' => 'required|string|max:255',
            'name' => 'required|string|max:255',
            'phone' => 'required|string|max:15',
            'village' => 'nullable|string|max:255',
            'address' => 'nullable|string|max:500',
            'gift_choice' => 'nullable|string|max:255',
            'is_active' => 'required|boolean',
        ]);

        if ($ctx['roleId'] === 6 && $validated['sub_agent_id'] != $ctx['recordId']) {
            return response()->json(['message' => 'Unauthorized: You can only add customers under your own account.'], 403);
        }

        if ($ctx['roleId'] === 5 && $ctx['recordId']) {
            $isUnderAgent = SubAgent::where('id', $validated['sub_agent_id'])
                ->where('agent_id', $ctx['recordId'])
                ->exists();
            if (!$isUnderAgent) {
                return response()->json(['message' => 'Unauthorized: You can only add customers under your own Agent account.'], 403);
            }
        }

        if ($ctx['roleId'] === 4 && $ctx['recordId']) {
            $isUnderFm = SubAgent::where('id', $validated['sub_agent_id'])
                ->whereHas('agent', fn($q) => $q->where('field_master_id', $ctx['recordId']))
                ->exists();
            if (!$isUnderFm) {
                return response()->json(['message' => 'Unauthorized: Selected sub-agent does not belong to your Field Master hierarchy.'], 403);
            }
        }

        if ($ctx['roleId'] === 3 && $ctx['recordId']) {
            $isUnderMgmt = SubAgent::where('id', $validated['sub_agent_id'])
                ->whereHas('agent.fieldMaster', fn($q) => $q->where('management_id', $ctx['recordId']))
                ->exists();
            if (!$isUnderMgmt) {
                return response()->json(['message' => 'Unauthorized: Selected sub-agent does not belong to your Management hierarchy.'], 403);
            }
        }

        $scheme = Scheme::findOrFail($validated['scheme_id']);

        if ($this->isRestrictedStartedRole($ctx) && $scheme->is_started) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot add customer: This scheme has already started.',
                'errors' => ['scheme_id' => ['This scheme has already started. New customers cannot be added.']],
            ], 422);
        }

        $limitError = $this->checkSeriesLimit($scheme, $validated['series'], $validated['ticket_number']);
        if ($limitError)
            return $limitError;

        $exists = Customer::where('scheme_id', $validated['scheme_id'])
            ->where('series', strtoupper(trim($validated['series'])))
            ->where('ticket_number', $validated['ticket_number'])
            ->exists();

        if ($exists) {
            return response()->json([
                'message' => 'This ticket number already exists in this series for the selected scheme.',
                'errors' => ['ticket_number' => ['Ticket number already exists in this series.']],
            ], 422);
        }

        $adminName = 'Admin';
        if (auth()->check()) {
            $user = auth()->user();
            $adminName = $user->name ?? $user->first_name ?? $user->username ?? $user->email ?? 'Admin';
        }
        $validated['added_by'] = $adminName ?: 'Admin';
        
        // Ensure explicit null if not provided
        $validated['address'] = $validated['address'] ?? null;

        try {
            $customer = Customer::create($validated);
            $customer->load('subAgent');

            return response()->json([
                'message' => 'Customer created successfully.',
                'data' => $customer,
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'An unexpected server error occurred.',
                'error_details' => $e->getMessage(),
            ], 500);
        }
    }

    /* ══════════════════════════════════════════════════════════════
       SHOW
    ══════════════════════════════════════════════════════════════ */
    public function show(string $id)
    {
        $ctx = $this->getAuthContext();
        $customer = Customer::withTrashed()->with('subAgent')->findOrFail($id);

        if ($ctx['roleId'] === 6 && $customer->sub_agent_id != $ctx['recordId']) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        if ($ctx['roleId'] === 5 && $ctx['recordId']) {
            $customer->loadMissing('subAgent');
            if ($customer->subAgent?->agent_id != $ctx['recordId']) {
                return response()->json(['message' => 'Unauthorized.'], 403);
            }
        }

        if ($ctx['roleId'] === 4 && $ctx['recordId']) {
            $customer->loadMissing('subAgent.agent');
            if ($customer->subAgent?->agent?->field_master_id != $ctx['recordId']) {
                return response()->json(['message' => 'Unauthorized.'], 403);
            }
        }

        return response()->json(['data' => $customer]);
    }

    /* ══════════════════════════════════════════════════════════════
       UPDATE
    ══════════════════════════════════════════════════════════════ */
    public function update(Request $request, string $id)
    {
        $ctx = $this->getAuthContext();
        $customer = Customer::findOrFail($id);

        if ($ctx['roleId'] === 6) {
            return response()->json(['message' => 'Unauthorized: Sub-agents are not allowed to edit customers.'], 403);
        }

        if ($ctx['roleId'] === 4 && $ctx['recordId']) {
            $customer->loadMissing('subAgent.agent');
            if ($customer->subAgent?->agent?->field_master_id != $ctx['recordId']) {
                return response()->json(['message' => 'Unauthorized: Customer does not belong to your Field Master hierarchy.'], 403);
            }
        }

        $validated = $request->validate([
            'sub_agent_id' => 'required|exists:sub_agents,id',
            'scheme_id' => 'required|exists:schemes,id',
            'series' => 'required|string|max:255',
            'ticket_number' => 'required|string|max:255',
            'name' => 'required|string|max:255',
            'phone' => 'required|string|max:15',
            'village' => 'nullable|string|max:255',
            'address' => 'nullable|string|max:500',
            'gift_choice' => 'nullable|string|max:255',
        ]);

        if ($ctx['roleId'] === 6) {
            $validated['sub_agent_id'] = $ctx['recordId'];
        } elseif ($ctx['roleId'] === 4 && $ctx['recordId']) {
            $isUnderFm = SubAgent::where('id', $validated['sub_agent_id'])
                ->whereHas('agent', fn($q) => $q->where('field_master_id', $ctx['recordId']))
                ->exists();
            if (!$isUnderFm) {
                return response()->json(['message' => 'Unauthorized: Selected sub-agent does not belong to your Field Master hierarchy.'], 403);
            }
        }
        
        // Ensure explicit null if not provided
        $validated['address'] = $validated['address'] ?? null;

        $scheme = Scheme::findOrFail($validated['scheme_id']);

        if ($this->isRestrictedStartedRole($ctx) && ($scheme->is_started || ($customer->scheme && $customer->scheme->is_started))) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot update customer: This scheme has already started.',
                'errors' => ['scheme_id' => ['This scheme has already started. Customers cannot be edited.']],
            ], 422);
        }

        $limitError = $this->checkSeriesLimit($scheme, $validated['series'], $validated['ticket_number'], 0, true);
        if ($limitError)
            return $limitError;

        $exists = Customer::where('scheme_id', $validated['scheme_id'])
            ->where('series', strtoupper(trim($validated['series'])))
            ->where('ticket_number', trim($validated['ticket_number']))
            ->where('id', '!=', $customer->id)
            ->exists();

        if ($exists) {
            return response()->json([
                'message' => 'This ticket number already exists in this series for the selected scheme.',
                'errors' => ['ticket_number' => ['Ticket number already exists in this series.']],
            ], 422);
        }

        $customer->update($validated);
        $customer->load('subAgent');

        return response()->json(['message' => 'Customer updated successfully.', 'data' => $customer]);
    }

    /* ══════════════════════════════════════════════════════════════
       SOFT DELETE
    ══════════════════════════════════════════════════════════════ */
    
    public function updateNote(Request $request, string $id)
    {
        $customer = Customer::findOrFail($id);
        $validated = $request->validate([
            'note' => 'nullable|string'
        ]);
        $customer->note = $validated['note'] ?? null;
        $customer->save();
        return response()->json(['message' => 'Note updated successfully.', 'note' => $customer->note]);
    }

    public function destroy(string $id)
    {
        $ctx = $this->getAuthContext();
        $customer = Customer::with('scheme')->findOrFail($id);

        if ($this->isRestrictedStartedRole($ctx) && $customer->scheme && $customer->scheme->is_started) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete customer: This scheme has already started.',
                'errors' => ['scheme_id' => ['This scheme has already started. Customers cannot be deleted.']],
            ], 422);
        }

        if ($ctx['roleId'] === 6) {
            return response()->json(['message' => 'Unauthorized: Sub-agents are not allowed to delete customers.'], 403);
        }

        if ($ctx['roleId'] === 4 && $ctx['recordId']) {
            $customer->loadMissing('subAgent.agent');
            if ($customer->subAgent?->agent?->field_master_id != $ctx['recordId']) {
                return response()->json(['message' => 'Unauthorized: Customer does not belong to your Field Master hierarchy.'], 403);
            }
        }

        $customer->delete();
        return response()->json(['message' => 'Customer deleted successfully.']);
    }

    /* ══════════════════════════════════════════════════════════════
       RESTORE
    ══════════════════════════════════════════════════════════════ */
    public function restore(string $id)
    {
        $ctx = $this->getAuthContext();
        $customer = Customer::onlyTrashed()->findOrFail($id);

        if ($ctx['roleId'] === 6) {
            return response()->json(['message' => 'Unauthorized: Sub-agents are not allowed to restore customers.'], 403);
        }

        if ($ctx['roleId'] === 4 && $ctx['recordId']) {
            $customer->loadMissing('subAgent.agent');
            if ($customer->subAgent?->agent?->field_master_id != $ctx['recordId']) {
                return response()->json(['message' => 'Unauthorized: Customer does not belong to your Field Master hierarchy.'], 403);
            }
        }

        $customer->restore();
        return response()->json(['message' => 'Customer restored successfully.', 'data' => $customer]);
    }

    /* ══════════════════════════════════════════════════════════════
       FORCE DELETE
    ══════════════════════════════════════════════════════════════ */
    public function forceDelete(string $id)
    {
        $ctx = $this->getAuthContext();
        $customer = Customer::onlyTrashed()->with('scheme')->findOrFail($id);

        if ($this->isRestrictedStartedRole($ctx) && $customer->scheme && $customer->scheme->is_started) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete customer: This scheme has already started.',
                'errors' => ['scheme_id' => ['This scheme has already started. Customers cannot be deleted.']],
            ], 422);
        }

        if ($ctx['roleId'] === 6) {
            return response()->json(['message' => 'Unauthorized: Sub-agents are not allowed to delete customers.'], 403);
        }

        if ($ctx['roleId'] === 4 && $ctx['recordId']) {
            $customer->loadMissing('subAgent.agent');
            if ($customer->subAgent?->agent?->field_master_id != $ctx['recordId']) {
                return response()->json(['message' => 'Unauthorized: Customer does not belong to your Field Master hierarchy.'], 403);
            }
        }

        $customer->forceDelete();
        return response()->json(['message' => 'Customer permanently deleted.']);
    }

    /* ══════════════════════════════════════════════════════════════
       BULK DELETE
    ══════════════════════════════════════════════════════════════ */
    public function bulkDelete(Request $request)
    {
        $ctx = $this->getAuthContext();
        $request->validate(['ids' => 'required|array']);

        if ($ctx['roleId'] === 6) {
            return response()->json(['message' => 'Unauthorized: Sub-agents are not allowed to delete customers.'], 403);
        }

        $ids = $request->ids;
        if ($ctx['roleId'] === 4 && $ctx['recordId']) {
            $ids = Customer::whereIn('id', $ids)
                ->whereHas('subAgent.agent', fn($q) => $q->where('field_master_id', $ctx['recordId']))
                ->pluck('id')
                ->toArray();
        }

        if ($this->isRestrictedStartedRole($ctx)) {
            $hasStarted = Customer::whereIn('id', $ids)
                ->with('scheme')
                ->get()
                ->contains(function ($c) {
                    return $c->scheme && $c->scheme->is_started;
                });

            if ($hasStarted) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cannot delete selected customers: One or more selected customers belong to a scheme that has already started.',
                ], 422);
            }
        }

        Customer::whereIn('id', $ids)->delete();
        return response()->json(['message' => 'Selected customers deleted successfully.']);
    }

    /* ══════════════════════════════════════════════════════════════
       GET SUB AGENTS (Dropdown filtered by Role)
    ══════════════════════════════════════════════════════════════ */
    public function getSubAgents()
    {
        $ctx = $this->getAuthContext();
        $query = SubAgent::where('is_active', true)
            ->with('agent:id,name,agent_code')
            ->select('id', 'name', 'sub_agent_code', 'agent_id');

        switch ($ctx['roleId']) {
            case 3:
                if ($ctx['recordId']) {
                    $query->whereHas('agent.fieldMaster', fn($q) => $q->where('management_id', $ctx['recordId']));
                } else {
                    $query->whereRaw('1 = 0');
                }
                break;
            case 4:
                if ($ctx['recordId']) {
                    $query->whereHas('agent', fn($q) => $q->where('field_master_id', $ctx['recordId']));
                } else {
                    $query->whereRaw('1 = 0');
                }
                break;
            case 5:
                if ($ctx['recordId']) {
                    $query->where('agent_id', $ctx['recordId']);
                } else {
                    $query->whereRaw('1 = 0');
                }
                break;
            case 6:
                if ($ctx['recordId']) {
                    $query->where('id', $ctx['recordId']);
                } else {
                    $query->whereRaw('1 = 0');
                }
                break;
        }

        $subAgents = $query->get()->sortBy('sub_agent_code', SORT_NATURAL)->values();

        return response()->json(['data' => $subAgents]);
    }

    /* ══════════════════════════════════════════════════════════════
       BULK STORE
    ══════════════════════════════════════════════════════════════ */
    public function bulkStore(Request $request)
    {
        $ctx = $this->getAuthContext();

        $request->validate([
            'customers' => 'required|array|min:1|max:500',
            'customers.*.sub_agent_id' => 'required|exists:sub_agents,id',
            'customers.*.scheme_id' => 'required|exists:schemes,id',
            'customers.*.series' => 'required|string|max:255',
            'customers.*.ticket_number' => 'required|string|max:255',
            'customers.*.name' => 'required|string|max:255',
            'customers.*.phone' => 'required|digits:10',
            'customers.*.village' => 'nullable|string|max:255',
            'customers.*.address' => 'nullable|string|max:500',
            'customers.*.gift_choice' => 'nullable|string|max:255',
        ]);

        if ($ctx['roleId'] === 6 && $ctx['recordId']) {
            foreach ($request->customers as &$c) {
                $c['sub_agent_id'] = $ctx['recordId'];
            }
            unset($c);
        } elseif ($ctx['roleId'] === 4 && $ctx['recordId']) {
            $subAgentIds = array_unique(array_column($request->customers, 'sub_agent_id'));
            $validSubAgentIds = SubAgent::whereIn('id', $subAgentIds)
                ->whereHas('agent', fn($q) => $q->where('field_master_id', $ctx['recordId']))
                ->pluck('id')
                ->toArray();
            $invalidIds = array_diff($subAgentIds, $validSubAgentIds);
            if (!empty($invalidIds)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized: One or more selected sub-agents do not belong to your Field Master hierarchy.',
                ], 403);
            }
        }

        $customers = $request->customers;
        $schemeIds = array_unique(array_column($customers, 'scheme_id'));
        $schemeMap = Scheme::whereIn('id', $schemeIds)->get()->keyBy('id');

        $batchSeriesCount = [];

        foreach ($customers as $index => $c) {
            $rowNum = $index + 1;
            $scheme = $schemeMap[$c['scheme_id']] ?? null;
            if (!$scheme)
                continue;

            if ($this->isRestrictedStartedRole($ctx) && $scheme->is_started) {
                return response()->json([
                    'success' => false,
                    'message' => "Row {$rowNum}: Cannot add customer: Scheme '{$scheme->scheme_name}' has already started.",
                ], 422);
            }

            $series = strtoupper(trim($c['series']));
            $batchKey = "{$scheme->id}:{$series}";
            $batchOffset = $batchSeriesCount[$batchKey] ?? 0;

            $limitError = $this->checkSeriesLimit($scheme, $c['series'], $c['ticket_number'], $batchOffset);
            if ($limitError) {
                $errData = $limitError->getData(true);
                return response()->json([
                    'success' => false,
                    'message' => "Row {$rowNum}: " . ($errData['message'] ?? 'Validation failed.'),
                    'errors' => $errData['errors'] ?? [],
                ], 422);
            }

            if ($scheme->ticket_limit > 0 && empty($scheme->series_config)) {
                $globalKey = "global:{$scheme->id}";
                $batchGlobal = $batchSeriesCount[$globalKey] ?? 0;
                $batchSeriesCount[$globalKey] = $batchGlobal + 1;
            }

            $batchSeriesCount[$batchKey] = $batchOffset + 1;
        }

        $batchKeys = array_map(function ($c) {
            return $c['scheme_id'] . '-' . strtoupper(trim($c['series'])) . '-' . trim($c['ticket_number']);
        }, $customers);

        if (count($batchKeys) !== count(array_unique($batchKeys))) {
            return response()->json(['message' => 'Duplicate series + ticket combinations found within your uploaded file.'], 422);
        }

        $existingRecords = Customer::whereIn('scheme_id', $schemeIds)
            ->get(['scheme_id', 'series', 'ticket_number']);

        $existingKeys = $existingRecords->map(function ($c) {
            return $c->scheme_id . '-' . strtoupper(trim($c->series)) . '-' . trim($c->ticket_number);
        })->toArray();

        $duplicates = array_intersect($batchKeys, $existingKeys);

        if (!empty($duplicates)) {
            $duplicateMessages = array_map(function ($key) {
                $parts = explode('-', $key);
                return $parts[1] . '-' . $parts[2];
            }, array_values($duplicates));

            return response()->json([
                'message' => 'The following tickets already exist for their respective series in the database: ' . implode(', ', $duplicateMessages),
            ], 422);
        }

        $chunks = array_chunk($customers, 100);
        $totalInserted = 0;

        $adminName = auth()->user() ? auth()->user()->name : 'Admin';

        foreach ($chunks as $chunk) {
            $rows = array_map(fn($item) => [
                'sub_agent_id' => $item['sub_agent_id'],
                'scheme_id' => $item['scheme_id'],
                'series' => strtoupper(trim($item['series'])),
                'ticket_number' => $item['ticket_number'],
                'name' => $item['name'],
                'phone' => $item['phone'],
                'village' => $item['village'] ?? null,
                'address' => $item['address'] ?? null, // Handled properly for bulk insertion
                'gift_choice' => $item['gift_choice'] ?? null,
                'is_active' => true,
                'added_by' => $adminName,
                'created_at' => now(),
                'updated_at' => now(),
            ], $chunk);

            Customer::insert($rows);
            $totalInserted += count($rows);
        }

        return response()->json([
            'message' => "{$totalInserted} customers added successfully.",
            'count' => $totalInserted,
        ], 201);
    }

    /* ══════════════════════════════════════════════════════════════
       GET GIFTS (Dropdown)
    ══════════════════════════════════════════════════════════════ */
    public function getGifts()
    {
        $gifts = [
            ['id' => 'Pedestal Fan', 'name' => 'Gift 1: Pedestal Fan (પેડેસ્ટલ ફેન)'],
            ['id' => 'Jhula', 'name' => 'Gift 2: Jhula / Swing (ઝુલો)'],
            ['id' => 'Tower Fan', 'name' => 'Gift 3: Tower Fan (ટાવર ફેન)'],
            ['id' => 'Electric Stove + Dosa Tawa', 'name' => 'Gift 4: Electric Stove + Dosa Tawa (ઈલેક્ટ્રીક સગડી + ઢોસા તવો)'],
            ['id' => 'Ceiling Fan + Table Fan', 'name' => 'Gift 5: Ceiling Fan + Table Fan (સીલીંગ ફેન + ટેબલ ફેન)'],
            ['id' => 'Bag Combo', 'name' => 'Gift 6: Trolley, Travelling & School Bag'],
        ];

        return response()->json(['success' => true, 'data' => $gifts]);
    }

    /* ══════════════════════════════════════════════════════════════
       GET MEMBER DETAILS
    ══════════════════════════════════════════════════════════════ */
    public function getMemberDetails(Request $request)
    {
        $request->validate(['mobile' => 'required|digits:10']);

        $mobile = $request->mobile;

        $customers = Customer::with(['scheme.installments', 'subAgent'])
            ->where('phone', $mobile)
            ->get();

        if ($customers->isEmpty()) {
            return response()->json(['error' => 'No member found with this mobile number'], 404);
        }

        $noticeMessage = \App\Models\Message::whereIn('target_group', ['Paid Customers Only', 'Ticket Notice', 'All Customers'])
            ->latest()
            ->value('message');

        $result = [];

        foreach ($customers as $customer) {
            $scheme = $customer->scheme;
            if (!$scheme)
                continue;

            $totalDraws = $scheme->total_draws ?? 0;
            $installments = $scheme->installments ?? collect([]);
            $installmentAmounts = $installments->sortBy('installment_number')
                ->pluck('amount')->values()->toArray();

            if (empty($installmentAmounts)) {
                $installmentAmounts = array_fill(0, $totalDraws, $scheme->ticket_price);
            }

            $drawPayments = $customer->draw_payments;
            if (is_string($drawPayments))
                $drawPayments = json_decode($drawPayments, true) ?? [];
            $drawPayments = $drawPayments ?? [];

            $drawMarkedBy = $customer->draw_marked_by;
            if (is_string($drawMarkedBy))
                $drawMarkedBy = json_decode($drawMarkedBy, true) ?? [];
            $drawMarkedBy = $drawMarkedBy ?? [];

            $installmentsMap = $installments->keyBy('installment_number');

            $paymentStatus = [];
            for ($draw = 1; $draw <= $totalDraws; $draw++) {
                $currentInstallment = $installmentsMap->get($draw);
                $paymentStatus[$draw] = [
                    'status' => $drawPayments[$draw] ?? 'pending',
                    'marked_by' => $drawMarkedBy[$draw] ?? null,
                    'amount' => $installmentAmounts[$draw - 1] ?? $scheme->ticket_price,
                    'installment_id' => $currentInstallment ? $currentInstallment->id : null,
                    'draw_date' => $currentInstallment ? $currentInstallment->draw_date : null,
                ];
            }

            try {
                $winnings = Winner::with(['prize', 'installment'])
                    ->where('scheme_id', $customer->scheme_id)
                    ->where('ticket_number', $customer->ticket_number)
                    ->get()
                    ->map(fn($w) => [
                        'round' => optional($w->installment)->installment_number ?? null,
                        'prize_name' => optional($w->prize)->prize_name ?? '—',
                        'prize_amount' => optional($w->prize)->prize_amount ?? 0,
                        'draw_date' => optional($w->installment)->draw_date ?? null,
                    ]);
            } catch (\Exception $e) {
                $winnings = collect([]);
            }

            $paidCount = count(array_filter($drawPayments, fn($s) => $s === 'paid'));
            $pendingCount = $totalDraws - $paidCount;

            $schemeName = $scheme->name ?? '';
            $schemeNameGu = $scheme->name_gu ?? null;

            $subAgentData = null;
            if ($customer->subAgent) {
                $subAgentData = [
                    'name' => $customer->subAgent->name ?? '',
                    'sub_agent_code' => $customer->subAgent->sub_agent_code ?? '',
                    'phone' => $customer->subAgent->phone ?? null,
                    'village' => $customer->subAgent->village ?? null,
                    'agent' => null
                ];
                if ($customer->subAgent->agent) {
                    $subAgentData['agent'] = [
                        'name' => $customer->subAgent->agent->name ?? '',
                        'agent_code' => $customer->subAgent->agent->agent_code ?? '',
                        'phone' => $customer->subAgent->agent->phone ?? null,
                        'village' => $customer->subAgent->agent->village ?? null,
                    ];
                }
            }

            $result[] = [
                'customer_id' => $customer->id,
                'name' => $customer->name,
                'mobile' => $customer->phone,
                'ticket_number' => $customer->ticket_number,
                'series' => $customer->series,
                'village' => $customer->village,
                'address' => $customer->address, // Added Address mapping for responses
                'gift_choice' => $customer->gift_choice,

                'scheme' => [
                    'id' => $scheme->id,
                    'name' => $schemeName,
                    'scheme_name' => $scheme->scheme_name ?? $schemeName,
                    'name_gu' => $schemeNameGu,
                    'total_draws' => $totalDraws,
                    'ticket_price' => $scheme->ticket_price,
                    'thumbnail' => $scheme->thumbnail,
                ],

                'payment_status' => $paymentStatus,
                'paid_draws' => $paidCount,
                'pending_draws' => $pendingCount,
                'winnings' => $winnings,

                'sub_agent' => $subAgentData,
                'notice_message' => $noticeMessage,
            ];
        }

        if (empty($result)) {
            return response()->json(['error' => 'No member found with this mobile number'], 404);
        }

        return response()->json(['success' => true, 'data' => $result]);
    }

    /* ══════════════════════════════════════════════════════════════
       SCHEME STATS (live sold / remaining per series)
    ══════════════════════════════════════════════════════════════ */
    public function schemeStats($schemeId)
    {
        $scheme = Scheme::findOrFail($schemeId);
        $totalSold = Customer::where('scheme_id', $schemeId)->count();

        $seriesStats = [];

        $seriesConfig = [];
        if (!empty($scheme->series_config)) {
            $seriesConfig = is_string($scheme->series_config)
                ? json_decode($scheme->series_config, true)
                : $scheme->series_config;
        }

        if (!empty($seriesConfig) && is_array($seriesConfig)) {
            $soldBySeries = Customer::where('scheme_id', $schemeId)
                ->selectRaw('series, COUNT(*) as sold')
                ->groupBy('series')
                ->pluck('sold', 'series');

            foreach ($seriesConfig as $cfg) {
                $s = $cfg['series'];
                $tStart = (int) ($cfg['ticket_start'] ?? $cfg['start_number'] ?? 1);
                $tEnd = (int) ($cfg['ticket_end'] ?? $cfg['end_number'] ?? 0);
                $limit = (int) ($cfg['ticket_limit'] ?? ($tEnd > 0 ? ($tEnd - $tStart + 1) : 0));
                $sold = (int) ($soldBySeries[$s] ?? 0);
                $remaining = $limit > 0 ? max(0, $limit - $sold) : null;

                $seriesStats[] = [
                    'series' => $s,
                    'ticket_start' => $tStart,
                    'ticket_end' => $tEnd,
                    'ticket_limit' => $limit,
                    'sold' => $sold,
                    'remaining' => $remaining,
                ];
            }
        }

        $totalLimit = !empty($seriesStats)
            ? array_sum(array_column($seriesStats, 'ticket_limit'))
            : $scheme->ticket_limit;

        $totalRemaining = $totalLimit > 0
            ? max(0, $totalLimit - $totalSold)
            : null;

        return response()->json([
            'success' => true,
            'data' => [
                'sold' => $totalSold,
                'remaining' => $totalRemaining,
                'ticket_limit' => $totalLimit,
                'start_series' => $scheme->start_series,
                'end_series' => $scheme->end_series,
                'series_config' => $seriesConfig,
                'series_stats' => $seriesStats,
            ],
        ]);
    }

    /* ══════════════════════════════════════════════════════════════
       CUSTOMER TRACKER
    ══════════════════════════════════════════════════════════════ */
    public function tracker(\Illuminate\Http\Request $request)
    {
        $search = $request->query('query');
        $schemeId = $request->query('scheme_id');

        if (!$search) {
            return response()->json(['message' => 'Please provide a phone number or ticket number.'], 400);
        }

        $cleanSearch = str_replace(['-', ' '], '', $search);

        $query = Customer::where(function ($q) use ($search, $cleanSearch) {
            $q->where('phone', $search)
                ->orWhere('ticket_number', $search)
                ->orWhere('ticket_number', $cleanSearch)
                ->orWhere(\Illuminate\Support\Facades\DB::raw("CONCAT(COALESCE(series, ''), ticket_number)"), $cleanSearch)
                ->orWhere(\Illuminate\Support\Facades\DB::raw("CONCAT(COALESCE(series, ''), '-', ticket_number)"), $search);
        })
            ->with([
                'scheme',
                'subAgent.agent.fieldMaster.management'
            ]);

        if ($schemeId) {
            $query->where('scheme_id', $schemeId);
        }

        $customers = $query->get();

        if ($customers->isEmpty()) {
            return response()->json(['message' => 'Customer records not found for this search/scheme.'], 404);
        }

        $primaryCustomer = $customers->first();

        $subsData = $customers->map(function ($ticket) {
            $sa = $ticket->subAgent;
            $ag = $sa ? $sa->agent : null;
            $fm = $ag ? $ag->fieldMaster : null;
            $mg = $fm ? $fm->management : null;

            $scheme = $ticket->scheme;
            $totalDraws = $scheme ? $scheme->total_draws : 0;

            $drawPayments = $ticket->draw_payments;
            if (is_string($drawPayments)) {
                $drawPayments = json_decode($drawPayments, true) ?? [];
            } else {
                $drawPayments = $drawPayments ?? [];
            }

            $paidDraws = [];
            $unpaidDraws = [];

            for ($i = 1; $i <= $totalDraws; $i++) {
                if (isset($drawPayments[$i]) && $drawPayments[$i] === 'paid') {
                    $paidDraws[] = $i;
                } else {
                    $unpaidDraws[] = $i;
                }
            }

            return [
                'id' => $ticket->id,
                'scheme_name' => $scheme ? $scheme->scheme_name : 'Unknown Scheme',
                'ticket_count' => 1,
                'total_draws' => $totalDraws,
                'paid_draws' => $paidDraws,
                'unpaid_draws' => $unpaidDraws,
                'hierarchy' => [
                    'management' => $mg ? ['name' => $mg->name, 'code' => $mg->management_code ?? $mg->id, 'phone' => $mg->phone] : null,
                    'field_master' => $fm ? ['name' => $fm->name, 'code' => $fm->fm_code, 'phone' => $fm->phone] : null,
                    'main_agent' => $ag ? ['name' => $ag->name, 'code' => $ag->agent_code, 'phone' => $ag->phone] : null,
                    'sub_agent' => $sa ? ['name' => $sa->name, 'code' => $sa->sub_agent_code, 'phone' => $sa->phone] : null,
                ]
            ];
        });

        return response()->json([
            'data' => [
                'customer' => [
                    'id' => $primaryCustomer->id,
                    'name' => $primaryCustomer->name,
                    'phone' => $primaryCustomer->phone,
                    'customer_code' => $primaryCustomer->series . $primaryCustomer->ticket_number,
                    'village' => $primaryCustomer->village,
                    'address' => $primaryCustomer->address, // Added Address mapping for responses
                ],
                'subscriptions' => $subsData
            ]
        ]);
    }
}