<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Admin;
use App\Models\Agent;
use App\Models\Customer;
use App\Models\FieldMaster;
use App\Models\SubAgent;
use App\Models\CommissionRate;
use App\Http\Resources\AgentResource;
use App\Http\Resources\FieldMasterResource;
use App\Traits\FindOrCreateAdmin;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class AgentController extends Controller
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

        $roleId = isset($admin->role_id) ? (int) $admin->role_id : null;

        if (in_array($roleId, [1, 2])) {
            return ['roleId' => $roleId, 'recordId' => null, 'recordType' => null];
        }

        $roleTypeMap = [3 => 'Management', 4 => 'FieldMaster', 5 => 'Agent', 6 => 'SubAgent'];
        $expectedType = $roleTypeMap[$roleId] ?? null;

        $pivot = DB::table('admin_roles')
            ->where('admin_id', $admin->id)
            ->when($expectedType, fn($q) => $q->where('role_record_type', $expectedType))
            ->orderBy('id')
            ->first();

        if (!$pivot) {
            Log::warning("getAuthContext: No admin_roles row for admin_id={$admin->id} role_id={$roleId}");
            return ['roleId' => $roleId ?? 1, 'recordId' => null, 'recordType' => null];
        }

        return [
            'roleId' => (int) $pivot->role_id,
            'recordId' => $pivot->role_record_id,
            'recordType' => $pivot->role_record_type,
        ];
    }

    /* ── Next agent code ── */
    private function nextAgentCode(): string
    {
        $last = Agent::withoutGlobalScope('not_promoted')
            ->withTrashed()
            ->whereRaw("agent_code REGEXP '^AGT[0-9]+$'")
            ->orderByRaw('CAST(SUBSTRING(agent_code, 4) AS UNSIGNED) DESC')
            ->value('agent_code');

        $num = $last ? (int) substr($last, 3) : 0;

        do {
            $num++;
            $candidate = 'AGT' . str_pad($num, 3, '0', STR_PAD_LEFT);
        } while (Agent::withoutGlobalScope('not_promoted')->withTrashed()->where('agent_code', $candidate)->exists());

        return $candidate;
    }

    /* ── INDEX ── */
    public function index(Request $request)
    {
        $ctx = $this->getAuthContext();
        $query = $request->boolean('trashed') ? Agent::onlyTrashed() : Agent::query();
        $query->with(['fieldMaster' => fn($q) => $q->withoutGlobalScope('not_promoted')]);

        if ($request->filled('field_master_id')) {
            $query->where('field_master_id', $request->field_master_id);
        }

        switch ($ctx['roleId']) {
            case 1:
            case 2:
                break;
            case 3:
                if (!$ctx['recordId'])
                    return AgentResource::collection(collect([]));
                $query->whereHas('fieldMaster', fn($q) => $q->where('management_id', $ctx['recordId']));
                break;
            case 4:
                if (!$ctx['recordId'])
                    return AgentResource::collection(collect([]));
                $query->where('field_master_id', $ctx['recordId']);
                break;
            case 5:
                if (!$ctx['recordId'])
                    return AgentResource::collection(collect([]));
                $query->where('id', $ctx['recordId']);
                break;
            default:
                return AgentResource::collection(collect([]));
        }

        return AgentResource::collection($query->latest()->get());
    }

    /* ── GET BY FIELD MASTER ── */
    public function getByFieldMaster($fieldMasterId)
    {
        $agents = Agent::withoutGlobalScope('not_promoted')
            ->where('field_master_id', $fieldMasterId)
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'phone', 'village', 'address', 'commission', 'is_active']);

        return response()->json(['success' => true, 'data' => $agents]);
    }

    /* ── STORE ── */
    public function store(Request $request)
    {
        $request->validate([
            'agent_code' => 'nullable|string|max:50|unique:agents,agent_code',
            'field_master_id' => 'required|exists:field_masters,id',
            'name' => 'required|string|max:255',
            'phone' => 'required|string|max:15|unique:agents,phone',
            'village' => 'nullable|string|max:255',
            'address' => 'nullable|string|max:500',
            'commission' => 'nullable|numeric|min:0',
            'photo' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
            'is_active' => 'boolean',
            'email' => 'nullable|email',
            'password' => 'nullable|min:6',
        ]);

        $existingAdmin = Admin::where('email', $request->email)->first();
        if (!$existingAdmin && empty($request->password)) {
            return response()->json([
                'message' => 'Validation failed.',
                'errors' => ['password' => ['Password is required for new account.']],
            ], 422);
        }

        return DB::transaction(function () use ($request) {
            $photoPath = null;
            if ($request->hasFile('photo')) {
                $photoPath = $request->file('photo')->store('agents', 'public');
            }

            $agentCode = $request->filled('agent_code')
                ? trim($request->agent_code)
                : $this->nextAgentCode();

            $agent = Agent::create([
                'agent_code' => $agentCode,
                'field_master_id' => $request->field_master_id,
                'name' => $request->name,
                'phone' => $request->phone,
                'village' => $request->village,
                'address' => $request->address,
                'commission' => $request->commission ?? 0,
                'photo' => $photoPath,
                'is_active' => $request->boolean('is_active', true),
            ]);

            $admin = $this->findOrCreateAdminWithRole(
                name: $request->name,
                email: $request->email,
                password: $request->password,
                roleId: 5,
                roleRecordId: $agent->id,
                roleRecordType: 'Agent',
                phone: $request->phone
            );

            Agent::$skipAdminSync = true;
            $agent->update(['user_id' => $admin->id]);
            Agent::$skipAdminSync = false;

            // Save commission rates
            if ($request->filled('commissions')) {
                $commissionsInput = is_string($request->commissions) ? json_decode($request->commissions, true) : $request->commissions;
                $commissionsInput = is_array($commissionsInput) ? $commissionsInput : [];
                foreach ($commissionsInput as $row) {
                    if (!empty($row['scheme_id'])) {
                        CommissionRate::updateOrCreate(
                            ['owner_type' => 'Agent', 'owner_id' => $agent->id, 'scheme_id' => $row['scheme_id']],
                            ['commission' => $row['commission'] ?? 0]
                        );
                    }
                }
                if (!empty($commissionsInput[0]['scheme_id'])) {
                    $agent->update(['scheme_id' => $commissionsInput[0]['scheme_id']]);
                }
            }

            return response()->json([
                'message' => 'Agent created successfully.',
                'data' => new AgentResource($agent->fresh()->load(['fieldMaster', 'commissionRates'])),
            ], 201);
        });
    }

    /* ── SHOW ── */
    public function show(string $id)
    {
        $agent = Agent::withoutGlobalScope('not_promoted')->withTrashed()
            ->with(['fieldMaster' => fn($q) => $q->withoutGlobalScope('not_promoted'), 'commissionRates'])
            ->findOrFail($id);

        return response()->json(['data' => new AgentResource($agent)]);
    }

    /* ── UPDATE ── */
    public function update(Request $request, Agent $agent)
    {
        $request->validate([
            'agent_code' => [
                'required',
                'string',
                'max:50',
                Rule::unique('agents', 'agent_code')->ignore($agent->id),
            ],
            'field_master_id' => 'required|exists:field_masters,id',
            'name' => 'required|string|max:255',
            'phone' => [
                'required',
                'string',
                'max:15',
                Rule::unique('agents', 'phone')->ignore($agent->id),
            ],
            'village' => 'nullable|string|max:255',
            'address' => 'nullable|string|max:500',
            'commission' => 'nullable|numeric|min:0',
            'photo' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
            'is_active' => 'boolean',
            'email' => [
                'nullable',
                'email',
                Rule::unique('admin', 'email')->ignore($agent->admin?->id),
            ],
            'password' => 'nullable|min:6',
        ]);

        if ($request->hasFile('photo')) {
            if ($agent->photo)
                Storage::disk('public')->delete($agent->photo);
            $agent->photo = $request->file('photo')->store('agents', 'public');
        }

        $agent->agent_code = $request->agent_code;
        $agent->field_master_id = $request->field_master_id;
        $agent->name = $request->name;
        $agent->phone = $request->phone;
        $agent->village = $request->village;
        $agent->address = $request->address;
        $agent->commission = $request->commission ?? $agent->commission;
        $agent->is_active = $request->boolean('is_active', $agent->is_active);
        $agent->save();

        // Save commission rates
        if ($request->filled('commissions')) {
            $commissionsInput = is_string($request->commissions) ? json_decode($request->commissions, true) : $request->commissions;
            $commissionsInput = is_array($commissionsInput) ? $commissionsInput : [];
            CommissionRate::where('owner_type', 'Agent')->where('owner_id', $agent->id)->delete();
            foreach ($commissionsInput as $row) {
                if (!empty($row['scheme_id'])) {
                    CommissionRate::create([
                        'owner_type' => 'Agent',
                        'owner_id' => $agent->id,
                        'scheme_id' => $row['scheme_id'],
                        'commission' => $row['commission'] ?? 0,
                    ]);
                }
            }
            if (!empty($commissionsInput[0]['scheme_id'])) {
                $agent->update(['scheme_id' => $commissionsInput[0]['scheme_id']]);
            }
        }

        if ($agent->admin) {
            Agent::$skipAdminSync = true;
            $admin = $agent->admin;
            $admin->name = $request->name;
            $admin->email = $request->email;
            if ($request->filled('password')) {
                $admin->password = Hash::make($request->password);
            }
            $admin->save();
            Agent::$skipAdminSync = false;
        }

        $agent->load(['fieldMaster', 'commissionRates']);

        return response()->json([
            'message' => 'Agent updated successfully.',
            'data' => new AgentResource($agent),
        ]);
    }

    /* ── SOFT DELETE ── */
    public function destroy(Agent $agent)
    {
        DB::transaction(function () use ($agent) {
            Agent::$skipAdminSync = true;

            if ($agent->user_id) {
                $admin = Admin::find($agent->user_id);
                if ($admin) {
                    $admin->tokens()->delete();
                    $admin->delete();
                }
            }

            $agent->delete();
            Agent::$skipAdminSync = false;
        });

        return response()->json(['message' => 'Agent deleted successfully.']);
    }

    /* ── RESTORE ── */
    public function restore(string $id)
    {
        $agent = Agent::withoutGlobalScope('not_promoted')->onlyTrashed()->findOrFail($id);

        DB::transaction(function () use ($agent) {
            Agent::$skipAdminSync = true;

            $agent->restore();

            if ($agent->user_id) {
                $admin = Admin::onlyTrashed()->find($agent->user_id);
                $admin?->restore();
            }

            Agent::$skipAdminSync = false;
        });

        return response()->json([
            'message' => 'Agent restored successfully.',
            'data' => new AgentResource($agent->fresh()->load('fieldMaster')),
        ]);
    }

    /* ── FORCE DELETE ── */
    public function forceDelete(string $id)
    {
        $agent = Agent::onlyTrashed()->findOrFail($id);

        DB::transaction(function () use ($agent) {
            Agent::$skipAdminSync = true;
            SubAgent::$skipAdminSync = true;

            foreach (SubAgent::withTrashed()->where('agent_id', $agent->id)->get() as $subAgent) {
                Customer::withTrashed()->where('sub_agent_id', $subAgent->id)->forceDelete();
                $subAgent->forceDelete();
            }

            if ($agent->photo) {
                Storage::disk('public')->delete($agent->photo);
            }

            if ($agent->user_id) {
                $admin = Admin::withTrashed()->find($agent->user_id);
                if ($admin) {
                    $admin->tokens()->delete();
                    $admin->adminRoles()->forceDelete();
                    $admin->forceDelete();
                }
            }

            $agent->forceDelete();

            Agent::$skipAdminSync = false;
            SubAgent::$skipAdminSync = false;
        });

        return response()->json(['message' => 'Agent permanently deleted.']);
    }

    /* ── GET FIELD MASTERS (dropdown) ── */
    public function getFieldMasters()
    {
        $ctx = $this->getAuthContext();

        $query = FieldMaster::withoutGlobalScope('not_promoted')
            ->where('is_active', true)
            ->select('id', 'name', 'fm_code');

        if ($ctx['roleId'] === 3 && $ctx['recordId']) {
            $query->where('management_id', $ctx['recordId']);
        } elseif ($ctx['roleId'] === 4 && $ctx['recordId']) {
            $query->where('id', $ctx['recordId']);
        }

        $fieldMasters = $query->get()->sortBy('fm_code', SORT_NATURAL)->values();

        return response()->json(['data' => $fieldMasters]);
    }

    /* ============================================================
       🚀  NEW PROMOTION METHOD (Agent → Field Master)
       Call this API endpoint to promote an Agent
       ============================================================ */
    public function promoteToFieldMaster(Request $request, $agentId)
    {
        $ctx = $this->getAuthContext();
        if (!in_array($ctx['roleId'], [1, 2, 3])) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $agent = Agent::withoutGlobalScope('not_promoted')->findOrFail($agentId);

        $request->validate([
            'management_id' => 'nullable|exists:managements,id',
            'commission' => 'nullable|numeric|min:0',
            'fm_code' => 'required|string|max:50|unique:field_masters,fm_code',
        ]);

        return DB::transaction(function () use ($request, $agent, $ctx) {
            // 1. Create new Field Master
            $fm = FieldMaster::create([
                'fm_code' => $request->fm_code,
                'management_id' => $request->management_id ?? null,
                'name' => $agent->name,
                'phone' => $agent->phone,
                'village' => $agent->village,
                'address' => $agent->address,
                'commission' => $request->commission ?? 0,
                'photo' => $agent->photo,
                'is_active' => true,
                'is_promoted' => false,

                // 👇 CRITICAL FIX: These two lines must be here!
                'promoted_from_type' => 'Agent',
                'promoted_from_id' => $agent->id,
            ]);

            // ... (rest of your existing logic: Update Admin, Delete Agent, etc) ...

            // 2. Associate the existing Admin account with the new FM
            if ($agent->user_id) {
                $admin = Admin::find($agent->user_id);
                if ($admin) {
                    // Update role pivot for Admin
                    DB::table('admin_roles')
                        ->where('admin_id', $admin->id)
                        ->where('role_record_type', 'Agent')
                        ->update([
                            'role_id' => 4,
                            'role_record_type' => 'FieldMaster',
                            'role_record_id' => $fm->id,
                        ]);

                    FieldMaster::$skipAdminSync = true;
                    $fm->update(['user_id' => $admin->id]);
                    FieldMaster::$skipAdminSync = false;
                }
            }

            // 3. Delete the Agent record
            $agent->delete();

            return response()->json([
                'message' => 'Agent promoted to Field Master successfully.',
                'data' => new FieldMasterResource($fm->fresh()),
            ], 201);
        });
    }
}
