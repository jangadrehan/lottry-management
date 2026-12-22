<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Admin;
use App\Models\Management;
use App\Models\FieldMaster;
use App\Models\Agent;
use App\Models\SubAgent;
use App\Models\Customer;
use App\Http\Resources\ManagementResource;
use App\Traits\FindOrCreateAdmin;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class ManagementController extends Controller
{
    use FindOrCreateAdmin;

    /* ── INDEX ── */
    public function index(Request $request)
    {
        $records = $request->boolean('trashed')
            ? Management::onlyTrashed()->latest()->get()
            : Management::latest()->get();

        return ManagementResource::collection($records);
    }
    // manually code enter done 
    /* ── STORE ── */
    public function store(Request $request)
    {
        $request->validate([
            'management_code' => 'required|string|max:50|unique:managements,management_code',
            'name' => 'required|string|max:255',
            'mobile' => 'required|string|max:15|unique:managements,mobile',
            'city' => 'required|string|max:255',
            'address' => 'nullable|string|max:500',
            'commission' => 'nullable|numeric|min:0',
            'photo' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
            'is_active' => 'boolean',
            // 'email' => 'nullable|email',
            // 'password' => 'nullable|min:6',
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
                $photoPath = $request->file('photo')->store('managements', 'public');
            }

            // $count = Management::withTrashed()->count() + 1;
            // $code = 'MGT' . str_pad($count, 3, '0', STR_PAD_LEFT);
            // $lastCode = Management::withTrashed()->max('management_code');
            // $lastNum = $lastCode ? (int) substr($lastCode, 3) : 0;
            // $code = 'MGT' . str_pad($lastNum + 1, 3, '0', STR_PAD_LEFT);

            $management = Management::create([
                'management_code' => $request->management_code,
                'name' => $request->name,
                'mobile' => $request->mobile,
                'city' => $request->city,
                'address' => $request->address ?? null,
                'commission' => $request->commission ?? 0,
                'photo' => $photoPath,
                'is_active' => $request->boolean('is_active', true),
            ]);

            $admin = $this->findOrCreateAdminWithRole(
                name: $request->name,
                email: $request->email,
                password: $request->password,
                roleId: 3,
                roleRecordId: $management->id,
                roleRecordType: 'Management'
            );

            Management::$skipAdminSync = true;
            $management->update(['user_id' => $admin->id]);
            Management::$skipAdminSync = false;

            return response()->json([
                'message' => 'Management created successfully.',
                'data' => new ManagementResource($management->fresh()),
            ], 201);
        });
    }

    /* ── SHOW ── */
    public function show(string $id)
    {
        $management = Management::withTrashed()->findOrFail($id);
        return response()->json(['data' => new ManagementResource($management)]);
    }

    /* ── UPDATE (fully synced with Admin) ── */
    public function update(Request $request, Management $management)
    {
        $request->validate([
            'management_code' => [
                'required',
                'string',
                'max:50',
                Rule::unique('managements', 'management_code')->ignore($management->id),
            ],
            'name' => 'required|string|max:255',
            'mobile' => [
                'required',
                'string',
                'max:15',
                Rule::unique('managements', 'mobile')->ignore($management->id),
            ],
            'city' => 'required|string|max:255',
            'address' => 'nullable|string|max:500',
            'commission' => 'nullable|numeric|min:0',
            'photo' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
            'is_active' => 'boolean',

            // Sync with Admin
            // 'email' => [
            //     'nullable',
            //     'email',
            //     Rule::unique('admin', 'email')->ignore($management->admin?->id),
            // ],
            // 'password' => 'nullable|min:6',
        ]);

        // Update Management record
        $management->management_code = $request->management_code;
        $management->name = $request->name;
        $management->mobile = $request->mobile;
        $management->city = $request->city;
        $management->address = $request->address;
        $management->commission = $request->commission ?? $management->commission;
        $management->is_active = $request->boolean('is_active', $management->is_active);

        if ($request->hasFile('photo')) {
            if ($management->photo) {
                Storage::disk('public')->delete($management->photo);
            }
            $management->photo = $request->file('photo')->store('managements', 'public');
        }

        $management->save();

        // Sync with associated Admin
        if ($management->admin) {
            Management::$skipAdminSync = true;
            $admin = $management->admin;
            $admin->name = $request->name;
            $admin->email = $request->email;
            if ($request->filled('password')) {
                $admin->password = Hash::make($request->password);
            }
            $admin->save();
            Management::$skipAdminSync = false;
        }

        return response()->json([
            'message' => 'Management record updated successfully.',
            'data' => new ManagementResource($management),
        ]);
    }

    /* ── SOFT DELETE (synced with Admin) ── */
    public function destroy(Management $management)
    {
        DB::transaction(function () use ($management) {
            Management::$skipAdminSync = true;

            if ($management->user_id) {
                $admin = Admin::find($management->user_id);
                if ($admin) {
                    $admin->tokens()->delete();
                    $admin->delete();
                }
            }

            $management->delete();

            Management::$skipAdminSync = false;
        });

        return response()->json(['message' => 'Management record deleted successfully.']);
    }

    /* ── RESTORE (synced with Admin) ── */
    public function restore(string $id)
    {
        $management = Management::onlyTrashed()->findOrFail($id);

        DB::transaction(function () use ($management) {
            Management::$skipAdminSync = true;

            $management->restore();

            if ($management->user_id) {
                $admin = Admin::onlyTrashed()->find($management->user_id);
                if ($admin) {
                    $admin->restore();
                }
            }

            Management::$skipAdminSync = false;
        });

        return response()->json([
            'message' => 'Management record restored successfully.',
            'data' => new ManagementResource($management),
        ]);
    }

    /* ── FORCE DELETE (full cascade, same as AdminController) ── */
    public function forceDelete(string $id)
    {
        $management = Management::onlyTrashed()->findOrFail($id);

        DB::transaction(function () use ($management) {
            Management::$skipAdminSync = true;
            FieldMaster::$skipAdminSync = true;
            Agent::$skipAdminSync = true;
            SubAgent::$skipAdminSync = true;

            // Delete management photo
            if ($management->photo) {
                Storage::disk('public')->delete($management->photo);
            }

            // Cascade: FieldMasters → Agents → SubAgents → Customers
            foreach (FieldMaster::withTrashed()->where('management_id', $management->id)->get() as $fm) {
                foreach (Agent::withTrashed()->where('field_master_id', $fm->id)->get() as $agent) {
                    foreach (SubAgent::withTrashed()->where('agent_id', $agent->id)->get() as $subAgent) {
                        Customer::withTrashed()->where('sub_agent_id', $subAgent->id)->forceDelete();
                        $subAgent->forceDelete();
                    }
                    $agent->forceDelete();
                }
                $fm->forceDelete();
            }

            // Force delete the associated admin + their role pivots
            if ($management->user_id) {
                $admin = Admin::withTrashed()->find($management->user_id);
                if ($admin) {
                    $admin->tokens()->delete();
                    $admin->adminRoles()->forceDelete();
                    $admin->forceDelete();
                }
            }

            $management->forceDelete();

            Management::$skipAdminSync = false;
            FieldMaster::$skipAdminSync = false;
            Agent::$skipAdminSync = false;
            SubAgent::$skipAdminSync = false;
        });

        return response()->json(['message' => 'Management record permanently deleted.']);
    }
}