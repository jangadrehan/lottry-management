<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Symfony\Component\HttpFoundation\Response;

class CheckMaintenance
{
    private array $except = [
        // Admin — sab kuch allow
        'api/admin*',
        'api/admin-register',

        // Auth routes — login, OTP, 2FA sab
        'api/login',
        'api/login/*',          // ← 2fa/setup, verify-otp etc.
        'api/logout',
        'api/forgot-password',
        'api/reset-password',
        'api/register',

        // Agent auth
        'api/agent/login',

        // Public routes
        'api/public/*',

        // User auth
        'api/user/login',
        'api/user/logout',
        'api/user/send-otp',
        'api/user/verify-otp',
        'api/user/resend-otp',
        'api/user/reset-password',

        // Impersonate
        'api/auth/impersonate-login',
        'api/impersonate/*',

        // Utilities
        'api/image-proxy',
        'api/serve-image',
    ];

    public function handle(Request $request, Closure $next): Response
    {
        foreach ($this->except as $pattern) {
            if ($request->is($pattern)) {
                return $next($request);
            }
        }

        if (Cache::get('site_maintenance_mode', false)) {
            return response()->json([
                'maintenance' => true,
                'message' => 'Site is under maintenance. Please try again later.',
            ], 503);
        }

        return $next($request);
    }
}