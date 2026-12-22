<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Admin;
use PragmaRX\Google2FA\Google2FA;

class TwoFactorController extends Controller
{
    public function setup(Request $request)
    {
        $request->validate([
            'admin_id' => 'required|integer|exists:admin,id',
        ]);

        $admin = Admin::findOrFail($request->admin_id);

        $google2fa = new Google2FA();

        // ✅ Generate secret if not exists
        if (!$admin->two_factor_secret) {
            $admin->two_factor_secret = $google2fa->generateSecretKey();
            $admin->save();
        }

        // ✅ Generate QR URL
        $qrUrl = $google2fa->getQRCodeUrl(
            config('app.name'),
            $admin->email,
            $admin->two_factor_secret
        );

        // ✅ Generate image
        $qrCodeUrl =
            'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=' .
            urlencode($qrUrl);

        return response()->json([
            'qr_code' => $qrCodeUrl,
            'secret' => $admin->two_factor_secret,
        ]);
    }

    public function verify(Request $request)
    {
        $request->validate([
            'admin_id' => 'required|integer|exists:admin,id',
            'google_otp' => 'required|string|size:6',
        ]);

        $admin = Admin::findOrFail($request->admin_id);
        $google2fa = new Google2FA();

        $valid = $google2fa->verifyKey(
            $admin->two_factor_secret,
            $request->google_otp
        );

        if (!$valid) {
            return response()->json([
                'status' => 'failed',
                'message' => 'Invalid OTP code.',
            ], 401);
        }

        if (!$admin->two_factor_enabled) {
            $admin->update(['two_factor_enabled' => true]);
        }

        // ── Roles nikalo (ordered by highest hierarchy role first) ──
        $roles = $admin->adminRoles()->orderBy('role_id', 'asc')->get()->map(fn($r) => [
            'role_id' => (int) $r->role_id,
            'role_record_id' => $r->role_record_id,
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

        $token = $admin->createToken('admin-token')->plainTextToken;

        $cookieMinutes = 60 * 24 * 7; // 7 days

        // ✅ Token — httpOnly cookie (JS nahi padh sakta)
        $tokenCookie = cookie(
            'admin_token',
            $token,
            $cookieMinutes,
            '/',
            null,
            false, // true in production HTTPS
            true,  // httpOnly
            false,
            'lax'
        );

        // ✅ User info cookie — JS padh sakta hai
        $userCookie = cookie(
            'admin_user',
            json_encode([
                'id' => $admin->id,
                'name' => $admin->name,
                'email' => $admin->email,
                'phone' => $admin->phone,
                'role_id' => $primaryRoleId,
                'avatar' => $admin->avatar ? asset('storage/' . $admin->avatar) : null,
            ]),
            $cookieMinutes,
            '/',
            null,
            false,
            false, // NOT httpOnly — JS reads user info
            false,
            'lax'
        );

        // ✅ Roles cookie — JS padh sakta hai (Header.tsx use karta hai)
        $rolesCookie = cookie(
            'admin_roles',
            json_encode($roles),
            $cookieMinutes,
            '/',
            null,
            false,
            false, // NOT httpOnly
            false,
            'lax'
        );

        return response()->json([
            'status' => 'success',
            'step' => 'logged_in',
            'token' => $token,         // ← frontend localStorage mein save karega
            'roles' => $roles,         // ← frontend localStorage mein save karega
            'user' => [
                'id' => $admin->id,
                'name' => $admin->name,
                'email' => $admin->email,
                'phone' => $admin->phone,
                'role_id' => $primaryRoleId,
                'avatar' => $admin->avatar ? asset('storage/' . $admin->avatar) : null,
            ],
        ])
            ->withCookie($tokenCookie)
            ->withCookie($userCookie)
            ->withCookie($rolesCookie);
    }
}
// namespace App\Http\Controllers\Auth;

// use App\Http\Controllers\Controller;
// use Illuminate\Http\Request;
// use App\Models\Admin;
// use PragmaRX\Google2FA\Google2FA;

// class TwoFactorController extends Controller
// {
//     public function setup(Request $request)
//     {
//         $request->validate([
//             'admin_id' => 'required|integer|exists:admin,id',
//         ]);

//         $admin = Admin::findOrFail($request->admin_id);

//         $google2fa = new Google2FA();

//         // ✅ Generate secret if not exists
//         if (!$admin->two_factor_secret) {

//             $admin->two_factor_secret =
//                 $google2fa->generateSecretKey();

//             $admin->save();
//         }

//         // ✅ Generate QR URL
//         $qrUrl = $google2fa->getQRCodeUrl(
//             config('app.name'),
//             $admin->email,
//             $admin->two_factor_secret
//         );

//         // ✅ Generate image
//         $qrCodeUrl =
//             'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=' .
//             urlencode($qrUrl);

//         return response()->json([

//             'qr_code' => $qrCodeUrl,

//             'secret' => $admin->two_factor_secret,

//         ]);
//     }
//     public function verify(Request $request)
//     {
//         $request->validate([
//             'admin_id' => 'required|integer|exists:admin,id',
//             'google_otp' => 'required|string|size:6',
//         ]);

//         $admin = Admin::findOrFail($request->admin_id);
//         $google2fa = new Google2FA();

//         $valid = $google2fa->verifyKey(
//             $admin->two_factor_secret,
//             $request->google_otp
//         );

//         if (!$valid) {
//             return response()->json([
//                 'status' => 'failed',
//                 'message' => 'Invalid OTP code.',
//             ], 401);
//         }

//         if (!$admin->two_factor_enabled) {
//             $admin->update(['two_factor_enabled' => true]);
//         }

//         $token = $admin->createToken('admin-token')->plainTextToken;

//         // ✅ Token — httpOnly cookie (JS nahi padh sakta)
//         $tokenCookie = cookie(
//             'admin_token',
//             $token,
//             60 * 24 * 7,  // 7 days
//             '/',
//             null,
//             false,  // true in production HTTPS
//             true,   // httpOnly ← JS cannot read
//             false,
//             'lax'
//         );

//         // ✅ User info — regular cookie (JS padh sakta hai for display)
//         $userCookie = cookie(
//             'admin_user',
//             json_encode([
//                 'id' => $admin->id,
//                 'name' => $admin->name,
//                 'email' => $admin->email,
//                 'role_id' => $admin->role_id,
//                 'avatar' => $admin->avatar
//                     ? asset('storage/' . $admin->avatar)
//                     : null,
//             ]),
//             60 * 24 * 7,
//             '/',
//             null,
//             false,  // true in production
//             false,  // NOT httpOnly — JS reads user info
//             false,
//             'lax'
//         );

//         return response()->json([
//             'status' => 'success',
//             'user' => [
//                 'id' => $admin->id,
//                 'name' => $admin->name,
//                 'email' => $admin->email,
//                 'role_id' => $admin->role_id,
//                 'avatar' => $admin->avatar
//                     ? asset('storage/' . $admin->avatar)
//                     : null,
//             ],
//             // ❌ No token in body
//         ])->withCookie($tokenCookie)->withCookie($userCookie);
//     }
// }
