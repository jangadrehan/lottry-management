<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Admin;
use App\Models\FieldMaster;
use App\Models\Agent;
use App\Models\SubAgent;
use App\Models\Management;
use App\Traits\FindOrCreateAdmin;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class LevelUpController extends Controller
{
    use FindOrCreateAdmin;

    /* ═══════════════════════════════════════════════════════════
     |  PROMOTIONS  (Level Up)
     ═══════════════════════════════════════════════════════════ */

    /* FM → Management */
    public function fieldMasterToManagement(Request $request, $fieldMasterId)
    {
        $fm = FieldMaster::withoutGlobalScope('not_promoted')->findOrFail($fieldMasterId);

        if ($fm->is_promoted) {
            return response()->json(['message' => 'Already promoted.'], 422);
        }

        $cleanPhone = trim($fm->phone ?? '');
        if (empty($cleanPhone)) {
            return response()->json([
                'message' => 'Level up failed! Field Master ka phone number khali hai. Pehle edit karke number daliye.'
            ], 422);
        }

        if (DB::table('managements')->where('mobile', $cleanPhone)->whereNull('deleted_at')->exists()) {
            return response()->json(['message' => 'Level up failed! Ye mobile number Management table me already active hai.'], 422);
        }
        if (DB::table('managements')->where('mobile', $cleanPhone)->whereNotNull('deleted_at')->exists()) {
            return response()->json(['message' => 'Level up failed! Ye mobile number Management ke trash me hai.'], 422);
        }

        $cleanCity = trim($fm->village ?? '') ?: 'N/A';

        try {
            return DB::transaction(function () use ($fm, $cleanPhone, $cleanCity) {
                $management = Management::create([
                    'management_code' => $fm->fm_code,
                    'name' => $fm->name,
                    'mobile' => $cleanPhone,
                    'city' => $cleanCity,
                    'address' => $fm->address ?? null,
                    'commission' => $fm->commission ?? 0,
                    'is_active' => true,
                    'photo' => $fm->photo,
                    'promoted_from_type' => 'FieldMaster',
                    'promoted_from_id' => $fm->id,
                ]);

                FieldMaster::$skipAdminSync = true;
                $fm->is_promoted = true;
                $fm->promoted_to_management_id = $management->id;
                $fm->promoted_to_type = 'Management';
                $fm->save();
                FieldMaster::$skipAdminSync = false;

                if ($fm->user_id) {
                    $admin = Admin::find($fm->user_id);
                    if ($admin) {
                        DB::table('admin_roles')->where('admin_id', $admin->id)->where('role_id', 4)->delete();
                        DB::table('admin_roles')->updateOrInsert(
                            ['admin_id' => $admin->id, 'role_id' => 3, 'role_record_id' => $management->id, 'role_record_type' => 'Management'],
                            ['created_at' => now(), 'updated_at' => now()]
                        );
                        $admin->update(['role_id' => 3]);
                        Management::$skipAdminSync = true;
                        $management->update(['user_id' => $admin->id]);
                        Management::$skipAdminSync = false;
                    }
                }

                return response()->json(['message' => 'Field Master promoted to Management successfully.', 'management' => $management]);
            });
        } catch (\Exception $e) {
            Log::error('FM to Management Promotion Failed', ['fm_id' => $fm->id, 'error' => $e->getMessage(), 'line' => $e->getLine()]);
            return response()->json(['message' => 'Level up failed!', 'error' => $e->getMessage()], 500);
        }
    }

    /* Agent → Field Master */
    public function agentToFieldMaster(Request $request, $agentId)
    {
        $agent = Agent::withoutGlobalScope('not_promoted')->findOrFail($agentId);

        if ($agent->is_promoted) {
            return response()->json(['message' => 'Already promoted.'], 422);
        }

        $cleanPhone = trim($request->phone ?? '') ?: trim($agent->phone ?? '');
        if (empty($cleanPhone)) {
            return response()->json(['message' => 'Agent ka phone number khali hai. Edit karke daaliye.'], 422);
        }

        $fmCode = trim($request->fm_code ?? '') ?: $agent->agent_code;

        /* ── Duplicate pre-checks: clear message instead of cryptic 500 ── */
        $existingByPhone = FieldMaster::withoutGlobalScope('not_promoted')
            ->where('phone', $cleanPhone)->whereNull('deleted_at')->first();
        $existingByCode = FieldMaster::withoutGlobalScope('not_promoted')
            ->where('fm_code', $fmCode)->whereNull('deleted_at')->first();

        if ($existingByPhone || $existingByCode) {
            $existingFm = $existingByPhone ?? $existingByCode;

            // FM record pehle se hai — agent ka login account usse link kar dete hain
            if ($existingFm->user_id && $existingFm->user_id !== $agent->user_id) {
                return response()->json([
                    'message' => "Field Master '{$existingFm->name}' ({$existingFm->fm_code}) pehle se exist karta hai aur uska apna login account hai. Promote karne ki zaroorat nahi."
                ], 422);
            }

            try {
                return DB::transaction(function () use ($agent, $existingFm, $cleanPhone) {
                    Agent::$skipAdminSync = true;
                    $agent->is_promoted = true;
                    $agent->promoted_to_id = $existingFm->id;
                    $agent->promoted_to_type = 'FieldMaster';
                    $agent->save();
                    Agent::$skipAdminSync = false;

                    if ($agent->user_id) {
                        $admin = Admin::find($agent->user_id);
                        if ($admin) {
                            DB::table('admin_roles')->where('admin_id', $admin->id)->where('role_id', 5)->delete();
                            DB::table('admin_roles')->updateOrInsert(
                                ['admin_id' => $admin->id, 'role_id' => 4, 'role_record_id' => $existingFm->id, 'role_record_type' => 'FieldMaster'],
                                ['created_at' => now(), 'updated_at' => now()]
                            );
                            $admin->update(['role_id' => 4, 'phone' => $cleanPhone]);
                            FieldMaster::$skipAdminSync = true;
                            $existingFm->update(['user_id' => $admin->id]);
                            FieldMaster::$skipAdminSync = false;
                        }
                    }

                    return response()->json([
                        'message' => 'Field Master record pehle se tha — login account usse link kar diya. Ab password set karke login ho sakta hai.',
                        'field_master' => $existingFm,
                    ]);
                });
            } catch (\Exception $e) {
                Log::error('Agent to existing FM Link Failed: ' . $e->getMessage());
                return response()->json(['message' => 'Level up failed!', 'error' => $e->getMessage()], 500);
            }
        }

        try {
            return DB::transaction(function () use ($agent, $cleanPhone, $fmCode) {
                $parentFm = FieldMaster::withoutGlobalScope('not_promoted')->find($agent->field_master_id);

                $fm = FieldMaster::create([
                    'fm_code' => $fmCode,
                    'management_id' => $parentFm->management_id ?? null,
                    'name' => $agent->name,
                    'phone' => $cleanPhone,
                    'village' => $agent->village ?? 'N/A',
                    'commission' => $agent->commission ?? 0,
                    'is_active' => true,
                    'promoted_from_type' => 'Agent',
                    'promoted_from_id' => $agent->id,
                ]);

                Agent::$skipAdminSync = true;
                $agent->is_promoted = true;
                $agent->promoted_to_id = $fm->id;
                $agent->promoted_to_type = 'FieldMaster';
                $agent->save();
                Agent::$skipAdminSync = false;

                if ($agent->user_id) {
                    $admin = Admin::find($agent->user_id);
                    if ($admin) {
                        DB::table('admin_roles')->where('admin_id', $admin->id)->where('role_id', 5)->delete();
                        DB::table('admin_roles')->updateOrInsert(
                            ['admin_id' => $admin->id, 'role_id' => 4, 'role_record_id' => $fm->id, 'role_record_type' => 'FieldMaster'],
                            ['created_at' => now(), 'updated_at' => now()]
                        );
                        $admin->update(['role_id' => 4]);
                        FieldMaster::$skipAdminSync = true;
                        $fm->update(['user_id' => $admin->id]);
                        FieldMaster::$skipAdminSync = false;
                    }
                }

                return response()->json(['message' => 'Agent promoted to Field Master successfully.', 'field_master' => $fm]);
            });
        } catch (\Exception $e) {
            Log::error('Agent to FM Promotion Failed: ' . $e->getMessage());
            return response()->json(['message' => 'Level up failed!', 'error' => $e->getMessage()], 500);
        }
    }

    /* SubAgent → Agent */
    public function subAgentToAgent(Request $request, $subAgentId)
    {
        $subAgent = SubAgent::withoutGlobalScope('not_promoted')->findOrFail($subAgentId);

        if ($subAgent->is_promoted) {
            return response()->json(['message' => 'Already promoted.'], 422);
        }

        $cleanPhone = trim($subAgent->phone ?? '');
        if (empty($cleanPhone)) {
            return response()->json(['message' => 'Sub Agent ka phone number khali hai. Edit karke daaliye.'], 422);
        }

        try {
            return DB::transaction(function () use ($subAgent, $cleanPhone) {
                $parentAgent = Agent::withoutGlobalScope('not_promoted')->find($subAgent->agent_id);

                $agent = Agent::create([
                    'agent_code' => $subAgent->sub_agent_code,
                    'field_master_id' => $parentAgent->field_master_id ?? null,
                    'name' => $subAgent->name,
                    'phone' => $cleanPhone,
                    'village' => $subAgent->village ?? 'N/A',
                    'commission' => $subAgent->commission ?? 0,
                    'is_active' => true,
                    'promoted_from_type' => 'SubAgent',
                    'promoted_from_id' => $subAgent->id,
                ]);

                SubAgent::$skipAdminSync = true;
                $subAgent->is_promoted = true;
                $subAgent->promoted_to_id = $agent->id;
                $subAgent->promoted_to_type = 'Agent';
                $subAgent->save();
                SubAgent::$skipAdminSync = false;

                if ($subAgent->user_id) {
                    $admin = Admin::find($subAgent->user_id);
                    if ($admin) {
                        DB::table('admin_roles')->where('admin_id', $admin->id)->where('role_id', 6)->delete();
                        DB::table('admin_roles')->updateOrInsert(
                            ['admin_id' => $admin->id, 'role_id' => 5, 'role_record_id' => $agent->id, 'role_record_type' => 'Agent'],
                            ['created_at' => now(), 'updated_at' => now()]
                        );
                        $admin->update(['role_id' => 5]);
                        Agent::$skipAdminSync = true;
                        $agent->update(['user_id' => $admin->id]);
                        Agent::$skipAdminSync = false;
                    }
                }

                return response()->json(['message' => 'Sub Agent promoted to Agent successfully.', 'agent' => $agent]);
            });
        } catch (\Exception $e) {
            Log::error('SubAgent to Agent Promotion Failed: ' . $e->getMessage());
            return response()->json(['message' => 'Level up failed!', 'error' => $e->getMessage()], 500);
        }
    }

    /* ═══════════════════════════════════════════════════════════
     |  DEMOTIONS  (Level Down) — Record-based endpoints
     |  Called from individual record pages (Management, FM, Agent)
     ═══════════════════════════════════════════════════════════ */

    /* ─────────────────────────────────────────────────────────
     |  Management → Field Master
     |  POST /admin/level-down/management/{managementId}/to-field-master
     ───────────────────────────────────────────────────────── */
    public function managementToFieldMaster(Request $request, $managementId)
    {
        $management = Management::findOrFail($managementId);

        $cleanPhone = trim($management->mobile ?? '');
        if (empty($cleanPhone)) {
            return response()->json([
                'message' => 'Level down failed! Management ka mobile number khali hai.'
            ], 422);
        }

        try {
            return DB::transaction(function () use ($management, $cleanPhone) {
                $fm = FieldMaster::create([
                    'fm_code' => $management->management_code,
                    'management_id' => null,
                    'name' => $management->name,
                    'phone' => $cleanPhone,
                    'village' => $management->city ?? 'N/A',
                    'address' => $management->address ?? null,
                    'commission' => $management->commission ?? 0,
                    'is_active' => true,
                    'photo' => $management->photo ?? null,
                    'promoted_from_type' => 'Management',
                    'promoted_from_id' => $management->id,
                ]);

                // Mark management inactive
                Management::$skipAdminSync = true;
                $management->update(['is_active' => false, 'is_promoted' => true, 'promoted_to_type' => 'FieldMaster', 'promoted_to_id' => $fm->id]);
                Management::$skipAdminSync = false;

                // Transfer admin account
                if ($management->user_id) {
                    $admin = Admin::find($management->user_id);
                    if ($admin) {
                        DB::table('admin_roles')->where('admin_id', $admin->id)->delete();
                        DB::table('admin_roles')->insert([
                            'admin_id' => $admin->id,
                            'role_id' => 4,
                            'role_record_id' => $fm->id,
                            'role_record_type' => 'FieldMaster',
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]);
                        $admin->update(['role_id' => 4, 'phone' => $cleanPhone]);
                        FieldMaster::$skipAdminSync = true;
                        $fm->update(['user_id' => $admin->id]);
                        FieldMaster::$skipAdminSync = false;
                    }
                }

                return response()->json([
                    'message' => 'Management demoted to Field Master successfully.',
                    'field_master' => $fm,
                ]);
            });
        } catch (\Exception $e) {
            Log::error('Management to FM Demotion Failed', ['management_id' => $managementId, 'error' => $e->getMessage()]);
            return response()->json(['message' => 'Level down failed!', 'error' => $e->getMessage()], 500);
        }
    }

    /* ─────────────────────────────────────────────────────────
     |  Field Master → Agent
     |  POST /admin/level-down/field-master/{fieldMasterId}/to-agent
     ───────────────────────────────────────────────────────── */
    public function fieldMasterToAgent(Request $request, $fieldMasterId)
    {
        $fm = FieldMaster::withoutGlobalScope('not_promoted')->findOrFail($fieldMasterId);

        $request->validate([
            'field_master_id' => 'nullable|exists:field_masters,id',
        ]);

        $cleanPhone = trim($fm->phone ?? '');
        if (empty($cleanPhone)) {
            return response()->json([
                'message' => 'Level down failed! Field Master ka phone number khali hai.'
            ], 422);
        }

        try {
            return DB::transaction(function () use ($fm, $cleanPhone, $request) {
                $agent = Agent::create([
                    'agent_code' => $fm->fm_code,
                    'field_master_id' => $request->field_master_id ?? null,
                    'name' => $fm->name,
                    'phone' => $cleanPhone,
                    'village' => $fm->village ?? 'N/A',
                    'address' => $fm->address ?? null,
                    'commission' => $fm->commission ?? 0,
                    'is_active' => true,
                    'photo' => $fm->photo ?? null,
                    'promoted_from_type' => 'FieldMaster',
                    'promoted_from_id' => $fm->id,
                ]);

                // Mark FM as promoted/inactive
                FieldMaster::$skipAdminSync = true;
                $fm->update(['is_promoted' => true]);
                FieldMaster::$skipAdminSync = false;

                // Transfer admin account
                if ($fm->user_id) {
                    $admin = Admin::find($fm->user_id);
                    if ($admin) {
                        DB::table('admin_roles')->where('admin_id', $admin->id)->delete();
                        DB::table('admin_roles')->insert([
                            'admin_id' => $admin->id,
                            'role_id' => 5,
                            'role_record_id' => $agent->id,
                            'role_record_type' => 'Agent',
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]);
                        $admin->update(['role_id' => 5, 'phone' => $cleanPhone]);
                        Agent::$skipAdminSync = true;
                        $agent->update(['user_id' => $admin->id]);
                        Agent::$skipAdminSync = false;
                    }
                }

                return response()->json([
                    'message' => 'Field Master demoted to Agent successfully.',
                    'agent' => $agent,
                ]);
            });
        } catch (\Exception $e) {
            Log::error('FM to Agent Demotion Failed', ['fm_id' => $fieldMasterId, 'error' => $e->getMessage()]);
            return response()->json(['message' => 'Level down failed!', 'error' => $e->getMessage()], 500);
        }
    }

    /* ─────────────────────────────────────────────────────────
     |  Agent → Sub Agent
     |  POST /admin/level-down/agent/{agentId}/to-sub-agent
     ───────────────────────────────────────────────────────── */
    public function agentToSubAgent(Request $request, $agentId)
    {
        $agent = Agent::withoutGlobalScope('not_promoted')->findOrFail($agentId);

        $request->validate([
            'agent_id' => 'nullable|exists:agents,id',
        ]);

        $cleanPhone = trim($agent->phone ?? '');
        if (empty($cleanPhone)) {
            return response()->json([
                'message' => 'Level down failed! Agent ka phone number khali hai.'
            ], 422);
        }

        try {
            return DB::transaction(function () use ($agent, $cleanPhone, $request) {
                $subAgent = SubAgent::create([
                    'sub_agent_code' => $agent->agent_code,
                    'agent_id' => $request->agent_id ?? null,
                    'name' => $agent->name,
                    'phone' => $cleanPhone,
                    'village' => $agent->village ?? 'N/A',
                    'address' => $agent->address ?? null,
                    'commission' => $agent->commission ?? 0,
                    'is_active' => true,
                    'promoted_from_type' => 'Agent',
                    'promoted_from_id' => $agent->id,
                ]);

                // Mark agent as promoted/inactive
                Agent::$skipAdminSync = true;
                $agent->update(['is_promoted' => true]);
                Agent::$skipAdminSync = false;

                // Transfer admin account
                if ($agent->user_id) {
                    $admin = Admin::find($agent->user_id);
                    if ($admin) {
                        DB::table('admin_roles')->where('admin_id', $admin->id)->delete();
                        DB::table('admin_roles')->insert([
                            'admin_id' => $admin->id,
                            'role_id' => 6,
                            'role_record_id' => $subAgent->id,
                            'role_record_type' => 'SubAgent',
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]);
                        $admin->update(['role_id' => 6, 'phone' => $cleanPhone]);
                        SubAgent::$skipAdminSync = true;
                        $subAgent->update(['user_id' => $admin->id]);
                        SubAgent::$skipAdminSync = false;
                    }
                }

                return response()->json([
                    'message' => 'Agent demoted to Sub Agent successfully.',
                    'sub_agent' => $subAgent,
                ]);
            });
        } catch (\Exception $e) {
            Log::error('Agent to SubAgent Demotion Failed', ['agent_id' => $agentId, 'error' => $e->getMessage()]);
            return response()->json(['message' => 'Level down failed!', 'error' => $e->getMessage()], 500);
        }
    }

    /* ═══════════════════════════════════════════════════════════
     |  DEMOTIONS  (Level Down) — Admin-based endpoints
     |  NOTE: Sab admin_id se kaam karte hain — recordId nahi
     ═══════════════════════════════════════════════════════════ */

    /* Any role → Management */
    public function toManagement(Request $request, $adminId)
    {
        $admin = Admin::findOrFail($adminId);

        $request->validate([
            'mobile' => 'required|string|max:15',
            'city' => 'required|string|max:255',
        ]);

        if (DB::table('managements')->where('mobile', $request->mobile)->whereNull('deleted_at')->exists()) {
            return response()->json(['message' => 'Ye mobile number Management me already exist karta hai.'], 422);
        }

        try {
            return DB::transaction(function () use ($admin, $request) {
                foreach ($admin->adminRoles as $pivot) {
                    $this->markRecordInactive($pivot->role_record_type, $pivot->role_record_id);
                }

                // Get old code from current role record
                $oldCode = null;
                foreach ($admin->adminRoles as $pivot) {
                    $rec = $pivot->roleRecord();
                    if ($rec) {
                        $oldCode = match($pivot->role_record_type) {
                            'Management' => $rec->management_code ?? null,
                            'FieldMaster' => $rec->fm_code ?? null,
                            'Agent' => $rec->agent_code ?? null,
                            'SubAgent' => $rec->sub_agent_code ?? null,
                            default => null,
                        };
                        if ($oldCode) break;
                    }
                }

                Management::$skipAdminSync = true;
                $management = Management::create([
                    'management_code' => $oldCode ?? $this->nextCode(Management::class, 'management_code', 'MGT'),
                    'name' => $admin->name,
                    'mobile' => $request->mobile,
                    'city' => $request->city,
                    'address' => $request->address ?? null,
                    'commission' => $request->commission ?? 0,
                    'is_active' => true,
                    'user_id' => $admin->id,
                ]);
                Management::$skipAdminSync = false;

                DB::table('admin_roles')->where('admin_id', $admin->id)->delete();
                DB::table('admin_roles')->insert([
                    'admin_id' => $admin->id,
                    'role_id' => 3,
                    'role_record_id' => $management->id,
                    'role_record_type' => 'Management',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                $admin->update(['role_id' => 3, 'phone' => $request->mobile]);

                return response()->json(['message' => 'Converted to Management successfully.', 'management' => $management]);
            });
        } catch (\Exception $e) {
            Log::error('To Management Failed', ['admin_id' => $adminId, 'error' => $e->getMessage()]);
            return response()->json(['message' => 'Conversion failed!', 'error' => $e->getMessage()], 500);
        }
    }

    /* Any role → Field Master */
    public function toFieldMaster(Request $request, $adminId)
    {
        $admin = Admin::findOrFail($adminId);

        $request->validate([
            'phone' => 'required|string|max:15',
        ]);

        try {
            return DB::transaction(function () use ($admin, $request) {
                foreach ($admin->adminRoles as $pivot) {
                    $this->markRecordInactive($pivot->role_record_type, $pivot->role_record_id);
                }

                // Get old code from current role record
                $oldCode = null;
                foreach ($admin->adminRoles as $pivot) {
                    $rec = $pivot->roleRecord();
                    if ($rec) {
                        $oldCode = match($pivot->role_record_type) {
                            'Management' => $rec->management_code ?? null,
                            'FieldMaster' => $rec->fm_code ?? null,
                            'Agent' => $rec->agent_code ?? null,
                            'SubAgent' => $rec->sub_agent_code ?? null,
                            default => null,
                        };
                        if ($oldCode) break;
                    }
                }

                FieldMaster::$skipAdminSync = true;
                $fm = FieldMaster::create([
                    'fm_code' => $oldCode ?? $this->nextCode(FieldMaster::class, 'fm_code', 'FM'),
                    'management_id' => null,
                    'name' => $admin->name,
                    'phone' => $request->phone,
                    'village' => $request->village ?? null,
                    'address' => $request->address ?? null,
                    'commission' => $request->commission_rate ?? 0,
                    'is_active' => true,
                    'user_id' => $admin->id,
                ]);
                FieldMaster::$skipAdminSync = false;

                DB::table('admin_roles')->where('admin_id', $admin->id)->delete();
                DB::table('admin_roles')->insert([
                    'admin_id' => $admin->id,
                    'role_id' => 4,
                    'role_record_id' => $fm->id,
                    'role_record_type' => 'FieldMaster',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                $admin->update(['role_id' => 4, 'phone' => $request->phone]);

                return response()->json(['message' => 'Converted to Field Master successfully.', 'field_master' => $fm]);
            });
        } catch (\Exception $e) {
            Log::error('To FieldMaster Failed', ['admin_id' => $adminId, 'error' => $e->getMessage()]);
            return response()->json(['message' => 'Conversion failed!', 'error' => $e->getMessage()], 500);
        }
    }

    /* Any role → Agent */
    public function toAgent(Request $request, $adminId)
    {
        $admin = Admin::findOrFail($adminId);

        $request->validate([
            'phone' => 'required|string|max:15',
            'field_master_id' => 'required|exists:field_masters,id',
        ]);

        try {
            return DB::transaction(function () use ($admin, $request) {
                foreach ($admin->adminRoles as $pivot) {
                    $this->markRecordInactive($pivot->role_record_type, $pivot->role_record_id);
                }

                // Get old code from current role record
                $oldCode = null;
                foreach ($admin->adminRoles as $pivot) {
                    $rec = $pivot->roleRecord();
                    if ($rec) {
                        $oldCode = match($pivot->role_record_type) {
                            'Management' => $rec->management_code ?? null,
                            'FieldMaster' => $rec->fm_code ?? null,
                            'Agent' => $rec->agent_code ?? null,
                            'SubAgent' => $rec->sub_agent_code ?? null,
                            default => null,
                        };
                        if ($oldCode) break;
                    }
                }

                Agent::$skipAdminSync = true;
                $agent = Agent::create([
                    'agent_code' => $oldCode ?? $this->nextCode(Agent::class, 'agent_code', 'AGT'),
                    'field_master_id' => $request->field_master_id,
                    'name' => $admin->name,
                    'phone' => $request->phone,
                    'village' => $request->village ?? null,
                    'address' => $request->address ?? null,
                    'commission' => $request->commission_rate ?? 0,
                    'is_active' => true,
                    'user_id' => $admin->id,
                ]);
                Agent::$skipAdminSync = false;

                DB::table('admin_roles')->where('admin_id', $admin->id)->delete();
                DB::table('admin_roles')->insert([
                    'admin_id' => $admin->id,
                    'role_id' => 5,
                    'role_record_id' => $agent->id,
                    'role_record_type' => 'Agent',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                $admin->update(['role_id' => 5, 'phone' => $request->phone]);

                return response()->json(['message' => 'Converted to Agent successfully.', 'agent' => $agent]);
            });
        } catch (\Exception $e) {
            Log::error('To Agent Failed', ['admin_id' => $adminId, 'error' => $e->getMessage()]);
            return response()->json(['message' => 'Conversion failed!', 'error' => $e->getMessage()], 500);
        }
    }

    /* Any role → Sub Agent */
    public function toSubAgent(Request $request, $adminId)
    {
        $admin = Admin::findOrFail($adminId);

        $request->validate([
            'phone' => 'required|string|max:15',
            'agent_id' => 'required|exists:agents,id',
        ]);

        try {
            return DB::transaction(function () use ($admin, $request) {
                foreach ($admin->adminRoles as $pivot) {
                    $this->markRecordInactive($pivot->role_record_type, $pivot->role_record_id);
                }

                // Get old code from current role record
                $oldCode = null;
                foreach ($admin->adminRoles as $pivot) {
                    $rec = $pivot->roleRecord();
                    if ($rec) {
                        $oldCode = match($pivot->role_record_type) {
                            'Management' => $rec->management_code ?? null,
                            'FieldMaster' => $rec->fm_code ?? null,
                            'Agent' => $rec->agent_code ?? null,
                            'SubAgent' => $rec->sub_agent_code ?? null,
                            default => null,
                        };
                        if ($oldCode) break;
                    }
                }

                SubAgent::$skipAdminSync = true;
                $subAgent = SubAgent::create([
                    'sub_agent_code' => $oldCode ?? $this->nextCode(SubAgent::class, 'sub_agent_code', 'SA'),
                    'agent_id' => $request->agent_id,
                    'name' => $admin->name,
                    'phone' => $request->phone,
                    'village' => $request->village ?? null,
                    'address' => $request->address ?? null,
                    'commission' => $request->commission_rate ?? 0,
                    'is_active' => true,
                    'user_id' => $admin->id,
                ]);
                SubAgent::$skipAdminSync = false;

                DB::table('admin_roles')->where('admin_id', $admin->id)->delete();
                DB::table('admin_roles')->insert([
                    'admin_id' => $admin->id,
                    'role_id' => 6,
                    'role_record_id' => $subAgent->id,
                    'role_record_type' => 'SubAgent',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                $admin->update(['role_id' => 6, 'phone' => $request->phone]);

                return response()->json(['message' => 'Converted to Sub Agent successfully.', 'sub_agent' => $subAgent]);
            });
        } catch (\Exception $e) {
            Log::error('To SubAgent Failed', ['admin_id' => $adminId, 'error' => $e->getMessage()]);
            return response()->json(['message' => 'Conversion failed!', 'error' => $e->getMessage()], 500);
        }
    }

    /* Any role → Staff (role_id = 2) */
    public function toStaff(Request $request, $adminId)
    {
        $admin = Admin::findOrFail($adminId);

        try {
            return DB::transaction(function () use ($admin) {
                foreach ($admin->adminRoles as $pivot) {
                    $this->markRecordInactive($pivot->role_record_type, $pivot->role_record_id);
                }

                DB::table('admin_roles')->where('admin_id', $admin->id)->delete();
                DB::table('admin_roles')->insert([
                    'admin_id' => $admin->id,
                    'role_id' => 2,
                    'role_record_id' => 0,
                    'role_record_type' => '',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
                $admin->update(['role_id' => 2]);

                return response()->json(['message' => 'Converted to Staff successfully.']);
            });
        } catch (\Exception $e) {
            Log::error('To Staff Failed', ['admin_id' => $adminId, 'error' => $e->getMessage()]);
            return response()->json(['message' => 'Conversion failed!', 'error' => $e->getMessage()], 500);
        }
    }

    /* Any role → Super Admin (role_id = 1) */
    public function toSuperAdmin(Request $request, $adminId)
    {
        $admin = Admin::findOrFail($adminId);

        try {
            return DB::transaction(function () use ($admin) {
                foreach ($admin->adminRoles as $pivot) {
                    $this->markRecordInactive($pivot->role_record_type, $pivot->role_record_id);
                }

                DB::table('admin_roles')->where('admin_id', $admin->id)->delete();
                DB::table('admin_roles')->insert([
                    'admin_id' => $admin->id,
                    'role_id' => 1,
                    'role_record_id' => 0,
                    'role_record_type' => '',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
                $admin->update(['role_id' => 1]);

                return response()->json(['message' => 'Converted to Super Admin successfully.']);
            });
        } catch (\Exception $e) {
            Log::error('To SuperAdmin Failed', ['admin_id' => $adminId, 'error' => $e->getMessage()]);
            return response()->json(['message' => 'Conversion failed!', 'error' => $e->getMessage()], 500);
        }
    }

    /* ═══════════════════════════════════════════════════════════
     |  UTILITY
     ═══════════════════════════════════════════════════════════ */

    public function fixPromotionData()
    {
        $fixed = 0;
        $fms = FieldMaster::withoutGlobalScope('not_promoted')
            ->where('is_promoted', true)->whereNotNull('promoted_to_management_id')->get();

        foreach ($fms as $fm) {
            Management::where('id', $fm->promoted_to_management_id)
                ->where(function ($q) use ($fm) {
                    $q->whereNull('promoted_from_id')->orWhere('promoted_from_id', '!=', $fm->id);
                })
                ->update(['promoted_from_type' => 'FieldMaster', 'promoted_from_id' => $fm->id]);
            $fixed++;
        }

        return response()->json(['message' => "Fixed {$fixed} records."]);
    }

    /* Mark a role record inactive/promoted */
    private function markRecordInactive(string $type, ?int $recordId): void
    {
        if (!$recordId)
            return;

        $map = [
            'Management' => Management::class,
            'FieldMaster' => FieldMaster::class,
            'Agent' => Agent::class,
            'SubAgent' => SubAgent::class,
        ];

        $modelClass = $map[$type] ?? null;
        if (!$modelClass)
            return;

        $query = in_array($type, ['FieldMaster', 'Agent', 'SubAgent'])
            ? $modelClass::withoutGlobalScope('not_promoted')->withTrashed()
            : $modelClass::withTrashed();

        $record = $query->find($recordId);
        if (!$record)
            return;

        $modelClass::$skipAdminSync = true;
        $type === 'Management'
            ? $record->update(['is_active' => false])
            : $record->update(['is_promoted' => true]);
        $modelClass::$skipAdminSync = false;
    }

    /* Next unique code generator */
    private function nextCode(string $model, string $column, string $prefix): string
    {
        $last = $model::withoutGlobalScope('not_promoted')->withTrashed()->max($column);
        $num = $last ? (int) substr($last, strlen($prefix)) : 0;
        return $prefix . str_pad($num + 1, 3, '0', STR_PAD_LEFT);
    }
}