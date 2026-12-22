<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use App\Models\Registration;
use Carbon\Carbon;

class LoginController extends Controller
{
    // ================= LOGIN =================
    public function login(Request $request)
    {
        $request->validate([
            'email'    => ['required', 'email'],
            'password' => ['required', 'string', 'min:6'],
            'remember' => ['sometimes', 'boolean'],
        ]);

        try {
            $user = Registration::where('email', $request->email)->first();

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid email or password'
                ], 401);
            }

            $passwordOk = Hash::check($request->password, $user->password);

            if (!$passwordOk && $request->password === $user->password) {
                $user->password = Hash::make($request->password);
                $user->save();
                $passwordOk = true;
            }

            if (!$passwordOk) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid email or password'
                ], 401);
            }

            if ($user->status !== 'paid') {
                return response()->json([
                    'success'    => false,
                    'message'    => 'Your membership is pending approval.',
                    'can_access' => false
                ], 403);
            }

            $remember  = (bool) $request->input('remember', false);
            $expiresAt = $remember
                ? Carbon::now()->addDays(14)
                : Carbon::now()->addDay();

            $user->login_expires_at = $expiresAt;
            $user->save();

            $user->tokens()->delete();
            $token = $user->createToken('auth_token')->plainTextToken;

            return response()->json([
                'success'    => true,
                'message'    => 'Login successful',
                'token'      => $token,
                'can_access' => true,
                'expires_at' => $expiresAt->toISOString(),
                'data'       => $user
            ], 200);

        } catch (\Exception $e) {
            Log::error("Login Error: " . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Server error.'
            ], 500);
        }
    }

    // ================= FORGOT PASSWORD =================
    public function forgotPassword(Request $request)
    {
        $request->validate([
            'email' => 'required|email|exists:registrations,email',
        ]);

        try {
            $user = Registration::where('email', $request->email)->first();

            $otp = rand(100000, 999999);

            $user->otp_code = $otp;
            $user->otp_expires_at = now()->addMinutes(10);
            $user->save();

            // 👉 Yaha email bhejna (optional)
            // Mail::to($user->email)->send(new SendOtpMail($otp));

            return response()->json([
                'success' => true,
                'message' => 'OTP sent to your email',
                'otp' => $otp
            ]);

        } catch (\Exception $e) {
            Log::error("Forgot Password Error: " . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Failed to send OTP'
            ], 500);
        }
    }

    // ================= VERIFY OTP =================
    public function verifyResetOtp(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'otp'   => 'required'
        ]);

        try {
            $user = Registration::where('email', $request->email)->first();

            if (!$user || $user->otp_code != $request->otp) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid OTP'
                ], 400);
            }

            if (Carbon::now()->greaterThan($user->otp_expires_at)) {
                return response()->json([
                    'success' => false,
                    'message' => 'OTP expired'
                ], 400);
            }

            return response()->json([
                'success' => true,
                'message' => 'OTP verified'
            ]);

        } catch (\Exception $e) {
            Log::error("Verify OTP Error: " . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Error verifying OTP'
            ], 500);
        }
    }

    // ================= RESET PASSWORD =================
    public function resetPassword(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'otp' => 'required',
            'password' => 'required|min:6|confirmed'
        ]);

        try {
            $user = Registration::where('email', $request->email)->first();

            if (!$user || $user->otp_code != $request->otp) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid OTP'
                ], 400);
            }

            if (Carbon::now()->greaterThan($user->otp_expires_at)) {
                return response()->json([
                    'success' => false,
                    'message' => 'OTP expired'
                ], 400);
            }

            $user->password = Hash::make($request->password);
            $user->otp_code = null;
            $user->otp_expires_at = null;
            $user->save();

            return response()->json([
                'success' => true,
                'message' => 'Password reset successful'
            ]);

        } catch (\Exception $e) {
            Log::error("Reset Password Error: " . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Failed to reset password'
            ], 500);
        }
    }

    
    public function profile(Request $request)
    {
        try {
            $user = $request->user();

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized'
                ], 401);
            }

            if (
                !$user->login_expires_at ||
                Carbon::now()->greaterThan(Carbon::parse($user->login_expires_at))
            ) {
                return response()->json([
                    'success' => false,
                    'message' => 'Session expired. Please login again.'
                ], 401);
            }

            $latestPayment = $user->payments()->latest()->first();

            return response()->json([
                'success' => true,
                'can_access' => $user->status === 'paid',
                'data'    => [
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
                    'membership_id'  => $user->membership_id ?? null,
                    'invoice_number' => $user->invoice_number ?? null,
                    'created_at'     => $user->created_at,
                    'payment_id'     => $latestPayment?->payment_id,
                    'order_id'       => $latestPayment?->order_id,
                    'profile_image'  => $user->profile_image,
                    'profile_image_url' => $user->profile_image_url,
                ]
            ], 200);
        } catch (\Exception $e) {
            Log::error("Profile Error: " . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Server error.'
            ], 500);
        }
    }

    public function updateProfile(Request $request)
    {
        try {
            $user = $request->user();

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized'
                ], 401);
            }

            if (
                !$user->login_expires_at ||
                Carbon::now()->greaterThan(Carbon::parse($user->login_expires_at))
            ) {
                return response()->json([
                    'success' => false,
                    'message' => 'Session expired. Please login again.'
                ], 401);
            }

            $validated = $request->validate([
                'name' => ['required', 'string', 'max:255'],
                'surname' => ['required', 'string', 'max:255'],
                'email' => [
                    'required',
                    'email',
                    'max:255',
                    Rule::unique('registrations', 'email')->ignore($user->id),
                ],
                'mobile' => [
                    'required',
                    'string',
                    'max:20',
                    Rule::unique('registrations', 'mobile')->ignore($user->id),
                ],
                'gender' => ['nullable', 'string', 'max:50'],
                'dob' => ['nullable', 'date'],
                'address' => ['required', 'string', 'max:1000'],
                'city' => ['required', 'string', 'max:255'],
                'state' => ['required', 'string', 'max:255'],
                'pincode' => ['nullable', 'string', 'max:20'],
                'profile_image' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:10120'],
            ]);

            $user->name = $validated['name'];
            $user->surname = $validated['surname'];
            $user->email = $validated['email'];
            $user->mobile = $validated['mobile'];
            $user->gender = $validated['gender'] ?? null;
            $user->dob = $validated['dob'] ?? null;
            $user->address = $validated['address'];
            $user->city = $validated['city'];
            $user->state = $validated['state'];
            $user->pincode = $validated['pincode'] ?? null;

            if ($request->hasFile('profile_image')) {
                if ($user->profile_image && Storage::disk('public')->exists($user->profile_image)) {
                    Storage::disk('public')->delete($user->profile_image);
                }

                $user->profile_image = $request->file('profile_image')->store('profile-images', 'public');
            }

            $user->save();

            $latestPayment = $user->payments()->latest()->first();

            return response()->json([
                'success' => true,
                'message' => 'Profile updated successfully.',
                'can_access' => $user->status === 'paid',
                'data' => [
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
                    'membership_id'  => $user->membership_id ?? null,
                    'invoice_number' => $user->invoice_number ?? null,
                    'created_at'     => $user->created_at,
                    'payment_id'     => $latestPayment?->payment_id,
                    'order_id'       => $latestPayment?->order_id,
                    'profile_image'  => $user->profile_image,
                    'profile_image_url' => $user->profile_image_url,
                ]
            ], 200);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed.',
                'errors' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            Log::error("Update Profile Error: " . $e->getMessage());
            Log::error($e->getTraceAsString());

            return response()->json([
                'success' => false,
                'message' => 'Failed to update profile.'
            ], 500);
        }
    }

    public function me(Request $request)
    {
        try {
            $user = $request->user();

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized'
                ], 401);
            }

            if ($user->status !== 'paid') {
                return response()->json([
                    'success' => false,
                    'message' => 'Your membership is pending approval.'
                ], 403);
            }

            if (
                !$user->login_expires_at ||
                Carbon::now()->greaterThan(Carbon::parse($user->login_expires_at))
            ) {
                return response()->json([
                    'success' => false,
                    'message' => 'Session expired. Please login again.'
                ], 401);
            }

            return response()->json([
                'success'    => true,
                'expires_at' => Carbon::parse($user->login_expires_at)->toISOString(),
                'data'       => [
                    'id'      => $user->id,
                    'name'    => $user->name,
                    'surname' => $user->surname,
                    'email'   => $user->email,
                    'status'  => $user->status,
                ]
            ], 200);
        } catch (\Exception $e) {
            Log::error("Me Error: " . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Server error.'
            ], 500);
        }
    }

    // ================= LOGOUT =================
    public function logout(Request $request)
    {
        try {
            $user = $request->user();

            if ($user) {
                $user->currentAccessToken()?->delete();
                $user->login_expires_at = null;
                $user->save();
            }

            return response()->json([
                'success' => true,
                'message' => 'Logged out successfully'
            ]);

        } catch (\Exception $e) {
            Log::error("Logout Error: " . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Logout failed.'
            ], 500);
        }
    }
}
