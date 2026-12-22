<?php



// namespace App\Http\Controllers\Auth;

// use App\Http\Controllers\Controller;
// use Illuminate\Http\Request;
// use Illuminate\Support\Facades\Cookie;

// class AuthController extends Controller
// {
//     /**
//      * GET /api/admin/me
//      * Returns currently authenticated admin
//      */
//     public function me(Request $request)
//     {
//         $admin = $request->user();

//         return response()->json([
//             'status' => 'success',
//             'user'   => [
//                 'id'      => $admin->id,
//                 'name'    => $admin->name,
//                 'email'   => $admin->email,
//                 'role_id' => $admin->role_id,
//                 'avatar'  => $admin->avatar
//                     ? asset('storage/' . $admin->avatar)
//                     : null,
//             ],
//         ]);
//     }


//     public function logout(Request $request)
//     {
//         $request->user()->currentAccessToken()->delete();

//         return response()->json(['status' => 'success'])
//             ->withCookie(Cookie::forget('admin_token'))
//             ->withCookie(Cookie::forget('admin_user'));
//     }
// }


namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Admin;
use App\Models\AdminRole;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cookie;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    
public function login(Request $request)
{
    $request->validate([
        'email' => 'required|email',
        'password' => 'required',
    ]);

    $admin = Admin::where(
        'email',
        $request->email
    )->first();

    if (
        !$admin ||
        !Hash::check(
            $request->password,
            $admin->password
        )
    ) {

        return response()->json([
            'status' => 'error',
            'message' =>
                'Invalid email or password.',
        ], 401);
    }

    /*
    |--------------------------------------------------------------------------
    | GOOGLE 2FA FLOW
    |--------------------------------------------------------------------------
    */

    // 2FA already enabled
    if ($admin->two_factor_enabled) {

        return response()->json([

            'step' => 'otp_required',

            'admin_id' => $admin->id,

        ]);
    }

    // 2FA not setup yet
    return response()->json([

        'step' => '2fa_setup_required',

        'admin_id' => $admin->id,

    ]);


    // Roles (ordered by highest hierarchy role first)
    $roles = $admin
        ->adminRoles()
        ->orderBy('role_id', 'asc')
        ->get()
        ->map(fn($r) => [
            'role_id' =>
                (int) $r->role_id,

            'role_record_id' =>
                $r->role_record_id,

            'role_record_type' =>
                $r->role_record_type,
        ])->values();

    $primaryRoleId =
        $roles->count() > 0
            ? (int) $roles
                ->pluck('role_id')
                ->min()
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

    // Delete old tokens
    $admin->tokens()->delete();

    // Create token
    $token = $admin
        ->createToken('auth_token')
        ->plainTextToken;

    $cookieMinutes =
        60 * 24 * 7;

    // User Cookie
    $userCookie = Cookie::make(
        'admin_user',

        json_encode([

            'id' => $admin->id,

            'name' => $admin->name,

            'email' => $admin->email,

            'role_id' =>
                $primaryRoleId,

            'avatar' =>
                $admin->avatar
                    ? asset(
                        'storage/' .
                        $admin->avatar
                    )
                    : null,
        ]),

        $cookieMinutes,

        '/',

        null,

        false,

        false,

        false,

        'Lax'
    );

    // Roles Cookie
    $rolesCookie = Cookie::make(
        'admin_roles',

        json_encode($roles),

        $cookieMinutes,

        '/',

        null,

        false,

        false,

        false,

        'Lax'
    );

    // Token Cookie
    $tokenCookie = Cookie::make(
        'admin_token',

        $token,

        $cookieMinutes,

        '/',

        null,

        false,

        true,

        false,

        'Lax'
    );

    return response()->json([

        'status' => 'success',

        'role_id' =>
            $primaryRoleId,

        'roles' => $roles,

        'token' => $token,

        'user' => [

            'id' => $admin->id,

            'name' => $admin->name,

            'email' => $admin->email,

            'role_id' => $primaryRoleId,

            'avatar' =>
                $admin->avatar
                    ? asset(
                        'storage/' .
                        $admin->avatar
                    )
                    : null,
        ],

])
->withCookie($userCookie)
->withCookie($rolesCookie)
->withCookie($tokenCookie);
}
    /* ================= LOGOUT ================= */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['status' => 'success'])
            ->withCookie(Cookie::forget('admin_token'))
            ->withCookie(Cookie::forget('admin_user'))
            ->withCookie(Cookie::forget('admin_roles'));
    }
}