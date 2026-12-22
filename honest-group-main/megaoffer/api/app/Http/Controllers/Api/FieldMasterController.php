<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Admin;
use App\Models\Agent;
use App\Models\Customer;
use App\Models\FieldMaster;
use App\Models\Management;
use App\Models\SubAgent;
use App\Http\Resources\FieldMasterResource;
use App\Traits\FindOrCreateAdmin;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class FieldMasterController extends Controller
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

        // Always re-read role_id from DB to avoid stale cached value
        $roleId = (int) DB::table('admin')->where('id', $admin->id)->value('role_id');
        if (!$roleId) {
            $roleId = isset($admin->role_id) ? (int) $admin->role_id : 1;
        }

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
            // Fallback: try any role record for this admin
            $pivot = DB::table('admin_roles')
                ->where('admin_id', $admin->id)
                ->orderBy('id')
                ->first();

            if (!$pivot) {
                Log::warning("getAuthContext: No admin_roles row for admin_id={$admin->id} role_id={$roleId}");
                return ['roleId' => $roleId, 'recordId' => null, 'recordType' => null];
            }
        }

        return [
            'roleId' => (int) $pivot->role_id,
            'recordId' => (int) $pivot->role_record_id,
            'recordType' => $pivot->role_record_type,
        ];
    }

    /* ── Next FM code helper ── */
    private function nextFmCode(): string
    {
        $last = FieldMaster::withoutGlobalScope('not_promoted')
            ->withTrashed()
            ->whereRaw("fm_code REGEXP '^FM[0-9]+$'")
            ->orderByRaw('CAST(SUBSTRING(fm_code, 3) AS UNSIGNED) DESC')
            ->value('fm_code');

        $num = $last ? (int) substr($last, 2) : 0;
        return 'FM' . str_pad($num + 1, 3, '0', STR_PAD_LEFT);
    }

    /* ── Get management_id for currently authed Management user ── */
    private function getManagementIdForAuth(): ?int
    {
        $ctx = $this->getAuthContext();
        if ($ctx['roleId'] !== 3 || !$ctx['recordId'])
            return null;

        // recordId is the Management record's primary key
        $management = Management::find($ctx['recordId']);
        return $management?->id;
    }

    /* ══════════════════════════════════════════════════════════
     |  INDEX
     ══════════════════════════════════════════════════════════ */
    public function index(Request $request)
    {
        $ctx = $this->getAuthContext();

        $query = FieldMaster::withoutGlobalScope('not_promoted')
            ->select('field_masters.*')
            ->addSelect([
                'total_tickets' => \App\Models\Customer::selectRaw('count(*)')
                    ->join('sub_agents', 'sub_agents.id', '=', 'customers.sub_agent_id')
                    ->join('agents', 'agents.id', '=', 'sub_agents.agent_id')
                    ->whereColumn('agents.field_master_id', 'field_masters.id')
                    ->whereNull('sub_agents.deleted_at')
                    ->whereNull('agents.deleted_at')
                    ->where('agents.is_promoted', 0)
                    ->where('sub_agents.is_promoted', 0)
                    ->when($request->filled('scheme_id'), fn($q) => $q->where('customers.scheme_id', $request->scheme_id)),
                
                'paid_tickets' => \App\Models\Customer::selectRaw('count(*)')
                    ->join('sub_agents', 'sub_agents.id', '=', 'customers.sub_agent_id')
                    ->join('agents', 'agents.id', '=', 'sub_agents.agent_id')
                    ->whereColumn('agents.field_master_id', 'field_masters.id')
                    ->whereNull('sub_agents.deleted_at')
                    ->whereNull('agents.deleted_at')
                    ->where('agents.is_promoted', 0)
                    ->where('sub_agents.is_promoted', 0)
                    ->when($request->filled('scheme_id'), fn($q) => $q->where('customers.scheme_id', $request->scheme_id))
            ]);

        if ($request->boolean('trashed')) {
            $query->onlyTrashed();
        }
        
        if ($request->filled('scheme_id')) {
            $query->whereHas('agents.subAgents.customers', function($q) use ($request) {
                $q->where('scheme_id', $request->scheme_id);
            });
        }

        switch ($ctx['roleId']) {
            case 1:
            case 2:
                // Super Admin / Staff — see everything
                break;

            case 3:
                // Management — see only FMs under their management_id
                if (!$ctx['recordId']) {
                    return FieldMasterResource::collection(collect([]));
                }
                $query->where('management_id', $ctx['recordId']);
                break;

            case 4:
                // Field Master — see only themselves
                if (!$ctx['recordId']) {
                    return FieldMasterResource::collection(collect([]));
                }
                $query->where('id', $ctx['recordId']);
                break;

            default:
                return FieldMasterResource::collection(collect([]));
        }

        return FieldMasterResource::collection($query->latest()->get());
    }

    /* ══════════════════════════════════════════════════════════
     |  STORE
     ══════════════════════════════════════════════════════════ */
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'phone' => 'required|string|max:15|unique:field_masters,phone',
            'village' => 'nullable|string|max:255',
            'address' => 'nullable|string|max:500',
            'commission' => 'nullable|numeric|min:0',
            'photo' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
            'is_active' => 'boolean',
            // 'email' => 'required|email',
            // 'password' => 'nullable|min:6',
            'management_id' => 'nullable|exists:managements,id',
            'fm_code' => 'required|string|max:50|unique:field_masters,fm_code',
        ]);

        $existingAdmin = Admin::where('email', $request->email)->first();
        if (!$existingAdmin && empty($request->password)) {
            return response()->json([
                'message' => 'Validation failed.',
                'errors' => ['password' => ['Password is required for new account.']],
            ], 422);
        }

        return DB::transaction(function () use ($request) {
            $ctx = $this->getAuthContext();

            // Management user: force management_id to their own record
            $managementId = $request->management_id;
            if ($ctx['roleId'] === 3 && $ctx['recordId']) {
                $managementId = $ctx['recordId'];
            }

            $photoPath = null;
            if ($request->hasFile('photo')) {
                $photoPath = $request->file('photo')->store('field-masters', 'public');
            }

            $fm = FieldMaster::create([
                'fm_code' => $request->fm_code,
                'management_id' => $managementId,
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
                roleId: 4,
                roleRecordId: $fm->id,
                roleRecordType: 'FieldMaster',
                phone: $request->phone
            );
            $admin->update(['phone' => $request->phone]);

            FieldMaster::$skipAdminSync = true;
            $fm->update(['user_id' => $admin->id]);
            FieldMaster::$skipAdminSync = false;

            return response()->json([
                'message' => 'Field master created successfully.',
                'data' => new FieldMasterResource($fm->fresh()),
            ], 201);
        });
    }

    /* ══════════════════════════════════════════════════════════
     |  SHOW
     ══════════════════════════════════════════════════════════ */
    public function show(string $id)
    {
        $fieldMaster = FieldMaster::withoutGlobalScope('not_promoted')->withTrashed()->findOrFail($id);
        return response()->json(['data' => new FieldMasterResource($fieldMaster)]);
    }

    /* ══════════════════════════════════════════════════════════
     |  UPDATE
     ══════════════════════════════════════════════════════════ */
    public function update(Request $request, FieldMaster $fieldMaster)
    {
        // Management: can only update FMs under their own management_id
        $ctx = $this->getAuthContext();
        if ($ctx['roleId'] === 3 && $ctx['recordId']) {
            if ((int) $fieldMaster->management_id !== (int) $ctx['recordId']) {
                return response()->json(['message' => 'Unauthorized — this Field Master does not belong to your Management.'], 403);
            }
        }

        $request->validate([
            'fm_code' => [
                'required',
                'string',
                'max:50',
                Rule::unique('field_masters', 'fm_code')->ignore($fieldMaster->id),
            ],
            'name' => 'required|string|max:255',
            'phone' => [
                'required',
                'string',
                'max:15',
                Rule::unique('field_masters', 'phone')->ignore($fieldMaster->id),
            ],
            'village' => 'nullable|string|max:255',
            'address' => 'nullable|string|max:500',
            'commission' => 'nullable|numeric|min:0',
            'photo' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
            'is_active' => 'boolean',
            'management_id' => 'nullable|exists:managements,id',
            'email' => [
                'nullable',
                'email',
                Rule::unique('admin', 'email')->ignore($fieldMaster->admin?->id),
            ],
            'password' => 'nullable|min:6',
        ]);

        if ($request->hasFile('photo')) {
            if ($fieldMaster->photo)
                Storage::disk('public')->delete($fieldMaster->photo);
            $fieldMaster->photo = $request->file('photo')->store('field-masters', 'public');
        }

        $fieldMaster->fm_code = $request->fm_code;
        $fieldMaster->name = $request->name;
        $fieldMaster->phone = $request->phone;
        $fieldMaster->village = $request->village;
        $fieldMaster->address = $request->address;
        $fieldMaster->commission = $request->commission ?? $fieldMaster->commission;
        $fieldMaster->is_active = $request->boolean('is_active', $fieldMaster->is_active);

        // Management cannot change management_id to someone else's; lock it
        if ($ctx['roleId'] === 3) {
            $fieldMaster->management_id = $ctx['recordId'];
        } else {
            $fieldMaster->management_id = $request->management_id ?? $fieldMaster->management_id;
        }

        $fieldMaster->save();

        // Sync with Admin — account hai to update karo, nahi hai to banao
        if ($fieldMaster->admin) {
            FieldMaster::$skipAdminSync = true;
            $admin = $fieldMaster->admin;
            $admin->name = $request->name;
            if ($request->filled('email')) {
                $admin->email = $request->email;
            }
            $admin->phone = $request->phone;
            if ($request->filled('password')) {
                $admin->password = Hash::make($request->password);
            }
            $admin->save();
            FieldMaster::$skipAdminSync = false;
        } elseif ($request->filled('password')) {
            // Login account missing tha — password dalte hi account ban jayega
            $admin = $this->findOrCreateAdminWithRole(
                name: $request->name,
                email: $request->email,
                password: $request->password,
                roleId: 4,
                roleRecordId: $fieldMaster->id,
                roleRecordType: 'FieldMaster',
                phone: $request->phone
            );
            $admin->update(['phone' => $request->phone]);

            FieldMaster::$skipAdminSync = true;
            $fieldMaster->update(['user_id' => $admin->id]);
            FieldMaster::$skipAdminSync = false;
        }

        return response()->json([
            'message' => 'Field master updated successfully.',
            'data' => new FieldMasterResource($fieldMaster->fresh()),
            'login_email' => $fieldMaster->fresh()->admin?->email,
        ]);
    }

    /* ══════════════════════════════════════════════════════════
     |  SOFT DELETE
     ══════════════════════════════════════════════════════════ */
    public function destroy(FieldMaster $fieldMaster)
    {
        // Management: only delete their own FMs
        $ctx = $this->getAuthContext();
        if ($ctx['roleId'] === 3 && $ctx['recordId']) {
            if ((int) $fieldMaster->management_id !== (int) $ctx['recordId']) {
                return response()->json(['message' => 'Unauthorized.'], 403);
            }
        }

        DB::transaction(function () use ($fieldMaster) {
            FieldMaster::$skipAdminSync = true;

            if ($fieldMaster->user_id) {
                $admin = Admin::find($fieldMaster->user_id);
                if ($admin) {
                    $admin->tokens()->delete();
                    $admin->delete();
                }
            }

            $fieldMaster->delete();
            FieldMaster::$skipAdminSync = false;
        });

        return response()->json(['message' => 'Field master deleted successfully.']);
    }

    /* ══════════════════════════════════════════════════════════
     |  RESTORE
     ══════════════════════════════════════════════════════════ */
    public function restore(string $id)
    {
        $fieldMaster = FieldMaster::withoutGlobalScope('not_promoted')->onlyTrashed()->findOrFail($id);

        // Management: only restore their own FMs
        $ctx = $this->getAuthContext();
        if ($ctx['roleId'] === 3 && $ctx['recordId']) {
            if ((int) $fieldMaster->management_id !== (int) $ctx['recordId']) {
                return response()->json(['message' => 'Unauthorized.'], 403);
            }
        }

        DB::transaction(function () use ($fieldMaster) {
            FieldMaster::$skipAdminSync = true;
            $fieldMaster->restore();
            if ($fieldMaster->user_id) {
                Admin::onlyTrashed()->find($fieldMaster->user_id)?->restore();
            }
            FieldMaster::$skipAdminSync = false;
        });

        return response()->json([
            'message' => 'Field master restored successfully.',
            'data' => new FieldMasterResource($fieldMaster->fresh()),
        ]);
    }

    /* ══════════════════════════════════════════════════════════
     |  FORCE DELETE
     ══════════════════════════════════════════════════════════ */
    public function forceDelete(string $id)
    {
        $fieldMaster = FieldMaster::withoutGlobalScope('not_promoted')->onlyTrashed()->findOrFail($id);

        // Management: only force-delete their own FMs
        $ctx = $this->getAuthContext();
        if ($ctx['roleId'] === 3 && $ctx['recordId']) {
            if ((int) $fieldMaster->management_id !== (int) $ctx['recordId']) {
                return response()->json(['message' => 'Unauthorized.'], 403);
            }
        }

        DB::transaction(function () use ($fieldMaster) {
            FieldMaster::$skipAdminSync = true;
            Agent::$skipAdminSync = true;
            SubAgent::$skipAdminSync = true;

            foreach (Agent::withTrashed()->where('field_master_id', $fieldMaster->id)->get() as $agent) {
                foreach (SubAgent::withTrashed()->where('agent_id', $agent->id)->get() as $subAgent) {
                    Customer::withTrashed()->where('sub_agent_id', $subAgent->id)->forceDelete();
                    $subAgent->forceDelete();
                }
                $agent->forceDelete();
            }

            if ($fieldMaster->photo) {
                Storage::disk('public')->delete($fieldMaster->photo);
            }

            if ($fieldMaster->user_id) {
                $admin = Admin::withTrashed()->find($fieldMaster->user_id);
                if ($admin) {
                    $admin->tokens()->delete();
                    $admin->adminRoles()->forceDelete();
                    $admin->forceDelete();
                }
            }

            $fieldMaster->forceDelete();

            FieldMaster::$skipAdminSync = false;
            Agent::$skipAdminSync = false;
            SubAgent::$skipAdminSync = false;
        });

        return response()->json(['message' => 'Field master permanently deleted.']);
    }
}