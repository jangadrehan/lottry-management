<?php

namespace App\Http\Controllers;

use App\Models\Admin;              // ✅ Admin model
use App\Models\ImpersonateToken;
use App\Models\Registration;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ImpersonateController extends Controller
{
    public function start(Request $request, $userId)
    {
        // ✅ 'auth:admin' guard se admin lo
        $admin = $request->user('admin');

        if (!$admin) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $targetUser = Registration::findOrFail($userId);

        ImpersonateToken::where('expires_at', '<', now())->delete();

        $token = ImpersonateToken::create([
            'admin_id'       => $admin->id,
            'target_user_id' => $targetUser->id,
            'token'          => Str::random(64),
            'expires_at'     => now()->addMinutes(5),
        ]);

        return response()->json([
            'impersonate_token' => $token->token,
            'user'              => $targetUser,
        ]);
    }

    public function loginWithToken(Request $request)
    {
        $request->validate(['token' => 'required|string']);

        $record = ImpersonateToken::where('token', $request->token)
            ->where('used', false)
            ->where('expires_at', '>', now())
            ->first();

        if (!$record) {
            return response()->json(['message' => 'Invalid or expired token'], 401);
        }

        $record->update([
            'used'    => true,
            'used_at' => now(),
        ]);

        $user      = Registration::findOrFail($record->target_user_id);
        $authToken = $user->createToken('impersonate-session')->plainTextToken;

        return response()->json([
            'token'    => $authToken,
            'user'     => $user,
            'admin_id' => $record->admin_id,
        ]);
    }

    public function stop(Request $request)
    {
        return response()->json(['message' => 'Impersonation ended']);
    }
}
