<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use App\Models\AllowedIp;

class CheckAllowedIp
{
    /**
     * Handle an incoming request.
     *
     * If the visitor's IP is not in the allowed_ips table with is_active = true,
     * the request is blocked and the IP is silently recorded for admin review.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $ip = $request->ip();

        // Always allow localhost / 127.0.0.1 during local development.
        // Remove these two lines in production if you want to restrict local too.
        if (in_array($ip, ['127.0.0.1', '::1'])) {
            return $next($request);
        }

        if (AllowedIp::isAllowed($ip)) {
            // Update last access timestamp
            AllowedIp::touchAccess($ip);
            return $next($request);
        }

        // Record the attempt so the admin can see it and optionally approve it
        AllowedIp::registerAttempt($ip);

        // Return a JSON response if the request expects JSON (API / React),
        // otherwise return a plain HTML page.
        if ($request->expectsJson()) {
            return response()->json([
                'success' => false,
                'message' => "Access denied. Your IP address ({$ip}) is not verified. "
                    . "Contact the system administrator to get your IP approved.",
                'ip' => $ip,
            ], 403);
        }

        // HTML response for direct browser visits
        return response(
            view('auth.ip-blocked', ['ip' => $ip]),
            403
        );
    }
}