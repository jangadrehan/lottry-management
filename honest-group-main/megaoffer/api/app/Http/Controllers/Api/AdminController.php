<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Admin;
use App\Models\AdminRole;
use App\Models\Customer;
use App\Models\Management;
use App\Models\FieldMaster;
use App\Models\Agent;
use App\Models\SubAgent;
use App\Traits\FindOrCreateAdmin;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class AdminController extends Controller
{
    use FindOrCreateAdmin;

    /* ── Phone → fake login email ── */
    private function buildLoginEmail(int $roleId, Request $request): string
    {
        return match (true) {
            in_array($roleId, [1, 2]) => $request->email,
            $roleId === 3 => $request->mobile . '@mgmt.local',
            default => $request->phone . '@agent.local',
        };
    }
//  TEST
    /* ================= LIST ================= */
    public function index()
    {
        $admins = Admin::with('adminRoles')
            ->orderByDesc('id')
            ->get()
            ->map(fn(Admin $admin) => $this->formatAdminResponse($admin));

        return response()->json($admins);
    }

    /* ================= SHOW ================= */
    public function show($id)
    {
        $admin = Admin::with('adminRoles')->findOrFail($id);
        return response()->json($this->formatAdminResponse($admin));
    }

    /* ================= CREATE ================= */
    public function store(Request $request)
    {
        $roleId = (int) $request->input('role_id', 1);

        /* ── Base rules ── */
        $rules = [
            'name' => 'required|string|max:255',
            'role_id' => 'required|integer|in:1,2,3,4,5,6',
        ];

        /* ── Role 1 & 2 → email + password required ── */
        if (in_array($roleId, [1, 2])) {
            $rules['email'] = ['required', 'email', 'unique:admin,email'];
            $rules['password'] = 'required|string|min:6';
        }

        /* ── Role 3 (Management) → mobile required, manual code, no email ── */
        if ($roleId === 3) {
            $rules['management_code'] = 'required|string|max:50|unique:managements,management_code';
            $rules['mobile'] = 'required|string|max:15|unique:managements,mobile';
            $rules['password'] = 'nullable|string|min:6';
            $rules['city'] = 'required|string|max:255';
            $rules['address'] = 'nullable|string|max:500';
            $rules['commission'] = 'nullable|numeric|min:0';
        }

        /* ── Role 4 (Field Master) → phone required, manual code, no email ── */
        if ($roleId === 4) {
            $rules['fm_code'] = 'required|string|max:50|unique:field_masters,fm_code';
            $rules['phone'] = 'required|string|max:15|unique:field_masters,phone';
            $rules['password'] = 'nullable|string|min:6';
            $rules['village'] = 'nullable|string|max:255';
            $rules['address'] = 'nullable|string|max:500';
            $rules['commission_rate'] = 'nullable|numeric|min:0';
            $rules['management_id'] = 'nullable|exists:managements,id';
        }

        /* ── Role 5 (Agent) → phone required, manual code, no email ── */
        if ($roleId === 5) {
            $rules['agent_code'] = 'required|string|max:50|unique:agents,agent_code';
            $rules['phone'] = 'required|string|max:15|unique:agents,phone';
            $rules['password'] = 'nullable|string|min:6';
            $rules['field_master_id'] = 'required|exists:field_masters,id';
            $rules['village'] = 'nullable|string|max:255';
            $rules['address'] = 'nullable|string|max:500';
            $rules['commission'] = 'nullable|numeric|min:0';
            $rules['is_active'] = 'boolean';
        }

        /* ── Role 6 (Sub Agent) → phone required, manual code, no email ── */
        if ($roleId === 6) {
            $rules['sub_agent_code'] = 'required|string|max:50|unique:sub_agents,sub_agent_code';
            $rules['phone'] = 'required|string|max:15|unique:sub_agents,phone';
            $rules['password'] = 'nullable|string|min:6';
            $rules['agent_id'] = 'required|exists:agents,id';
            $rules['village'] = 'nullable|string|max:255';
            $rules['address'] = 'nullable|string|max:500';
            $rules['commission_rate'] = 'nullable|numeric|min:0';
            $rules['is_active'] = 'boolean';
        }

        $request->validate($rules);

        /* ── Build login email (phone fallback for roles 3-6) ── */
        $loginEmail = $this->buildLoginEmail($roleId, $request);

        /* ── Duplicate check ── */
        $existingAdmin = Admin::where('email', $loginEmail)->first();

        if ($existingAdmin && $existingAdmin->hasRole($roleId)) {
            return response()->json([
                'message' => 'This person already has this role assigned.',
            ], 422);
        }

        /* ── Inject computed login email so createRoleRecord can use it ── */
        $request->merge(['_login_email' => $loginEmail]);

        try {
            $admin = DB::transaction(fn() => $this->createRoleRecord($request, $roleId));
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }

        return response()->json([
            'message' => 'Admin created successfully.',
            'admin' => $this->formatAdminResponse($admin->load('adminRoles')),
        ], 201);
    }

    /* ================= ROLE RECORD HELPER ================= */
    private function createRoleRecord(Request $request, int $roleId): Admin
    {
        switch ($roleId) {

            /* ── Management ── */
            case 3:
                $management = Management::create([
                    'management_code' => $request->management_code,
                    'name' => $request->name,
                    'mobile' => $request->mobile,
                    'city' => $request->city,
                    'address' => $request->address ?? null,
                    'commission' => $request->commission ?? 0,
                    'is_active' => $request->boolean('is_active', true),
                    'photo' => null,
                    'user_id' => null,
                ]);

                $admin = $this->findOrCreateAdminWithRole(
                    name: $request->name,
                    email: $request->_login_email,   // mobile@mgmt.local
                    password: $request->password,
                    roleId: 3,
                    roleRecordId: $management->id,
                    roleRecordType: 'Management'
                );

                $admin->update(['phone' => $request->mobile]);

                Management::$skipAdminSync = true;
                $management->update(['user_id' => $admin->id]);
                Management::$skipAdminSync = false;
                break;

            /* ── Field Master ── */
            case 4:
                $fm = FieldMaster::create([
                    'fm_code' => $request->fm_code,
                    'management_id' => $request->management_id ?? null,
                    'name' => $request->name,
                    'phone' => $request->phone,
                    'village' => $request->village,
                    'address' => $request->address ?? null,
                    'commission' => $request->commission_rate ?? 0,
                    'is_active' => $request->boolean('is_active', true),
                    'user_id' => null,
                ]);

                $admin = $this->findOrCreateAdminWithRole(
                    name: $request->name,
                    email: $request->_login_email,   // phone@agent.local
                    password: $request->password,
                    roleId: 4,
                    roleRecordId: $fm->id,
                    roleRecordType: 'FieldMaster'
                );

                $admin->update(['phone' => $request->phone]);

                FieldMaster::$skipAdminSync = true;
                $fm->update(['user_id' => $admin->id]);
                FieldMaster::$skipAdminSync = false;
                break;

            /* ── Agent ── */
            case 5:
                $agent = Agent::create([
                    'agent_code' => $request->agent_code,
                    'field_master_id' => $request->field_master_id,
                    'name' => $request->name,
                    'phone' => $request->phone,
                    'village' => $request->village,
                    'address' => $request->address ?? null,
                    'commission' => $request->commission ?? 0,
                    'is_active' => $request->boolean('is_active', true),
                    'user_id' => null,
                ]);

                $admin = $this->findOrCreateAdminWithRole(
                    name: $request->name,
                    email: $request->_login_email,   // phone@agent.local
                    password: $request->password,
                    roleId: 5,
                    roleRecordId: $agent->id,
                    roleRecordType: 'Agent'
                );

                $admin->update(['phone' => $request->phone]);

                Agent::$skipAdminSync = true;
                $agent->update(['user_id' => $admin->id]);
                Agent::$skipAdminSync = false;
                break;

            /* ── Sub Agent ── */
            case 6:
                $subAgent = SubAgent::create([
                    'sub_agent_code' => $request->sub_agent_code,
                    'agent_id' => $request->agent_id,
                    'name' => $request->name,
                    'phone' => $request->phone,
                    'village' => $request->village,
                    'address' => $request->address ?? null,
                    'commission' => $request->commission_rate ?? 0,
                    'is_active' => $request->boolean('is_active', true),
                    'user_id' => null,
                ]);

                $admin = $this->findOrCreateAdminWithRole(
                    name: $request->name,
                    email: $request->_login_email,   // phone@agent.local
                    password: $request->password,
                    roleId: 6,
                    roleRecordId: $subAgent->id,
                    roleRecordType: 'SubAgent'
                );

                $admin->update(['phone' => $request->phone]);

                SubAgent::$skipAdminSync = true;
                $subAgent->update(['user_id' => $admin->id]);
                SubAgent::$skipAdminSync = false;
                break;

            /* ── Super Admin / Staff ── */
            default:
                $admin = $this->findOrCreateAdminWithRole(
                    name: $request->name,
                    email: $request->_login_email,   // real email
                    password: $request->password,
                    roleId: $roleId,
                    roleRecordId: 0,
                    roleRecordType: ''
                );
                break;
        }

        return $admin;
    }

    /* ================= UPDATE ================= */
    public function update(Request $request, $id)
    {
        $admin = Admin::findOrFail($id);
        $roleId = (int) $request->input('role_id', 1);

        /* ── Validation rules ── */
        $rules = [
            'name' => 'required|string|max:255',
            'role_id' => 'required|integer|in:1,2,3,4,5,6',
            'password' => 'nullable|string|min:6',
        ];

        if (in_array($roleId, [1, 2])) {
            $rules['email'] = ['required', 'email', Rule::unique('admin', 'email')->ignore($id)];
        }

        if ($roleId === 3) {
            $linkedMgmt = Management::where('user_id', $admin->id)->first();
            $rules['management_code'] = ['required', 'string', 'max:50', Rule::unique('managements', 'management_code')->ignore($linkedMgmt?->id)];
            $rules['mobile'] = ['required', 'string', 'max:15'];
            $rules['city'] = 'required|string|max:255';
            $rules['address'] = 'nullable|string|max:500';
            $rules['commission'] = 'nullable|numeric|min:0';
        }

        if ($roleId === 4) {
            $linkedFm = FieldMaster::withoutGlobalScope('not_promoted')->where('user_id', $admin->id)->first();
            $rules['fm_code'] = ['required', 'string', 'max:50', Rule::unique('field_masters', 'fm_code')->ignore($linkedFm?->id)];
            $rules['phone'] = ['required', 'string', 'max:15', Rule::unique('field_masters', 'phone')->ignore($linkedFm?->id)];
            $rules['village'] = 'nullable|string|max:255';
            $rules['address'] = 'nullable|string|max:500';
            $rules['commission_rate'] = 'nullable|numeric|min:0';
            $rules['management_id'] = 'nullable|exists:managements,id';
        }

        if ($roleId === 5) {
            $linkedAgent = Agent::withoutGlobalScope('not_promoted')->where('user_id', $admin->id)->first();
            $rules['agent_code'] = ['required', 'string', 'max:50', Rule::unique('agents', 'agent_code')->ignore($linkedAgent?->id)];
            $rules['phone'] = ['required', 'string', 'max:15', Rule::unique('agents', 'phone')->ignore($linkedAgent?->id)];
            $rules['field_master_id'] = 'required|exists:field_masters,id';
            $rules['village'] = 'nullable|string|max:255';
            $rules['address'] = 'nullable|string|max:500';
            $rules['commission'] = 'nullable|numeric|min:0';
            $rules['is_active'] = 'boolean';
        }

        if ($roleId === 6) {
            $linkedSa = SubAgent::withoutGlobalScope('not_promoted')->where('user_id', $admin->id)->first();
            $rules['sub_agent_code'] = ['required', 'string', 'max:50', Rule::unique('sub_agents', 'sub_agent_code')->ignore($linkedSa?->id)];
            $rules['phone'] = ['required', 'string', 'max:15', Rule::unique('sub_agents', 'phone')->ignore($linkedSa?->id)];
            $rules['agent_id'] = 'required|exists:agents,id';
            $rules['village'] = 'nullable|string|max:255';
            $rules['address'] = 'nullable|string|max:500';
            $rules['commission_rate'] = 'nullable|numeric|min:0';
            $rules['is_active'] = 'boolean';
        }

        $data = $request->validate($rules);

        /* ── Update Admin table ── */
        $admin->name = $data['name'];
        $admin->role_id = $data['role_id'];

        // Email: real for role 1,2 — phone fallback for others
        if (in_array($roleId, [1, 2])) {
            $admin->email = $data['email'];
        } else {
            // Update fallback email if phone changed
            $newPhone = $request->phone ?? $request->mobile;
            if ($newPhone) {
                $suffix = ($roleId === 3) ? '@mgmt.local' : '@agent.local';
                $admin->email = $newPhone . $suffix;
            }
        }

        if (!empty($data['password'])) {
            $admin->password = Hash::make($data['password']);
        }

        $admin->save();

        /* ── Sync linked role record ── */
        $this->syncRoleRecordOnAdminUpdate($admin, $roleId, $request);

        /* ── Role pivot update ── */
        $currentPrimaryRole = $admin->adminRoles()->min('role_id');
        if ($currentPrimaryRole != $data['role_id']) {
            $pivot = $admin->adminRoles()->where('role_id', $currentPrimaryRole)->first();
            if ($pivot) {
                $pivot->update(['role_id' => $data['role_id']]);
            }
        }

        return response()->json([
            'message' => 'Admin updated successfully.',
            'admin' => $this->formatAdminResponse($admin->fresh()->load('adminRoles')),
        ]);
    }

    /* ================= SYNC ROLE RECORD ON UPDATE ================= */
    private function syncRoleRecordOnAdminUpdate(Admin $admin, int $roleId, Request $request): void
    {
        $map = [
            3 => Management::class,
            4 => FieldMaster::class,
            5 => Agent::class,
            6 => SubAgent::class,
        ];

        if (!isset($map[$roleId]))
            return;

        $modelClass = $map[$roleId];

        // FieldMaster scope workaround
        $record = in_array($roleId, [4, 5, 6])
            ? $modelClass::withoutGlobalScope('not_promoted')->where('user_id', $admin->id)->first()
            : $modelClass::where('user_id', $admin->id)->first();

        if (!$record)
            return;

        $modelClass::$skipAdminSync = true;

        $record->name = $request->name;

        if ($roleId === 3) {
            if ($request->has('management_code'))
                $record->management_code = $request->management_code;
            if ($request->has('mobile'))
                $record->mobile = $request->mobile;
            if ($request->has('city'))
                $record->city = $request->city;
            if ($request->has('address'))
                $record->address = $request->address;
            if ($request->has('commission'))
                $record->commission = $request->commission;
            if ($request->has('is_active'))
                $record->is_active = $request->boolean('is_active');
        }

        if ($roleId === 4) {
            if ($request->has('fm_code'))
                $record->fm_code = $request->fm_code;
            if ($request->has('phone'))
                $record->phone = $request->phone;
            if ($request->has('village'))
                $record->village = $request->village;
            if ($request->has('address'))
                $record->address = $request->address;
            if ($request->has('commission_rate'))
                $record->commission = $request->commission_rate;
            if ($request->has('management_id'))
                $record->management_id = $request->management_id;
            if ($request->has('is_active'))
                $record->is_active = $request->boolean('is_active');
        }

        if ($roleId === 5) {
            if ($request->has('agent_code'))
                $record->agent_code = $request->agent_code;
            if ($request->has('phone'))
                $record->phone = $request->phone;
            if ($request->has('village'))
                $record->village = $request->village;
            if ($request->has('address'))
                $record->address = $request->address;
            if ($request->has('commission'))
                $record->commission = $request->commission;
            if ($request->has('field_master_id'))
                $record->field_master_id = $request->field_master_id;
            if ($request->has('is_active'))
                $record->is_active = $request->boolean('is_active');
        }

        if ($roleId === 6) {
            if ($request->has('sub_agent_code'))
                $record->sub_agent_code = $request->sub_agent_code;
            if ($request->has('phone'))
                $record->phone = $request->phone;
            if ($request->has('village'))
                $record->village = $request->village;
            if ($request->has('address'))
                $record->address = $request->address;
            if ($request->has('commission_rate'))
                $record->commission = $request->commission_rate;
            if ($request->has('agent_id'))
                $record->agent_id = $request->agent_id;
            if ($request->has('is_active'))
                $record->is_active = $request->boolean('is_active');
        }

        $record->save();
        $modelClass::$skipAdminSync = false;
    }

    /* ================= SOFT DELETE ================= */
    // public function destroy($id)
    // {
    //     $admin = Admin::findOrFail($id);
    //     $admin->tokens()->delete();

    //     Management::$skipAdminSync = true;
    //     FieldMaster::$skipAdminSync = true;
    //     Agent::$skipAdminSync = true;
    //     SubAgent::$skipAdminSync = true;

    //     foreach ($admin->adminRoles as $pivot) {
    //         $record = $pivot->roleRecord();
    //         if ($record)
    //             $record->delete();
    //     }

    //     Management::$skipAdminSync = false;
    //     FieldMaster::$skipAdminSync = false;
    //     Agent::$skipAdminSync = false;
    //     SubAgent::$skipAdminSync = false;

    //     $admin->delete();

    //     return response()->json(['message' => 'Admin and associated records moved to trash.']);
    // }

    public function destroy($id)
    {
        $admin = Admin::findOrFail($id);
        $admin->tokens()->delete();

        DB::transaction(function () use ($admin) {
            Management::$skipAdminSync = true;
            FieldMaster::$skipAdminSync = true;
            Agent::$skipAdminSync = true;
            SubAgent::$skipAdminSync = true;

            foreach ($admin->adminRoles as $pivot) {

                // ── Management → cascade FM → Agent → SubAgent ──
                if ($pivot->role_record_type === 'Management' && $pivot->role_record_id) {
                    $management = Management::find($pivot->role_record_id);
                    if ($management) {
                        foreach (
                            FieldMaster::withoutGlobalScope('not_promoted')
                                ->where('management_id', $management->id)
                                ->get() as $fm
                        ) {
                            foreach (
                                Agent::withoutGlobalScope('not_promoted')
                                    ->where('field_master_id', $fm->id)
                                    ->get() as $agent
                            ) {
                                foreach (
                                    SubAgent::withoutGlobalScope('not_promoted')
                                        ->where('agent_id', $agent->id)
                                        ->get() as $subAgent
                                ) {
                                    if ($subAgent->user_id && $subAgent->user_id !== $admin->id) {
                                        $saAdmin = Admin::find($subAgent->user_id);
                                        if ($saAdmin) {
                                            $saAdmin->tokens()->delete();
                                            $saAdmin->delete();
                                        }
                                    }
                                    $subAgent->delete();
                                }

                                if ($agent->user_id && $agent->user_id !== $admin->id) {
                                    $agentAdmin = Admin::find($agent->user_id);
                                    if ($agentAdmin) {
                                        $agentAdmin->tokens()->delete();
                                        $agentAdmin->delete();
                                    }
                                }
                                $agent->delete();
                            }

                            if ($fm->user_id && $fm->user_id !== $admin->id) {
                                $fmAdmin = Admin::find($fm->user_id);
                                if ($fmAdmin) {
                                    $fmAdmin->tokens()->delete();
                                    $fmAdmin->delete();
                                }
                            }
                            $fm->delete();
                        }
                        $management->delete();
                    }
                }

                // ── FieldMaster → cascade Agent → SubAgent ──
                elseif ($pivot->role_record_type === 'FieldMaster' && $pivot->role_record_id) {
                    $fm = FieldMaster::withoutGlobalScope('not_promoted')
                        ->find($pivot->role_record_id);
                    if ($fm) {
                        foreach (
                            Agent::withoutGlobalScope('not_promoted')
                                ->where('field_master_id', $fm->id)
                                ->get() as $agent
                        ) {
                            foreach (
                                SubAgent::withoutGlobalScope('not_promoted')
                                    ->where('agent_id', $agent->id)
                                    ->get() as $subAgent
                            ) {
                                if ($subAgent->user_id && $subAgent->user_id !== $admin->id) {
                                    $saAdmin = Admin::find($subAgent->user_id);
                                    if ($saAdmin) {
                                        $saAdmin->tokens()->delete();
                                        $saAdmin->delete();
                                    }
                                }
                                $subAgent->delete();
                            }

                            if ($agent->user_id && $agent->user_id !== $admin->id) {
                                $agentAdmin = Admin::find($agent->user_id);
                                if ($agentAdmin) {
                                    $agentAdmin->tokens()->delete();
                                    $agentAdmin->delete();
                                }
                            }
                            $agent->delete();
                        }
                        $fm->delete();
                    }
                }

                // ── Agent → cascade SubAgent ──
                elseif ($pivot->role_record_type === 'Agent' && $pivot->role_record_id) {
                    $agent = Agent::withoutGlobalScope('not_promoted')
                        ->find($pivot->role_record_id);
                    if ($agent) {
                        foreach (
                            SubAgent::withoutGlobalScope('not_promoted')
                                ->where('agent_id', $agent->id)
                                ->get() as $subAgent
                        ) {
                            if ($subAgent->user_id && $subAgent->user_id !== $admin->id) {
                                $saAdmin = Admin::find($subAgent->user_id);
                                if ($saAdmin) {
                                    $saAdmin->tokens()->delete();
                                    $saAdmin->delete();
                                }
                            }
                            $subAgent->delete();
                        }
                        $agent->delete();
                    }
                }

                // ── SubAgent → itself only ──
                elseif ($pivot->role_record_type === 'SubAgent' && $pivot->role_record_id) {
                    $subAgent = SubAgent::withoutGlobalScope('not_promoted')
                        ->find($pivot->role_record_id);
                    if ($subAgent) {
                        $subAgent->delete();
                    }
                }
            }

            Management::$skipAdminSync = false;
            FieldMaster::$skipAdminSync = false;
            Agent::$skipAdminSync = false;
            SubAgent::$skipAdminSync = false;

            $admin->delete();
        });

        return response()->json(['message' => 'Admin and associated records moved to trash.']);
    }

    /* ================= TRASH LIST ================= */
    public function trash()
    {
        $admins = Admin::onlyTrashed()
            ->with('adminRoles')
            ->orderByDesc('deleted_at')
            ->get()
            ->map(fn(Admin $admin) => $this->formatAdminResponse($admin));

        return response()->json($admins);
    }

    /* ================= RESTORE ================= */
    // public function restore($id)
    // {
    //     $admin = Admin::onlyTrashed()->findOrFail($id);

    //     Management::$skipAdminSync = true;
    //     FieldMaster::$skipAdminSync = true;
    //     Agent::$skipAdminSync = true;
    //     SubAgent::$skipAdminSync = true;

    //     $admin->restore();

    //     $map = [
    //         'Management' => Management::class,
    //         'FieldMaster' => FieldMaster::class,
    //         'Agent' => Agent::class,
    //         'SubAgent' => SubAgent::class,
    //     ];

    //     foreach ($admin->adminRoles as $pivot) {
    //         $modelClass = $map[$pivot->role_record_type] ?? null;
    //         if ($modelClass && $pivot->role_record_id) {
    //             $modelClass::withTrashed()->find($pivot->role_record_id)?->restore();
    //         }
    //     }

    //     Management::$skipAdminSync = false;
    //     FieldMaster::$skipAdminSync = false;
    //     Agent::$skipAdminSync = false;
    //     SubAgent::$skipAdminSync = false;

    //     $admin->load('adminRoles');

    //     return response()->json([
    //         'message' => 'Admin and associated records restored successfully.',
    //         'admin' => $this->formatAdminResponse($admin),
    //     ]);
    // }

    public function restore($id)
    {
        $admin = Admin::onlyTrashed()->findOrFail($id);

        DB::transaction(function () use ($admin) {
            Management::$skipAdminSync = true;
            FieldMaster::$skipAdminSync = true;
            Agent::$skipAdminSync = true;
            SubAgent::$skipAdminSync = true;

            $admin->restore();

            foreach ($admin->adminRoles as $pivot) {
                // ── Management: cascade restore entire hierarchy ──
                if ($pivot->role_record_type === 'Management' && $pivot->role_record_id) {
                    $management = Management::withTrashed()->find($pivot->role_record_id);
                    if ($management) {
                        $management->restore();

                        $fms = FieldMaster::withoutGlobalScope('not_promoted')
                            ->onlyTrashed()
                            ->where('management_id', $management->id)
                            ->get();

                        foreach ($fms as $fm) {
                            $fm->restore();
                            if ($fm->user_id && $fm->user_id !== $admin->id) {
                                Admin::onlyTrashed()->find($fm->user_id)?->restore();
                            }

                            $agents = Agent::withoutGlobalScope('not_promoted')
                                ->onlyTrashed()
                                ->where('field_master_id', $fm->id)
                                ->get();

                            foreach ($agents as $agent) {
                                $agent->restore();
                                if ($agent->user_id && $agent->user_id !== $admin->id) {
                                    Admin::onlyTrashed()->find($agent->user_id)?->restore();
                                }

                                $subAgents = SubAgent::withoutGlobalScope('not_promoted')
                                    ->onlyTrashed()
                                    ->where('agent_id', $agent->id)
                                    ->get();

                                foreach ($subAgents as $subAgent) {
                                    $subAgent->restore();
                                    if ($subAgent->user_id && $subAgent->user_id !== $admin->id) {
                                        Admin::onlyTrashed()->find($subAgent->user_id)?->restore();
                                    }
                                }
                            }
                        }
                    }
                }

                // ── FieldMaster: cascade restore Agents → SubAgents ──
                elseif ($pivot->role_record_type === 'FieldMaster' && $pivot->role_record_id) {
                    $fm = FieldMaster::withoutGlobalScope('not_promoted')
                        ->withTrashed()->find($pivot->role_record_id);
                    if ($fm) {
                        $fm->restore();

                        $agents = Agent::withoutGlobalScope('not_promoted')
                            ->onlyTrashed()
                            ->where('field_master_id', $fm->id)
                            ->get();

                        foreach ($agents as $agent) {
                            $agent->restore();
                            if ($agent->user_id && $agent->user_id !== $admin->id) {
                                Admin::onlyTrashed()->find($agent->user_id)?->restore();
                            }

                            $subAgents = SubAgent::withoutGlobalScope('not_promoted')
                                ->onlyTrashed()
                                ->where('agent_id', $agent->id)
                                ->get();

                            foreach ($subAgents as $subAgent) {
                                $subAgent->restore();
                                if ($subAgent->user_id && $subAgent->user_id !== $admin->id) {
                                    Admin::onlyTrashed()->find($subAgent->user_id)?->restore();
                                }
                            }
                        }
                    }
                }

                // ── Agent: cascade restore SubAgents ──
                elseif ($pivot->role_record_type === 'Agent' && $pivot->role_record_id) {
                    $agent = Agent::withoutGlobalScope('not_promoted')
                        ->withTrashed()->find($pivot->role_record_id);
                    if ($agent) {
                        $agent->restore();

                        $subAgents = SubAgent::withoutGlobalScope('not_promoted')
                            ->onlyTrashed()
                            ->where('agent_id', $agent->id)
                            ->get();

                        foreach ($subAgents as $subAgent) {
                            $subAgent->restore();
                            if ($subAgent->user_id && $subAgent->user_id !== $admin->id) {
                                Admin::onlyTrashed()->find($subAgent->user_id)?->restore();
                            }
                        }
                    }
                }

                // ── SubAgent: restore only itself ──
                elseif ($pivot->role_record_type === 'SubAgent' && $pivot->role_record_id) {
                    SubAgent::withoutGlobalScope('not_promoted')
                        ->withTrashed()->find($pivot->role_record_id)?->restore();
                }
            }

            Management::$skipAdminSync = false;
            FieldMaster::$skipAdminSync = false;
            Agent::$skipAdminSync = false;
            SubAgent::$skipAdminSync = false;
        });

        $admin->load('adminRoles');

        return response()->json([
            'message' => 'Admin and associated records restored successfully.',
            'admin' => $this->formatAdminResponse($admin),
        ]);
    }

    /* ================= PERMANENT DELETE ================= */
    public function forceDelete($id)
    {
        $admin = Admin::onlyTrashed()->findOrFail($id);
        $admin->tokens()->delete();

        Management::$skipAdminSync = true;
        FieldMaster::$skipAdminSync = true;
        Agent::$skipAdminSync = true;
        SubAgent::$skipAdminSync = true;

        foreach ($admin->adminRoles()->get() as $pivot) {
            $this->cascadeForceDelete($pivot->role_record_type, $pivot->role_record_id);
            $pivot->forceDelete();
        }

        Management::$skipAdminSync = false;
        FieldMaster::$skipAdminSync = false;
        Agent::$skipAdminSync = false;
        SubAgent::$skipAdminSync = false;

        $admin->forceDelete();

        return response()->json(['message' => 'Admin and all associated records permanently deleted.']);
    }

    /* ================= CASCADE FORCE DELETE HELPER ================= */
    private function cascadeForceDelete(string $type, ?int $recordId): void
    {
        if (!$recordId)
            return;

        switch ($type) {
            case 'Management':
                $management = Management::withTrashed()->find($recordId);
                if ($management) {
                    foreach (FieldMaster::withTrashed()->where('management_id', $management->id)->get() as $fm) {
                        $this->cascadeForceDelete('FieldMaster', $fm->id);
                    }
                    if ($management->photo)
                        \Storage::disk('public')->delete($management->photo);
                    $management->forceDelete();
                }
                break;

            case 'FieldMaster':
                $fm = FieldMaster::withoutGlobalScope('not_promoted')->withTrashed()->find($recordId);
                if ($fm) {
                    foreach (Agent::withTrashed()->where('field_master_id', $fm->id)->get() as $agent) {
                        $this->cascadeForceDelete('Agent', $agent->id);
                    }
                    if ($fm->photo)
                        \Storage::disk('public')->delete($fm->photo);
                    $fm->forceDelete();
                }
                break;

            case 'Agent':
                $agent = Agent::withoutGlobalScope('not_promoted')->withTrashed()->find($recordId);
                if ($agent) {
                    foreach (SubAgent::withTrashed()->where('agent_id', $agent->id)->get() as $subAgent) {
                        $this->cascadeForceDelete('SubAgent', $subAgent->id);
                    }
                    if ($agent->photo)
                        \Storage::disk('public')->delete($agent->photo);
                    $agent->forceDelete();
                }
                break;

            case 'SubAgent':
                $subAgent = SubAgent::withoutGlobalScope('not_promoted')->withTrashed()->find($recordId);
                if ($subAgent) {
                    Customer::withTrashed()->where('sub_agent_id', $subAgent->id)->forceDelete();
                    if ($subAgent->photo)
                        \Storage::disk('public')->delete($subAgent->photo);
                    $subAgent->forceDelete();
                }
                break;
        }
    }

    /* ================= RESPONSE FORMAT HELPER ================= */
    private function formatAdminResponse(Admin $admin): array
    {
        $roleNames = [
            1 => 'Super Admin',
            2 => 'Staff',
            3 => 'Management',
            4 => 'Field Master',
            5 => 'Agent',
            6 => 'Sub Agent',
        ];

        $roles = $admin->adminRoles->map(fn($pivot) => [
            'role_id' => $pivot->role_id,
            'role_name' => $roleNames[$pivot->role_id] ?? 'Unknown',
            'role_record_id' => $pivot->role_record_id,
            'role_record_type' => $pivot->role_record_type,
        ]);

        $primaryRoleId = $roles->count() > 0
            ? $roles->pluck('role_id')->min()
            : $admin->role_id;

        // ── Attach linked role record for frontend auto-fill ──
        $roleRecord = null;

        if ($primaryRoleId === 3) {
            $rec = Management::where('user_id', $admin->id)->first();
            if ($rec)
                $roleRecord = [
                    'id' => $rec->id,
                    'management_code' => $rec->management_code,
                    'mobile' => $rec->mobile,
                    'city' => $rec->city,
                    'address' => $rec->address,
                    'commission' => $rec->commission,
                    'is_active' => $rec->is_active,
                ];
        }

        if ($primaryRoleId === 4) {
            $rec = FieldMaster::withoutGlobalScope('not_promoted')->where('user_id', $admin->id)->first();
            if ($rec)
                $roleRecord = [
                    'id' => $rec->id,
                    'fm_code' => $rec->fm_code,
                    'management_id' => $rec->management_id,
                    'phone' => $rec->phone,
                    'village' => $rec->village,
                    'address' => $rec->address,
                    'commission' => $rec->commission,
                    'is_active' => $rec->is_active,
                ];
        }

        if ($primaryRoleId === 5) {
            $rec = Agent::withoutGlobalScope('not_promoted')
                ->with('fieldMaster')
                ->where('user_id', $admin->id)
                ->first();
            if ($rec)
                $roleRecord = [
                    'id' => $rec->id,
                    'agent_code' => $rec->agent_code,
                    'field_master_id' => $rec->field_master_id,
                    'field_master' => $rec->fieldMaster
                        ? ['id' => $rec->fieldMaster->id, 'name' => $rec->fieldMaster->name, 'fm_code' => $rec->fieldMaster->fm_code]
                        : null,
                    'phone' => $rec->phone,
                    'village' => $rec->village,
                    'address' => $rec->address,
                    'commission' => $rec->commission,
                    'is_active' => $rec->is_active,
                ];
        }

        if ($primaryRoleId === 6) {
            $rec = SubAgent::withoutGlobalScope('not_promoted')
                ->with('agent')
                ->where('user_id', $admin->id)
                ->first();
            if ($rec)
                $roleRecord = [
                    'id' => $rec->id,
                    'sub_agent_code' => $rec->sub_agent_code,
                    'agent_id' => $rec->agent_id,
                    'agent' => $rec->agent
                        ? ['id' => $rec->agent->id, 'name' => $rec->agent->name, 'agent_code' => $rec->agent->agent_code]
                        : null,
                    'phone' => $rec->phone,
                    'village' => $rec->village,
                    'address' => $rec->address,
                    'commission' => $rec->commission,
                    'is_active' => $rec->is_active,
                ];
        }

        // ── Mask fake email — show phone instead for roles 3-6 ──
        $displayPhone = $admin->phone ?? null;
        $displayEmail = in_array($primaryRoleId, [1, 2]) ? $admin->email : null;

        return [
            'id' => $admin->id,
            'name' => $admin->name,
            'email' => $displayEmail,       // null for roles 3-6
            'phone' => $displayPhone,       // phone for roles 3-6
            'role_id' => $primaryRoleId,
            'primary_role' => $roleNames[$primaryRoleId] ?? 'Unknown',
            'roles' => $roles,
            'role_record' => $roleRecord,         // frontend auto-fill ke liye
            'avatar' => $admin->avatar,
            'created_at' => $admin->created_at,
            'deleted_at' => $admin->deleted_at,
        ];
    }
}