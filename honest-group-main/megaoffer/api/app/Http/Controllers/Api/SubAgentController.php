<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Admin;
use App\Models\Agent;
use App\Models\Customer;
use App\Models\SubAgent;
use App\Models\CommissionRate;
use App\Http\Resources\SubAgentResource;
use App\Traits\FindOrCreateAdmin;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class SubAgentController extends Controller
{
    use FindOrCreateAdmin;

    /* ── Auth context helper ── */
    private function getAuthContext(): array
    {
        /** @var Admin $admin */
        $admin = auth()->user();

        if (!$admin) {
            return ['roleId' => null, 'recordId' => null, 'recordType' => null];
        }

        $roleTypeMap = [3 => 'Management', 4 => 'FieldMaster', 5 => 'Agent', 6 => 'SubAgent'];

        $pivots = DB::table('admin_roles')->where('admin_id', $admin->id)->get();
        $roleId = isset($admin->role_id) ? (int) $admin->role_id : null;

        // If multi-role or pivots exist, always resolve to the highest authority role (minimum role_id)
        if ($pivots->isNotEmpty()) {
            $highestPivotRole = (int) $pivots->min('role_id');
            if (!$roleId || $roleId > $highestPivotRole) {
                $roleId = $highestPivotRole;
            }
        }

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

    /**
     * ✅ NEW: decode the `commissions` field sent from the frontend.
     */
    private function decodeCommissionsInput(Request $request): array
    {
        if (!$request->filled('commissions')) {
            return [];
        }

        $raw = $request->input('commissions');
        $decoded = is_string($raw) ? json_decode($raw, true) : $raw;

        return is_array($decoded) ? $decoded : [];
    }

    /**
     * ✅ NEW: save/update commission rows for a sub agent.
     */
    private function syncCommissionRates(int $subAgentId, array $commissionsInput): void
    {
        $submittedSchemeIds = [];

        foreach ($commissionsInput as $row) {
            if (!isset($row['scheme_id']) || !isset($row['commission'])) {
                continue;
            }

            $submittedSchemeIds[] = $row['scheme_id'];

            CommissionRate::updateOrCreate(
                [
                    'owner_type' => 'SubAgent',
                    'owner_id' => $subAgentId,
                    'scheme_id' => $row['scheme_id'],
                ],
                [
                    'commission' => $row['commission'],
                ]
            );
        }

        // ✅ Clean up any scheme rates that were removed during edit
        CommissionRate::where('owner_type', 'SubAgent')
            ->where('owner_id', $subAgentId)
            ->whereNotIn('scheme_id', $submittedSchemeIds)
            ->delete();
    }

    /* ── INDEX ── */
    public function index(Request $request)
    {
        $ctx = $this->getAuthContext();
        $query = $request->boolean('trashed')
            ? SubAgent::withoutGlobalScope('not_promoted')->onlyTrashed()
            : SubAgent::withoutGlobalScope('not_promoted');
        $query->with(['agent.fieldMaster.management', 'commissionRates.scheme']);

        if ($request->filled('agent_id')) {
            $query->where('agent_id', $request->agent_id);
        }

        if ($request->filled('code') || $request->filled('sub_agent_code')) {
            $code = trim($request->input('code', $request->input('sub_agent_code')));
            $query->where('sub_agent_code', $code);
        }

        if ($request->filled('phone') || $request->filled('mobile')) {
            $phone = trim($request->input('phone', $request->input('mobile')));
            $cleanPhone = preg_replace('/[^0-9]/', '', $phone);
            $last10 = strlen($cleanPhone) >= 10 ? substr($cleanPhone, -10) : $cleanPhone;
            $query->where(function ($q) use ($phone, $cleanPhone, $last10) {
                $q->where('phone', $phone)
                  ->orWhere('phone', $cleanPhone)
                  ->orWhere('phone', $last10)
                  ->orWhereRaw("REPLACE(REPLACE(REPLACE(phone, ' ', ''), '-', ''), '+91', '') = ?", [$last10]);
            });
        }

        if ($request->filled('scheme_id')) {
            $schemeId = (int) $request->scheme_id;
            $query->whereHas('customers', function ($q) use ($schemeId) {
                $q->where('scheme_id', $schemeId);
            });
        }

        // ✅ Inject Ticket Counts dynamically
        $query->addSelect([
            'total_tickets' => Customer::selectRaw('COUNT(*)')
                ->whereColumn('sub_agent_id', 'sub_agents.id')
                ->when($request->filled('scheme_id'), fn($q) => $q->where('scheme_id', $request->scheme_id)),

            'paid_tickets' => Customer::selectRaw('COUNT(*)')
                ->whereColumn('sub_agent_id', 'sub_agents.id')
                ->when($request->filled('scheme_id'), fn($q) => $q->where('scheme_id', $request->scheme_id))
        ]);

        switch ($ctx['roleId']) {
            case 1:
            case 2:
                break;
            case 3:
                if (!$ctx['recordId'])
                    return SubAgentResource::collection(collect([]));
                $query->whereHas('agent.fieldMaster', fn($q) => $q->where('management_id', $ctx['recordId']));
                break;
            case 4:
                if (!$ctx['recordId'])
                    return SubAgentResource::collection(collect([]));
                $query->whereHas('agent', fn($q) => $q->where('field_master_id', $ctx['recordId']));
                break;
            case 5:
                if (!$ctx['recordId'])
                    return SubAgentResource::collection(collect([]));
                $query->where('agent_id', $ctx['recordId']);
                break;
            case 6:
                if (!$ctx['recordId'])
                    return SubAgentResource::collection(collect([]));
                $query->where('id', $ctx['recordId']);
                break;
            default:
                return SubAgentResource::collection(collect([]));
        }

        $subAgents = $query->latest()->get();

        // ✅ THE FIX: Dynamically overwrite the base commission for the frontend based on the selected scheme tab
        if ($request->filled('scheme_id')) {
            $schemeId = (int) $request->scheme_id;
            $subAgents->each(function ($subAgent) use ($schemeId) {
                // Find the specific scheme rate for this sub-agent
                $rate = $subAgent->commissionRates->firstWhere('scheme_id', $schemeId);
                if ($rate) {
                    // Override the base commission with the scheme-specific commission
                    $subAgent->commission = $rate->commission;
                }
            });
        }

        return SubAgentResource::collection($subAgents);
    }

    /* ── GET BY AGENT ── */
    public function getByAgent($agentId)
    {
        $subAgents = SubAgent::where('agent_id', $agentId)
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'sub_agent_code', 'phone', 'village', 'address', 'commission', 'is_active']);

        return response()->json(['success' => true, 'data' => $subAgents]);
    }

    /* ── STORE ── */
    public function store(Request $request)
    {
        $request->validate([
            'sub_agent_code' => 'required|string|max:50|unique:sub_agents,sub_agent_code',
            'agent_id' => 'required|exists:agents,id',
            'name' => 'required|string|max:255',
            'phone' => 'required|string|max:15|unique:sub_agents,phone',
            'village' => 'nullable|string|max:255',
            'address' => 'nullable|string|max:500',
            'photo' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
            'is_active' => 'boolean',
            'password' => 'nullable|string|min:6',
            'commissions' => 'nullable|string',
        ]);

        $commissionsInput = $this->decodeCommissionsInput($request);

        if (empty($commissionsInput)) {
            return response()->json([
                'message' => 'The given data was invalid.',
                'errors' => ['commissions' => ['At least one scheme commission is required.']],
            ], 422);
        }

        foreach ($commissionsInput as $row) {
            if (!isset($row['scheme_id']) || !\App\Models\Scheme::where('id', $row['scheme_id'])->exists()) {
                return response()->json([
                    'message' => 'The given data was invalid.',
                    'errors' => ['commissions' => ['Invalid scheme selected.']],
                ], 422);
            }
            if (!isset($row['commission']) || !is_numeric($row['commission']) || $row['commission'] < 0) {
                return response()->json([
                    'message' => 'The given data was invalid.',
                    'errors' => ['commissions' => ['Invalid commission amount.']],
                ], 422);
            }
        }

        return DB::transaction(function () use ($request, $commissionsInput) {
            $photoPath = null;
            if ($request->hasFile('photo')) {
                $photoPath = $request->file('photo')->store('sub-agents', 'public');
            }

            $fallbackCommission = (float) ($commissionsInput[0]['commission'] ?? 0);

            $subAgent = SubAgent::create([
                'sub_agent_code' => $request->sub_agent_code,
                'agent_id' => $request->agent_id,
                'name' => $request->name,
                'phone' => $request->phone,
                'village' => $request->village,
                'address' => $request->address,
                'commission' => $fallbackCommission,
                'photo' => $photoPath,
                'is_active' => $request->boolean('is_active', true),
                'user_id' => null,
            ]);

            $this->syncCommissionRates($subAgent->id, $commissionsInput);

            if ($request->filled('password')) {
                $loginEmail = $request->phone . '@agent.local';

                $admin = $this->findOrCreateAdminWithRole(
                    name: $request->name,
                    email: $loginEmail,
                    password: $request->password,
                    roleId: 6,
                    roleRecordId: $subAgent->id,
                    roleRecordType: 'SubAgent',
                    phone: $request->phone
                );

                $admin->update(['phone' => $request->phone]);

                SubAgent::$skipAdminSync = true;
                $subAgent->update(['user_id' => $admin->id]);
                SubAgent::$skipAdminSync = false;
            }

            return response()->json([
                'message' => 'Sub agent created successfully.',
                'data' => new SubAgentResource($subAgent->fresh()->load('agent.fieldMaster.management', 'commissionRates.scheme')),
            ], 201);
        });
    }

    /* ── SHOW ── */
    public function show(string $id)
    {
        $subAgent = SubAgent::withoutGlobalScope('not_promoted')->withTrashed()
            ->with(['agent.fieldMaster.management', 'commissionRates.scheme'])
            ->findOrFail($id);
        return response()->json(['data' => new SubAgentResource($subAgent)]);
    }

    /* ── UPDATE ── */
    public function update(Request $request, $id)
    {
        $subAgent = SubAgent::withoutGlobalScope('not_promoted')->findOrFail($id);

        if ($subAgent->is_promoted) {
            return response()->json(['message' => 'This record has been promoted/demoted and cannot be edited.'], 422);
        }

        $request->validate([
            'sub_agent_code' => [
                'required',
                'string',
                'max:50',
                Rule::unique('sub_agents', 'sub_agent_code')->ignore($subAgent->id),
            ],
            'agent_id' => 'required|exists:agents,id',
            'name' => 'required|string|max:255',
            'phone' => [
                'required',
                'string',
                'max:15',
                Rule::unique('sub_agents', 'phone')->ignore($subAgent->id),
            ],
            'village' => 'nullable|string|max:255',
            'address' => 'nullable|string|max:500',
            'photo' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
            'is_active' => 'boolean',
            'password' => 'nullable|string|min:6',
            'commissions' => 'nullable|string',
        ]);

        $commissionsInput = $this->decodeCommissionsInput($request);

        if (empty($commissionsInput)) {
            return response()->json([
                'message' => 'The given data was invalid.',
                'errors' => ['commissions' => ['At least one scheme commission is required.']],
            ], 422);
        }

        foreach ($commissionsInput as $row) {
            if (!isset($row['scheme_id']) || !\App\Models\Scheme::where('id', $row['scheme_id'])->exists()) {
                return response()->json([
                    'message' => 'The given data was invalid.',
                    'errors' => ['commissions' => ['Invalid scheme selected.']],
                ], 422);
            }
            if (!isset($row['commission']) || !is_numeric($row['commission']) || $row['commission'] < 0) {
                return response()->json([
                    'message' => 'The given data was invalid.',
                    'errors' => ['commissions' => ['Invalid commission amount.']],
                ], 422);
            }
        }

        if ($request->hasFile('photo')) {
            if ($subAgent->photo)
                Storage::disk('public')->delete($subAgent->photo);
            $subAgent->photo = $request->file('photo')->store('sub-agents', 'public');
        }

        $subAgent->sub_agent_code = $request->sub_agent_code;
        $subAgent->agent_id = $request->agent_id;
        $subAgent->name = $request->name;
        $subAgent->phone = $request->phone;
        $subAgent->village = $request->village;
        $subAgent->address = $request->address;
        $subAgent->commission = (float) ($commissionsInput[0]['commission'] ?? $subAgent->commission);
        $subAgent->is_active = $request->boolean('is_active', $subAgent->is_active);
        $subAgent->save();

        $this->syncCommissionRates($subAgent->id, $commissionsInput);

        if ($request->filled('password')) {
            $loginEmail = $request->phone . '@agent.local';
            $admin = $this->findOrCreateAdminWithRole(
                name: $request->name,
                email: $loginEmail,
                password: $request->password,
                roleId: 6,
                roleRecordId: $subAgent->id,
                roleRecordType: 'SubAgent',
                phone: $request->phone
            );
            $admin->update(['phone' => $request->phone]);

            SubAgent::$skipAdminSync = true;
            $subAgent->update(['user_id' => $admin->id]);
            SubAgent::$skipAdminSync = false;
        } elseif ($subAgent->user_id) {
            $admin = Admin::withTrashed()->find($subAgent->user_id);
            if ($admin) {
                if ($admin->trashed()) {
                    $admin->restore();
                }
                SubAgent::$skipAdminSync = true;
                $admin->name = $request->name;
                $admin->email = $request->phone . '@agent.local';
                $admin->phone = $request->phone;
                $admin->save();
                SubAgent::$skipAdminSync = false;
            }
        }

        $subAgent->load('agent.fieldMaster.management', 'commissionRates.scheme');

        return response()->json([
            'message' => 'Sub agent updated successfully.',
            'data' => new SubAgentResource($subAgent),
        ]);
    }

    /* ── SOFT DELETE ── */
    public function destroy($id)
    {
        $subAgent = SubAgent::withoutGlobalScope('not_promoted')->findOrFail($id);

        if ($subAgent->is_promoted) {
            return response()->json(['message' => 'This record has been promoted/demoted and cannot be deleted.'], 422);
        }

        DB::transaction(function () use ($subAgent) {
            SubAgent::$skipAdminSync = true;

            if ($subAgent->user_id) {
                $admin = Admin::find($subAgent->user_id);
                if ($admin) {
                    $isAlsoManagement = DB::table('admin_roles')
                        ->where('admin_id', $admin->id)
                        ->where('role_record_type', 'Management')
                        ->exists();

                    if ($isAlsoManagement) {
                        DB::table('admin_roles')
                            ->where('admin_id', $admin->id)
                            ->where('role_record_type', 'SubAgent')
                            ->delete();
                    } else {
                        $admin->tokens()->delete();
                        $admin->delete();
                    }
                }
            }

            $subAgent->delete();
            SubAgent::$skipAdminSync = false;
        });

        return response()->json(['message' => 'Sub agent deleted successfully.']);
    }

    /* ── RESTORE ── */
    public function restore(string $id)
    {
        $subAgent = SubAgent::withoutGlobalScope('not_promoted')->onlyTrashed()->findOrFail($id);

        DB::transaction(function () use ($subAgent) {
            SubAgent::$skipAdminSync = true;
            $subAgent->restore();
            if ($subAgent->user_id) {
                Admin::onlyTrashed()->find($subAgent->user_id)?->restore();
            }
            SubAgent::$skipAdminSync = false;
        });

        return response()->json([
            'message' => 'Sub agent restored successfully.',
            'data' => new SubAgentResource($subAgent->fresh()->load('agent.fieldMaster.management', 'commissionRates.scheme')),
        ]);
    }

    /* ── FORCE DELETE ── */
    public function forceDelete(string $id)
    {
        $subAgent = SubAgent::onlyTrashed()->findOrFail($id);

        DB::transaction(function () use ($subAgent) {
            SubAgent::$skipAdminSync = true;

            Customer::withTrashed()->where('sub_agent_id', $subAgent->id)->forceDelete();

            CommissionRate::where('owner_type', 'SubAgent')->where('owner_id', $subAgent->id)->delete();

            if ($subAgent->photo)
                Storage::disk('public')->delete($subAgent->photo);

            if ($subAgent->user_id) {
                $admin = Admin::withTrashed()->find($subAgent->user_id);
                if ($admin) {
                    $isAlsoManagement = DB::table('admin_roles')
                        ->where('admin_id', $admin->id)
                        ->where('role_record_type', 'Management')
                        ->exists();

                    if ($isAlsoManagement) {
                        DB::table('admin_roles')
                            ->where('admin_id', $admin->id)
                            ->where('role_record_type', 'SubAgent')
                            ->delete();
                    } else {
                        $admin->tokens()->delete();
                        $admin->adminRoles()->forceDelete();
                        $admin->forceDelete();
                    }
                }
            }

            $subAgent->forceDelete();
            SubAgent::$skipAdminSync = false;
        });

        return response()->json(['message' => 'Sub agent permanently deleted.']);
    }

    /* ── GET AGENTS (dropdown) ── */
    public function getAgents()
    {
        $ctx = $this->getAuthContext();

        $query = Agent::withoutGlobalScope('not_promoted')
            ->where('is_active', true)
            ->with('fieldMaster:id,name,fm_code')
            ->select('id', 'name', 'agent_code', 'field_master_id');

        switch ($ctx['roleId']) {
            case 3:
                if ($ctx['recordId']) {
                    $query->whereHas('fieldMaster', fn($q) => $q->where('management_id', $ctx['recordId']));
                }
                break;
            case 4:
                if ($ctx['recordId']) {
                    $query->where('field_master_id', $ctx['recordId']);
                }
                break;
            case 5:
                if ($ctx['recordId']) {
                    $query->where('id', $ctx['recordId']);
                }
                break;
        }

        $agents = $query->get()->sortBy('agent_code', SORT_NATURAL)->values();

        return response()->json(['data' => $agents]);
    }
}
// namespace App\Http\Controllers\Api;

// use App\Http\Controllers\Controller;
// use App\Models\Admin;
// use App\Models\Agent;
// use App\Models\Customer;
// use App\Models\SubAgent;
// use App\Models\CommissionRate;
// use App\Http\Resources\SubAgentResource;
// use App\Traits\FindOrCreateAdmin;
// use Illuminate\Http\Request;
// use Illuminate\Support\Facades\DB;
// use Illuminate\Support\Facades\Hash;
// use Illuminate\Support\Facades\Log;
// use Illuminate\Support\Facades\Storage;
// use Illuminate\Validation\Rule;

// class SubAgentController extends Controller
// {
//     use FindOrCreateAdmin;

//     /* ── Auth context helper ── */
//     private function getAuthContext(): array
//     {
//         /** @var Admin $admin */
//         $admin = auth()->user();

//         if (!$admin) {
//             return ['roleId' => null, 'recordId' => null, 'recordType' => null];
//         }

//         $roleId = isset($admin->role_id) ? (int) $admin->role_id : null;

//         if (in_array($roleId, [1, 2])) {
//             return ['roleId' => $roleId, 'recordId' => null, 'recordType' => null];
//         }

//         $roleTypeMap = [3 => 'Management', 4 => 'FieldMaster', 5 => 'Agent', 6 => 'SubAgent'];
//         $expectedType = $roleTypeMap[$roleId] ?? null;

//         $pivot = DB::table('admin_roles')
//             ->where('admin_id', $admin->id)
//             ->when($expectedType, fn($q) => $q->where('role_record_type', $expectedType))
//             ->orderBy('id')
//             ->first();

//         if (!$pivot) {
//             Log::warning("getAuthContext: No admin_roles row for admin_id={$admin->id} role_id={$roleId}");
//             return ['roleId' => $roleId ?? 1, 'recordId' => null, 'recordType' => null];
//         }

//         return [
//             'roleId' => (int) $pivot->role_id,
//             'recordId' => $pivot->role_record_id,
//             'recordType' => $pivot->role_record_type,
//         ];
//     }

//     /**
//      * ✅ NEW: decode the `commissions` field sent from the frontend.
//      */
//     private function decodeCommissionsInput(Request $request): array
//     {
//         if (!$request->filled('commissions')) {
//             return [];
//         }

//         $raw = $request->input('commissions');
//         $decoded = is_string($raw) ? json_decode($raw, true) : $raw;

//         return is_array($decoded) ? $decoded : [];
//     }

//     /**
//      * ✅ NEW: save/update commission rows for a sub agent.
//      */
//     private function syncCommissionRates(int $subAgentId, array $commissionsInput): void
//     {
//         $submittedSchemeIds = [];

//         foreach ($commissionsInput as $row) {
//             if (!isset($row['scheme_id']) || !isset($row['commission'])) {
//                 continue;
//             }

//             $submittedSchemeIds[] = $row['scheme_id'];

//             CommissionRate::updateOrCreate(
//                 [
//                     'owner_type' => 'SubAgent',
//                     'owner_id'   => $subAgentId,
//                     'scheme_id'  => $row['scheme_id'],
//                 ],
//                 [
//                     'commission' => $row['commission'],
//                 ]
//             );
//         }

//         // ✅ Clean up any scheme rates that were removed during edit
//         CommissionRate::where('owner_type', 'SubAgent')
//             ->where('owner_id', $subAgentId)
//             ->whereNotIn('scheme_id', $submittedSchemeIds)
//             ->delete();
//     }

//     /* ── INDEX ── */
//     public function index(Request $request)
//     {
//         $ctx = $this->getAuthContext();
//         $query = $request->boolean('trashed') ? SubAgent::onlyTrashed() : SubAgent::query();
//         $query->with(['agent.fieldMaster.management', 'commissionRates.scheme']);

//         if ($request->filled('agent_id')) {
//             $query->where('agent_id', $request->agent_id);
//         }

//         if ($request->filled('scheme_id')) {
//             $schemeId = (int) $request->scheme_id;
//             $query->whereHas('customers', function ($q) use ($schemeId) {
//                 $q->where('scheme_id', $schemeId);
//             });
//         }

//         // ✅ Inject Ticket Counts dynamically
//         $query->addSelect([
//             'total_tickets' => Customer::selectRaw('COUNT(*)')
//                 ->whereColumn('sub_agent_id', 'sub_agents.id')
//                 ->when($request->filled('scheme_id'), fn($q) => $q->where('scheme_id', $request->scheme_id)),

//             'paid_tickets' => Customer::selectRaw('COUNT(*)')
//                 ->whereColumn('sub_agent_id', 'sub_agents.id')
//                 ->when($request->filled('scheme_id'), fn($q) => $q->where('scheme_id', $request->scheme_id))
//         ]);

//         switch ($ctx['roleId']) {
//             case 1:
//             case 2:
//                 break;
//             case 3:
//                 if (!$ctx['recordId'])
//                     return SubAgentResource::collection(collect([]));
//                 $query->whereHas('agent.fieldMaster', fn($q) => $q->where('management_id', $ctx['recordId']));
//                 break;
//             case 4:
//                 if (!$ctx['recordId'])
//                     return SubAgentResource::collection(collect([]));
//                 $query->whereHas('agent', fn($q) => $q->where('field_master_id', $ctx['recordId']));
//                 break;
//             case 5:
//                 if (!$ctx['recordId'])
//                     return SubAgentResource::collection(collect([]));
//                 $query->where('agent_id', $ctx['recordId']);
//                 break;
//             case 6:
//                 if (!$ctx['recordId'])
//                     return SubAgentResource::collection(collect([]));
//                 $query->where('id', $ctx['recordId']);
//                 break;
//             default:
//                 return SubAgentResource::collection(collect([]));
//         }

//         $subAgents = $query->latest()->get();

//         // ✅ THE FIX: Dynamically overwrite the base commission for the frontend based on the selected scheme tab
//         if ($request->filled('scheme_id')) {
//             $schemeId = (int) $request->scheme_id;
//             $subAgents->each(function ($subAgent) use ($schemeId) {
//                 // Find the specific scheme rate for this sub-agent
//                 $rate = $subAgent->commissionRates->firstWhere('scheme_id', $schemeId);
//                 if ($rate) {
//                     // Override the base commission with the scheme-specific commission
//                     $subAgent->commission = $rate->commission;
//                 }
//             });
//         }

//         return SubAgentResource::collection($subAgents);
//     }

//     /* ── GET BY AGENT ── */
//     public function getByAgent($agentId)
//     {
//         $subAgents = SubAgent::where('agent_id', $agentId)
//             ->where('is_active', true)
//             ->orderBy('name')
//             ->get(['id', 'name', 'sub_agent_code', 'phone', 'village', 'address', 'commission', 'is_active']);

//         return response()->json(['success' => true, 'data' => $subAgents]);
//     }

//     /* ── STORE ── */
//     public function store(Request $request)
//     {
//         $request->validate([
//             'sub_agent_code' => 'required|string|max:50|unique:sub_agents,sub_agent_code',
//             'agent_id' => 'required|exists:agents,id',
//             'name' => 'required|string|max:255',
//             'phone' => 'required|string|max:15|unique:sub_agents,phone',
//             'village' => 'nullable|string|max:255',
//             'address' => 'nullable|string|max:500',
//             'photo' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
//             'is_active' => 'boolean',
//             'password' => 'nullable|string|min:6',
//             'commissions' => 'nullable|string', 
//         ]);

//         $commissionsInput = $this->decodeCommissionsInput($request);

//         if (empty($commissionsInput)) {
//             return response()->json([
//                 'message' => 'The given data was invalid.',
//                 'errors' => ['commissions' => ['At least one scheme commission is required.']],
//             ], 422);
//         }

//         foreach ($commissionsInput as $row) {
//             if (!isset($row['scheme_id']) || !\App\Models\Scheme::where('id', $row['scheme_id'])->exists()) {
//                 return response()->json([
//                     'message' => 'The given data was invalid.',
//                     'errors' => ['commissions' => ['Invalid scheme selected.']],
//                 ], 422);
//             }
//             if (!isset($row['commission']) || !is_numeric($row['commission']) || $row['commission'] < 0) {
//                 return response()->json([
//                     'message' => 'The given data was invalid.',
//                     'errors' => ['commissions' => ['Invalid commission amount.']],
//                 ], 422);
//             }
//         }

//         return DB::transaction(function () use ($request, $commissionsInput) {
//             $photoPath = null;
//             if ($request->hasFile('photo')) {
//                 $photoPath = $request->file('photo')->store('sub-agents', 'public');
//             }

//             $fallbackCommission = (float) ($commissionsInput[0]['commission'] ?? 0);

//             $subAgent = SubAgent::create([
//                 'sub_agent_code' => $request->sub_agent_code,
//                 'agent_id' => $request->agent_id,
//                 'name' => $request->name,
//                 'phone' => $request->phone,
//                 'village' => $request->village,
//                 'address' => $request->address,
//                 'commission' => $fallbackCommission,
//                 'photo' => $photoPath,
//                 'is_active' => $request->boolean('is_active', true),
//                 'user_id' => null,
//             ]);

//             $this->syncCommissionRates($subAgent->id, $commissionsInput);

//             if ($request->filled('password')) {
//                 $loginEmail = $request->phone . '@agent.local';

//                 $admin = $this->findOrCreateAdminWithRole(
//                     name: $request->name,
//                     email: $loginEmail,
//                     password: $request->password,
//                     roleId: 6,
//                     roleRecordId: $subAgent->id,
//                     roleRecordType: 'SubAgent'
//                 );

//                 $admin->update(['phone' => $request->phone]);

//                 SubAgent::$skipAdminSync = true;
//                 $subAgent->update(['user_id' => $admin->id]);
//                 SubAgent::$skipAdminSync = false;
//             }

//             return response()->json([
//                 'message' => 'Sub agent created successfully.',
//                 'data' => new SubAgentResource($subAgent->fresh()->load('agent.fieldMaster.management', 'commissionRates.scheme')),
//             ], 201);
//         });
//     }

//     /* ── SHOW ── */
//     public function show(string $id)
//     {
//         $subAgent = SubAgent::withoutGlobalScope('not_promoted')->withTrashed()
//             ->with(['agent.fieldMaster.management', 'commissionRates.scheme'])
//             ->findOrFail($id);
//         return response()->json(['data' => new SubAgentResource($subAgent)]);
//     }

//     /* ── UPDATE ── */
//     public function update(Request $request, SubAgent $subAgent)
//     {
//         $request->validate([
//             'sub_agent_code' => [
//                 'required',
//                 'string',
//                 'max:50',
//                 Rule::unique('sub_agents', 'sub_agent_code')->ignore($subAgent->id),
//             ],
//             'agent_id' => 'required|exists:agents,id',
//             'name' => 'required|string|max:255',
//             'phone' => [
//                 'required',
//                 'string',
//                 'max:15',
//                 Rule::unique('sub_agents', 'phone')->ignore($subAgent->id),
//             ],
//             'village' => 'nullable|string|max:255',
//             'address' => 'nullable|string|max:500',
//             'photo' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
//             'is_active' => 'boolean',
//             'password' => 'nullable|string|min:6',
//             'commissions' => 'nullable|string',
//         ]);

//         $commissionsInput = $this->decodeCommissionsInput($request);

//         if (empty($commissionsInput)) {
//             return response()->json([
//                 'message' => 'The given data was invalid.',
//                 'errors' => ['commissions' => ['At least one scheme commission is required.']],
//             ], 422);
//         }

//         foreach ($commissionsInput as $row) {
//             if (!isset($row['scheme_id']) || !\App\Models\Scheme::where('id', $row['scheme_id'])->exists()) {
//                 return response()->json([
//                     'message' => 'The given data was invalid.',
//                     'errors' => ['commissions' => ['Invalid scheme selected.']],
//                 ], 422);
//             }
//             if (!isset($row['commission']) || !is_numeric($row['commission']) || $row['commission'] < 0) {
//                 return response()->json([
//                     'message' => 'The given data was invalid.',
//                     'errors' => ['commissions' => ['Invalid commission amount.']],
//                 ], 422);
//             }
//         }

//         if ($request->hasFile('photo')) {
//             if ($subAgent->photo)
//                 Storage::disk('public')->delete($subAgent->photo);
//             $subAgent->photo = $request->file('photo')->store('sub-agents', 'public');
//         }

//         $subAgent->sub_agent_code = $request->sub_agent_code;
//         $subAgent->agent_id = $request->agent_id;
//         $subAgent->name = $request->name;
//         $subAgent->phone = $request->phone;
//         $subAgent->village = $request->village;
//         $subAgent->address = $request->address;
//         $subAgent->commission = (float) ($commissionsInput[0]['commission'] ?? $subAgent->commission);
//         $subAgent->is_active = $request->boolean('is_active', $subAgent->is_active);
//         $subAgent->save();

//         $this->syncCommissionRates($subAgent->id, $commissionsInput);

//         if ($request->filled('password')) {
//             if ($subAgent->user_id) {
//                 $admin = Admin::find($subAgent->user_id);
//                 if ($admin) {
//                     SubAgent::$skipAdminSync = true;
//                     $admin->name = $request->name;
//                     $admin->email = $request->phone . '@agent.local';
//                     $admin->phone = $request->phone;
//                     $admin->password = Hash::make($request->password);
//                     $admin->save();
//                     SubAgent::$skipAdminSync = false;
//                 }
//             } else {
//                 $loginEmail = $request->phone . '@agent.local';
//                 $admin = $this->findOrCreateAdminWithRole(
//                     name: $request->name,
//                     email: $loginEmail,
//                     password: $request->password,
//                     roleId: 6,
//                     roleRecordId: $subAgent->id,
//                     roleRecordType: 'SubAgent'
//                 );
//                 $admin->update(['phone' => $request->phone]);

//                 SubAgent::$skipAdminSync = true;
//                 $subAgent->update(['user_id' => $admin->id]);
//                 SubAgent::$skipAdminSync = false;
//             }
//         } elseif ($subAgent->user_id) {
//             $admin = Admin::find($subAgent->user_id);
//             if ($admin) {
//                 SubAgent::$skipAdminSync = true;
//                 $admin->name = $request->name;
//                 $admin->email = $request->phone . '@agent.local';
//                 $admin->phone = $request->phone;
//                 $admin->save();
//                 SubAgent::$skipAdminSync = false;
//             }
//         }

//         $subAgent->load('agent.fieldMaster.management', 'commissionRates.scheme');

//         return response()->json([
//             'message' => 'Sub agent updated successfully.',
//             'data' => new SubAgentResource($subAgent),
//         ]);
//     }

//     /* ── SOFT DELETE ── */
//     public function destroy(SubAgent $subAgent)
//     {
//         DB::transaction(function () use ($subAgent) {
//             SubAgent::$skipAdminSync = true;

//             if ($subAgent->user_id) {
//                 $admin = Admin::find($subAgent->user_id);
//                 if ($admin) {
//                     $isAlsoManagement = DB::table('admin_roles')
//                         ->where('admin_id', $admin->id)
//                         ->where('role_record_type', 'Management')
//                         ->exists();

//                     if ($isAlsoManagement) {
//                         DB::table('admin_roles')
//                             ->where('admin_id', $admin->id)
//                             ->where('role_record_type', 'SubAgent')
//                             ->delete();
//                     } else {
//                         $admin->tokens()->delete();
//                         $admin->delete();
//                     }
//                 }
//             }

//             $subAgent->delete();
//             SubAgent::$skipAdminSync = false;
//         });

//         return response()->json(['message' => 'Sub agent deleted successfully.']);
//     }

//     /* ── RESTORE ── */
//     public function restore(string $id)
//     {
//         $subAgent = SubAgent::withoutGlobalScope('not_promoted')->onlyTrashed()->findOrFail($id);

//         DB::transaction(function () use ($subAgent) {
//             SubAgent::$skipAdminSync = true;
//             $subAgent->restore();
//             if ($subAgent->user_id) {
//                 Admin::onlyTrashed()->find($subAgent->user_id)?->restore();
//             }
//             SubAgent::$skipAdminSync = false;
//         });

//         return response()->json([
//             'message' => 'Sub agent restored successfully.',
//             'data' => new SubAgentResource($subAgent->fresh()->load('agent.fieldMaster.management', 'commissionRates.scheme')),
//         ]);
//     }

//     /* ── FORCE DELETE ── */
//     public function forceDelete(string $id)
//     {
//         $subAgent = SubAgent::onlyTrashed()->findOrFail($id);

//         DB::transaction(function () use ($subAgent) {
//             SubAgent::$skipAdminSync = true;

//             Customer::withTrashed()->where('sub_agent_id', $subAgent->id)->forceDelete();

//             CommissionRate::where('owner_type', 'SubAgent')->where('owner_id', $subAgent->id)->delete();

//             if ($subAgent->photo)
//                 Storage::disk('public')->delete($subAgent->photo);

//             if ($subAgent->user_id) {
//                 $admin = Admin::withTrashed()->find($subAgent->user_id);
//                 if ($admin) {
//                     $isAlsoManagement = DB::table('admin_roles')
//                         ->where('admin_id', $admin->id)
//                         ->where('role_record_type', 'Management')
//                         ->exists();

//                     if ($isAlsoManagement) {
//                         DB::table('admin_roles')
//                             ->where('admin_id', $admin->id)
//                             ->where('role_record_type', 'SubAgent')
//                             ->delete();
//                     } else {
//                         $admin->tokens()->delete();
//                         $admin->adminRoles()->forceDelete();
//                         $admin->forceDelete();
//                     }
//                 }
//             }

//             $subAgent->forceDelete();
//             SubAgent::$skipAdminSync = false;
//         });

//         return response()->json(['message' => 'Sub agent permanently deleted.']);
//     }

//     /* ── GET AGENTS (dropdown) ── */
//     public function getAgents()
//     {
//         $ctx = $this->getAuthContext();

//         $query = Agent::withoutGlobalScope('not_promoted')
//             ->where('is_active', true)
//             ->with('fieldMaster:id,name,fm_code')
//             ->select('id', 'name', 'agent_code', 'field_master_id');

//         switch ($ctx['roleId']) {
//             case 3:
//                 if ($ctx['recordId']) {
//                     $query->whereHas('fieldMaster', fn($q) => $q->where('management_id', $ctx['recordId']));
//                 }
//                 break;
//             case 4:
//                 if ($ctx['recordId']) {
//                     $query->where('field_master_id', $ctx['recordId']);
//                 }
//                 break;
//             case 5:
//                 if ($ctx['recordId']) {
//                     $query->where('id', $ctx['recordId']);
//                 }
//                 break;
//         }

//         return response()->json(['data' => $query->latest()->get()]);
//     }
// }