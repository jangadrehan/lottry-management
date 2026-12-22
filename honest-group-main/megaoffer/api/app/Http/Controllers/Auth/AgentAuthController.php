<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cookie;
use Illuminate\Support\Facades\Hash;
use App\Models\Admin;

class AgentAuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'phone'    => 'required',
            'password' => 'nullable|string',
        ]);

        // ── 1. Normalize: strip everything except digits ──────────────────
        $digits = preg_replace('/\D/', '', $request->phone); // e.g. "7490082668"

        // Strip leading country code (91) only if 12 digits (91 + 10)
        if (strlen($digits) === 12 && str_starts_with($digits, '91')) {
            $digits = substr($digits, 2); // → "7490082668"
        }

        // ── 2. Find admin – match last 10 digits in any stored format ─────
        // Works for: 7490082668 | +917490082668 | 917490082668 | +91-7490082668
        $admin = Admin::where(function ($q) use ($digits) {
            $q->where('phone', $digits)
              ->orWhere('phone', '+91' . $digits)
              ->orWhere('phone', '91'  . $digits)
              ->orWhere('phone', 'LIKE', '%' . $digits);
        })->first();

        if (! $admin) {
            \Log::warning('AgentLogin: no admin found for digits=' . $digits . ' | raw_request=' . $request->phone);
            return response()->json([
                'status'  => 'error',
                'message' => 'Mobile number not registered. (searched: ' . $digits . ')',
            ], 401);
        }

        \Log::info('AgentLogin: matched admin id=' . $admin->id . ' phone_in_db=' . $admin->phone);

        // ── 3. Password check (only when provided) ────────────────────────
        if ($request->filled('password')) {
            if (! Hash::check($request->password, $admin->password)) {
                return response()->json([
                    'status'  => 'error',
                    'message' => 'Invalid password.',
                ], 401);
            }
        }

        // ── 4. Load roles (ordered by highest hierarchy role first) ──────
        $roles = $admin->adminRoles()->orderBy('role_id', 'asc')->get()->map(fn($r) => [
            'role_id'          => (int) $r->role_id,
            'role_record_id'   => $r->role_record_id,
            'role_record_type' => $r->role_record_type,
        ])->values();

        $primaryRoleId = $roles->count() > 0
            ? (int) $roles->pluck('role_id')->min()
            : (int) ($admin->role_id ?: 6);

        // ── Check FM/SA Maintenance Mode ─────────────────────────────────
        if ($primaryRoleId === 4 && \Illuminate\Support\Facades\Cache::get('fm_maintenance_mode', false)) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Portal is under maintenance for Field Masters.',
            ], 401);
        }
        if ($primaryRoleId === 6 && \Illuminate\Support\Facades\Cache::get('sa_maintenance_mode', false)) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Portal is under maintenance for Sub Agents.',
            ], 401);
        }

        // Always sync highest role to admin table
        if ((int) $admin->role_id !== $primaryRoleId) {
            $admin->update(['role_id' => $primaryRoleId]);
        }

        // ── 5. Rotate token ───────────────────────────────────────────────
        $admin->tokens()->delete();
        $token = $admin->createToken('auth_token')->plainTextToken;

        $cookieMinutes = 60 * 24 * 7;

        $userPayload = json_encode([
            'id'      => $admin->id,
            'name'    => $admin->name,
            'email'   => $admin->email,
            'phone'   => $admin->phone,
            'role_id' => $primaryRoleId,
            'avatar'  => $admin->avatar ? asset('storage/' . $admin->avatar) : null,
        ]);

        $userCookie = Cookie::make('admin_user',  $userPayload,          $cookieMinutes, '/', null, false, false, false, 'Lax');
        $rolesCookie= Cookie::make('admin_roles', json_encode($roles),   $cookieMinutes, '/', null, false, false, false, 'Lax');
        $tokenCookie= Cookie::make('admin_token', $token,                $cookieMinutes, '/', null, false, true,  false, 'Lax');

        return response()->json([
            'status'  => 'success',
            'token'   => $token,
            'role_id' => $primaryRoleId,
            'roles'   => $roles,
            'user'    => [
                'id'      => $admin->id,
                'name'    => $admin->name,
                'email'   => $admin->email,
                'phone'   => $admin->phone,
                'role_id' => $primaryRoleId,
                'avatar'  => $admin->avatar ? asset('storage/' . $admin->avatar) : null,
            ],
        ])
        ->withCookie($userCookie)
        ->withCookie($rolesCookie)
        ->withCookie($tokenCookie);
    }

    // ── LOGOUT ────────────────────────────────────────────────────────────
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['status' => 'success'])
            ->withCookie(Cookie::forget('admin_token'))
            ->withCookie(Cookie::forget('admin_user'))
            ->withCookie(Cookie::forget('admin_roles'));
    }
}