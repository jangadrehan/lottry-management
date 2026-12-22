<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Admin;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use PragmaRX\Google2FA\Google2FA;

class LoginController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $admin = Admin::where('email', $request->email)->first();

        if (!$admin || !Hash::check($request->password, $admin->password)) {
            return response()->json([
                'status' => 'failed',
                'message' => 'Invalid credentials',
            ], 401);
        }

        // ✅ OTP generate + DB mein save karo
        $this->saveOtp($admin);

        // ✅ Cookie banao
        $cookie = $this->otpCookie($admin->email);

        // ✅ First time — 2FA setup nahi hua
        if (!$admin->two_factor_enabled) {
            $google2fa = new Google2FA();
            $secret = $google2fa->generateSecretKey();
            $admin->update(['two_factor_secret' => $secret]);

            return response()->json([
                'status' => 'success',
                'step' => '2fa_setup_required', // ✅ frontend match
                'admin_id' => $admin->id,
            ])->withCookie($cookie); // ✅ cookie attach
        }

        // ✅ Already set up — OTP verify karo
        return response()->json([
            'status' => 'success',
            'step' => 'otp_required',           // ✅ frontend match
            'admin_id' => $admin->id,
        ])->withCookie($cookie); // ✅ cookie attach
    }

    // ─── Helpers ─────────────────────────────────────────────────────────────

    private function saveOtp(Admin $admin): void
    {
        $otp = rand(100000, 999999);

        DB::table('password_resets')->updateOrInsert(
            ['email' => $admin->email],
            [
                'otp' => Hash::make($otp),
                'expires_at' => now()->addMinutes(5),
                'created_at' => now(),
                'updated_at' => now(),
            ]
        );

        // Mail::raw(
        //     "Your login OTP is: {$otp}\n\nThis OTP is valid for 5 minutes.",
        //     function ($message) use ($admin) {
        //         $message->to($admin->email)->subject('Login OTP');
        //     }
        // );
    }

    private function otpCookie(string $email)
    {
        return cookie(
            'otp_login_email',
            $email,
            5,       // 5 minutes
            '/',
            null,
            false,   // true in production (HTTPS)
            true,    // httpOnly
            false,
            'lax'
        );
    }
}



// +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++




// namespace App\Http\Controllers\Auth;

// use App\Http\Controllers\Controller;
// use Illuminate\Http\Request;
// use App\Models\User;
// use Illuminate\Support\Facades\Hash;
// use Illuminate\Support\Facades\DB;
// use Illuminate\Support\Facades\Http;
// use Kreait\Firebase\Factory;
// use Kreait\Firebase\Auth as FirebaseAuth;

// class CatalogLoginController extends Controller
// {
//     // ─── Step 1: Mobile → Send OTP ───────────────────────────────────────────
//     public function login(Request $request)
//     {
//         $request->validate([
//             'mobile' => 'required|digits:10|regex:/^[6-9]\d{9}$/',
//         ], [
//             'mobile.regex' => 'Enter a valid 10-digit Indian mobile number.',
//         ]);

//         $mobile = $request->mobile;

//         // ✅ Find or create user by mobile
//         $user = User::firstOrCreate(
//             ['mobile' => $mobile],
//             [
//                 'name'   => 'User' . substr($mobile, -4), // default name
//                 'mobile' => $mobile,
//             ]
//         );

//         // ✅ Soft delete / deactivated check
//         if ($user->trashed()) {
//             return response()->json([
//                 'status'  => 'failed',
//                 'message' => 'Your account has been deactivated. Please contact support.',
//             ], 403);
//         }

//         // ✅ Rate limit: 1 OTP per 60 seconds
//         $existing = DB::table('otp_verifications')
//             ->where('mobile', $mobile)
//             ->first();

//         if ($existing && now()->diffInSeconds($existing->created_at) < 60) {
//             $wait = 60 - now()->diffInSeconds($existing->created_at);
//             return response()->json([
//                 'status'  => 'failed',
//                 'message' => "Please wait {$wait} seconds before requesting another OTP.",
//             ], 429);
//         }

//         // ✅ Generate OTP
//         $otp = rand(100000, 999999);

//         // ✅ Save to DB
//         DB::table('otp_verifications')->updateOrInsert(
//             ['mobile' => $mobile],
//             [
//                 'otp'        => Hash::make((string) $otp),
//                 'expires_at' => now()->addMinutes(5),
//                 'created_at' => now(),
//                 'updated_at' => now(),
//             ]
//         );

//         // ✅ Send SMS (plug in your SMS provider here)
//         $this->sendSms($mobile, $otp);

//         return response()->json([
//             'status'  => 'success',
//             'message' => 'OTP sent successfully.',
//             // ⚠️  Remove otp from response in production!
//             // Only for development/testing:
//             'otp'     => app()->isLocal() ? $otp : null,
//         ]);
//     }

//     // ─── Step 2: Verify OTP → Return Token ───────────────────────────────────
//     public function verifyOtp(Request $request)
//     {
//         $request->validate([
//             'mobile' => 'required|digits:10',
//             'otp'    => 'required|digits:6',
//         ]);

//         $mobile = $request->mobile;

//         $user = User::where('mobile', $mobile)->first();

//         if (!$user) {
//             return response()->json([
//                 'status'  => 'failed',
//                 'message' => 'Mobile number not registered.',
//             ], 404);
//         }

//         if ($user->trashed()) {
//             return response()->json([
//                 'status'  => 'failed',
//                 'message' => 'Your account has been deactivated.',
//             ], 403);
//         }

//         // ✅ Fetch OTP record
//         $record = DB::table('otp_verifications')
//             ->where('mobile', $mobile)
//             ->first();

//         if (!$record) {
//             return response()->json([
//                 'status'  => 'failed',
//                 'message' => 'OTP not found. Please request a new one.',
//             ], 422);
//         }

//         // ✅ Expiry check
//         if (now()->isAfter($record->expires_at)) {
//             DB::table('otp_verifications')->where('mobile', $mobile)->delete();
//             return response()->json([
//                 'status'  => 'failed',
//                 'message' => 'OTP has expired. Please request a new one.',
//             ], 422);
//         }

//         // ✅ OTP match
//         if (!Hash::check($request->otp, $record->otp)) {
//             return response()->json([
//                 'status'  => 'failed',
//                 'message' => 'Invalid OTP. Please try again.',
//             ], 422);
//         }

//         // ✅ OTP used → delete
//         DB::table('otp_verifications')->where('mobile', $mobile)->delete();

//         // ✅ Mark mobile as verified
//         $user->update(['mobile_verified_at' => now()]);

//         // ✅ Sanctum token
//         $token = $user->createToken('customer-token')->plainTextToken;

//         return response()->json([
//             'status' => 'success',
//             'token'  => $token,
//             'user'   => [
//                 'id'     => $user->id,
//                 'name'   => $user->name,
//                 'mobile' => $user->mobile,
//                 'email'  => $user->email,
//             ],
//         ]);
//     }

//     // ─── Google Login ─────────────────────────────────────────────────────────
//     public function googleLogin(Request $request)
//     {
//         $request->validate([
//             'idToken' => 'required|string',
//         ]);

//         try {
//             // ✅ Verify Firebase idToken
//             $firebase = (new Factory)
//                 ->withServiceAccount(storage_path('app/firebase/service-account.json'))
//                 ->createAuth();

//             $verifiedToken = $firebase->verifyIdToken($request->idToken);
//             $uid           = $verifiedToken->claims()->get('sub');
//             $email         = $verifiedToken->claims()->get('email');
//             $name          = $verifiedToken->claims()->get('name') ?? 'User';
//             $photo         = $verifiedToken->claims()->get('picture') ?? null;

//         } catch (\Exception $e) {
//             return response()->json([
//                 'status'  => 'failed',
//                 'message' => 'Invalid Google token. Please try again.',
//             ], 401);
//         }

//         if (!$email) {
//             return response()->json([
//                 'status'  => 'failed',
//                 'message' => 'Google account has no email. Please use another login method.',
//             ], 422);
//         }

//         // ✅ Find or create user by email
//         $user = User::withTrashed()->where('email', $email)->first();

//         if ($user && $user->trashed()) {
//             return response()->json([
//                 'status'  => 'failed',
//                 'message' => 'Your account has been deactivated. Please contact support.',
//             ], 403);
//         }

//         $user = User::firstOrCreate(
//             ['email' => $email],
//             [
//                 'name'              => $name,
//                 'email'             => $email,
//                 'firebase_uid'      => $uid,
//                 'profile_photo_url' => $photo,
//                 'email_verified_at' => now(), // Google = already verified
//             ]
//         );

//         // ✅ Update firebase_uid if missing
//         if (!$user->firebase_uid) {
//             $user->update(['firebase_uid' => $uid]);
//         }

//         $token = $user->createToken('customer-token')->plainTextToken;

//         return response()->json([
//             'status' => 'success',
//             'token'  => $token,
//             'user'   => [
//                 'id'     => $user->id,
//                 'name'   => $user->name,
//                 'mobile' => $user->mobile,
//                 'email'  => $user->email,
//             ],
//         ]);
//     }

//     // ─── Logout ───────────────────────────────────────────────────────────────
//     public function logout(Request $request)
//     {
//         $request->user()->currentAccessToken()->delete();

//         return response()->json([
//             'status'  => 'success',
//             'message' => 'Logged out successfully.',
//         ]);
//     }

//     // ─── Get Authenticated User ───────────────────────────────────────────────
//     public function me(Request $request)
//     {
//         return response()->json([
//             'status' => 'success',
//             'user'   => $request->user(),
//         ]);
//     }

//     // ─── SMS Helper ───────────────────────────────────────────────────────────
//     private function sendSms(string $mobile, int $otp): void
//     {
//         // ── Option A: Fast2SMS (popular in India, free tier available) ──────
//         // Http::withHeaders(['authorization' => env('FAST2SMS_API_KEY')])
//         //     ->post('https://www.fast2sms.com/dev/bulkV2', [
//         //         'route'        => 'otp',
//         //         'variables_values' => $otp,
//         //         'flash'        => 0,
//         //         'numbers'      => $mobile,
//         //     ]);

//         // ── Option B: Twilio ─────────────────────────────────────────────────
//         // $twilio = new \Twilio\Rest\Client(env('TWILIO_SID'), env('TWILIO_TOKEN'));
//         // $twilio->messages->create('+91' . $mobile, [
//         //     'from' => env('TWILIO_FROM'),
//         //     'body' => "Your Maahee Nursery OTP is: {$otp}. Valid for 5 minutes.",
//         // ]);

//         // ── Option C: Log for local dev ──────────────────────────────────────
//         \Log::info("OTP for {$mobile}: {$otp}");
//     }
// }