<?php

namespace App\Http\Controllers;

use App\Models\Registration;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class OTPController extends Controller
{
    public function sendOtp(Request $request)
    {
        $request->validate([
            'email'   => ['required', 'email'],
            'purpose' => ['nullable', 'in:forgot_password,login,verification'],
        ]);

        try {
            $purpose = $request->input('purpose', 'forgot_password');

            $user = Registration::where('email', $request->email)->first();

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not found with this email.'
                ], 404);
            }

            if ($purpose === 'login' && $user->status !== 'paid') {
                return response()->json([
                    'success' => false,
                    'message' => 'Your membership is pending approval. OTP login is not allowed yet.'
                ], 403);
            }

            $otp = (string) random_int(100000, 999999);
            $expiresAt = Carbon::now()->addMinutes(10);

            $user->otp_code = Hash::make($otp);
            $user->otp_expires_at = $expiresAt;
            $user->save();

            try {
                Mail::raw(
                    "Your OTP is: {$otp}. It will expire in 10 minutes.",
                    function ($message) use ($user, $purpose) {
                        $subject = match ($purpose) {
                            'login'        => 'Your Login OTP',
                            'verification' => 'Your Verification OTP',
                            default        => 'Your Password Reset OTP',
                        };

                        $message->to($user->email)->subject($subject);
                    }
                );
            } catch (\Exception $mailEx) {
                Log::error("OTP Mail Error: " . $mailEx->getMessage());

                return response()->json([
                    'success' => false,
                    'message' => 'OTP generated but email sending failed.'
                ], 500);
            }

            return response()->json([
                'success'    => true,
                'message'    => 'OTP sent successfully to your email.',
                'expires_at' => $expiresAt->toISOString(),
            ], 200);
        } catch (\Exception $e) {
            Log::error("Send OTP Error: " . $e->getMessage());
            Log::error($e->getTraceAsString());

            return response()->json([
                'success' => false,
                'message' => 'Failed to send OTP. Please try again.'
            ], 500);
        }
    }

    public function verifyOtp(Request $request)
    {
        $request->validate([
            'email'    => ['required', 'email'],
            'password' => ['required', 'string', 'min:6'],
            'otp'      => ['required', 'digits:6'],
            'purpose'  => ['nullable', 'in:forgot_password,login,verification'],
            'remember' => ['sometimes', 'boolean'],
        ]);

        try {
            $purpose = $request->input('purpose', 'forgot_password');

            $user = Registration::where('email', $request->email)->first();

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not found.'
                ], 404);
            }

            if (empty($user->otp_code) || empty($user->otp_expires_at)) {
                return response()->json([
                    'success' => false,
                    'message' => 'No OTP found. Please request a new OTP.'
                ], 400);
            }

            if (Carbon::now()->greaterThan(Carbon::parse($user->otp_expires_at))) {
                $user->otp_code = null;
                $user->otp_expires_at = null;
                $user->save();

                return response()->json([
                    'success' => false,
                    'message' => 'OTP expired. Please request a new OTP.'
                ], 400);
            }

            if (!Hash::check($request->otp, $user->otp_code)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid OTP.'
                ], 400);
            }

            if ($purpose === 'login') {
                if ($user->status !== 'paid') {
                    return response()->json([
                        'success' => false,
                        'message' => 'Your membership is pending approval.',
                        'can_access' => false,
                    ], 403);
                }

                $passwordOk = Hash::check($request->password, $user->password);

                // fallback for old plain-text passwords
                if (!$passwordOk && $request->password === $user->password) {
                    $user->password = $request->password;
                    $user->save();
                    $passwordOk = true;
                }

                if (!$passwordOk) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Invalid email or password.'
                    ], 401);
                }

                $remember  = (bool) $request->input('remember', false);
                $expiresAt = $remember
                    ? Carbon::now()->addDays(14)
                    : Carbon::now()->addDay();

                if (method_exists($user, 'tokens')) {
                    $user->tokens()->delete();
                }

                $token = $user->createToken('auth_token')->plainTextToken;

                $user->login_expires_at = $expiresAt;
                $user->otp_code = null;
                $user->otp_expires_at = null;
                $user->save();

                return response()->json([
                    'success'    => true,
                    'message'    => 'OTP verified. Login successful.',
                    'token'      => $token,
                    'can_access' => true,
                    'expires_at' => $expiresAt->toISOString(),
                    'data'       => [
                        'id'             => $user->id,
                        'name'           => $user->name,
                        'surname'        => $user->surname,
                        'email'          => $user->email,
                        'mobile'         => $user->mobile,
                        'dob'            => $user->dob,
                        'gender'         => $user->gender,
                        'address'        => $user->address,
                        'state'          => $user->state,
                        'city'           => $user->city,
                        'pincode'        => $user->pincode,
                        'ciap'           => $user->ciap,
                        'status'         => $user->status,
                        'membership_id'  => $user->membership_id,
                        'invoice_number' => $user->invoice_number,
                        'created_at'     => $user->created_at,
                    ]
                ], 200);
            }

            $user->otp_code = null;
            $user->otp_expires_at = null;
            $user->save();

            return response()->json([
                'success' => true,
                'message' => 'OTP verified successfully.'
            ], 200);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed.',
                'errors'  => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            Log::error("Verify OTP Error: " . $e->getMessage());
            Log::error($e->getTraceAsString());

            return response()->json([
                'success' => false,
                'message' => 'OTP verification failed.'
            ], 500);
        }
    }

   public function resetPasswordWithOtp(Request $request)
{
    $request->validate([
        'email'    => ['required', 'email'],
        'otp'      => ['required', 'digits:6'],
        'password' => ['required', 'string', 'min:6', 'confirmed'],
    ]);

    try {
        $user = Registration::where('email', $request->email)->first();

        if (!$user) {
            return response()->json(['success' => false, 'message' => 'User not found.'], 404);
        }

        if (empty($user->otp_code) || empty($user->otp_expires_at)) {
            return response()->json(['success' => false, 'message' => 'No OTP found. Please request a new OTP.'], 400);
        }

        if (Carbon::now()->greaterThan(Carbon::parse($user->otp_expires_at))) {
            return response()->json(['success' => false, 'message' => 'OTP expired. Please request a new OTP.'], 400);
        }

        if (!Hash::check($request->otp, $user->otp_code)) {
            return response()->json(['success' => false, 'message' => 'Invalid OTP.'], 400);
        }

        $user->password = Hash::make($request->password); // ✅ HASH it!
        $user->otp_code = null;
        $user->otp_expires_at = null;
        $user->login_expires_at = null;

        if (method_exists($user, 'tokens')) {
            $user->tokens()->delete();
        }

        $user->save();

        return response()->json(['success' => true, 'message' => 'Password reset successful. Please login.'], 200);

    } catch (\Exception $e) {
        Log::error("Reset Password OTP Error: " . $e->getMessage());
        return response()->json(['success' => false, 'message' => 'Password reset failed.'], 500);
    }
}

    public function resendOtp(Request $request)
    {
        return $this->sendOtp($request);
    }
}
