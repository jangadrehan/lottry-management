<?php


namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cookie;
use Illuminate\Support\Facades\Hash;
use App\Models\Admin;
use PragmaRX\Google2FA\Google2FA;

class VerifyOtpController extends Controller
{
    public function verify(Request $request)
    {
        $request->validate([
            // 'otp'        => 'required|digits:6',  // ❌ email nahi chahiye
            'google_otp' => 'required|digits:6',
        ]);

        // ── 1. Cookie se email lo ─────────────────────────────────────────────
        $email = $request->cookie('otp_login_email');

        if (!$email) {
            return response()->json([
                'status'  => 'failed',
                'message' => 'OTP session expired. Please login again.',
            ], 400);
        }

        // ── 2. Admin find karo ────────────────────────────────────────────────
        $admin = Admin::where('email', $email)->first();

        if (!$admin) {
            return response()->json([
                'status'  => 'failed',
                'message' => 'Admin account not found.',
            ], 404);
        }

        // ── 3. Google 2FA OTP verify ──────────────────────────────────────────
        $google2fa = new Google2FA();

        $isValid = $google2fa->verifyKey(
            $admin->two_factor_secret,
            $request->google_otp
        );

        if (!$isValid) {
            return response()->json([
                'status'  => 'failed',
                'message' => 'Invalid Google Authenticator code.',
            ], 401);
        }

        // ── 4. First time — 2FA enable mark karo ─────────────────────────────
        if (!$admin->two_factor_enabled) {
            $admin->update(['two_factor_enabled' => true]);
        }

        // ── 5. Cleanup cookie ─────────────────────────────────────────────────
        Cookie::queue(Cookie::forget('otp_login_email'));

        // ── 6. Load roles & sync highest role ─────────────────────────────────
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

        if ((int) $admin->role_id !== $primaryRoleId) {
            $admin->update(['role_id' => $primaryRoleId]);
        }

        // ── 7. Sanctum token banao ────────────────────────────────────────────
        $token = $admin->createToken('auth_token')->plainTextToken;

        $authCookie = cookie(
            'auth_token',
            $token,
            60 * 24 * 7,
            '/',
            null,
            false, // true in production
            true,  // httpOnly
            false,
            'lax'
        );

        return response()->json([
            'status'  => 'success',
            'token'   => $token,
            'role_id' => $primaryRoleId,
            'roles'   => $roles,
            'user'    => [
                'id'      => $admin->id,
                'name'    => $admin->name,
                'email'   => $admin->email,
                'role_id' => $primaryRoleId,
                'avatar'  => $admin->avatar
                    ? asset('storage/' . $admin->avatar)
                    : null,
            ],
        ])->withCookie($authCookie);
    }
}

