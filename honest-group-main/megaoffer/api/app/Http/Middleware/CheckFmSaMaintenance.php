<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Symfony\Component\HttpFoundation\Response;

class CheckFmSaMaintenance
{
    public function handle(Request $request, Closure $next): Response
    {
        // Use sanctum to check if user is logged in
        $user = $request->user('sanctum');
        
        if ($user && isset($user->role_id)) {
            $roleId = (int) $user->role_id;
            
            // Check FM maintenance
            if ($roleId === 4 && Cache::get('fm_maintenance_mode', false)) {
                if ($request->is('api/logout')) {
                    return $next($request);
                }
                return response()->json([
                    'maintenance' => true,
                    'message' => 'Portal is under maintenance for Field Masters.',
                ], 401);
            }
            
            // Check SA maintenance
            if ($roleId === 6 && Cache::get('sa_maintenance_mode', false)) {
                if ($request->is('api/logout')) {
                    return $next($request);
                }
                return response()->json([
                    'maintenance' => true,
                    'message' => 'Portal is under maintenance for Sub Agents.',
                ], 401);
            }
        }
        
        return $next($request);
    }
}
