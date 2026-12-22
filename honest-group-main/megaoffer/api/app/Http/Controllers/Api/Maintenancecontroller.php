<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class MaintenanceController extends Controller
{
    private const CACHE_KEY = 'site_maintenance_mode';

    // Sirf Super Admin (1) aur Staff (2) allowed
    private const ALLOWED_ROLES = [1, 2];

    /**
     * Check karo ki logged-in admin ka role allowed hai ya nahi.
     * admin_roles pivot table se role_id check hota hai.
     */
    // private function isAllowed(Request $request): bool
    // {
    //     $admin = $request->user(); // Sanctum auth
    //     if (!$admin)
    //         return false;

    //     // admin_roles pivot se role_id nikalo
    //     $roleId = $admin->roles()
    //         ->wherePivotIn('role_id', self::ALLOWED_ROLES)
    //         ->exists();

    //     return $roleId;
    // }

    private function isAllowed(Request $request): bool
    {
        $admin = $request->user(); // Sanctum auth
        if (!$admin)
            return false;

    
        $isAllowed = $admin->adminRoles()
            ->whereIn('role_id', self::ALLOWED_ROLES)
            ->exists();

        return $isAllowed;
    }

    /**
     * GET /admin/maintenance
     * Returns current maintenance status — sirf allowed roles ko.
     */
    public function status(Request $request): JsonResponse
    {
        if (!$this->isAllowed($request)) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        return response()->json([
            'maintenance' => (bool) Cache::get(self::CACHE_KEY, false),
        ]);
    }

    /**
     * POST /admin/maintenance/toggle
     * Toggles maintenance mode — sirf allowed roles ko.
     */
    public function toggle(Request $request): JsonResponse
    {
        if (!$this->isAllowed($request)) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $current = (bool) Cache::get(self::CACHE_KEY, false);
        $new = !$current;

        // Store forever (no expiry) — admin must toggle off manually
        Cache::forever(self::CACHE_KEY, $new);

        return response()->json([
            'maintenance' => $new,
            'message' => $new
                ? 'Maintenance mode enabled.'
                : 'Maintenance mode disabled.',
        ]);
    }

    /**
     * GET /admin/maintenance/fm
     */
    public function fmStatus(Request $request): JsonResponse
    {
        if (!$this->isAllowed($request)) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        return response()->json([
            'maintenance' => (bool) Cache::get('fm_maintenance_mode', false),
        ]);
    }

    /**
     * POST /admin/maintenance/fm/toggle
     */
    public function fmToggle(Request $request): JsonResponse
    {
        if (!$this->isAllowed($request)) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $current = (bool) Cache::get('fm_maintenance_mode', false);
        $new = !$current;

        Cache::forever('fm_maintenance_mode', $new);

        return response()->json([
            'maintenance' => $new,
            'message' => $new
                ? 'Field Master maintenance mode enabled.'
                : 'Field Master maintenance mode disabled.',
        ]);
    }

    /**
     * GET /admin/maintenance/sa
     */
    public function saStatus(Request $request): JsonResponse
    {
        if (!$this->isAllowed($request)) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        return response()->json([
            'maintenance' => (bool) Cache::get('sa_maintenance_mode', false),
        ]);
    }

    /**
     * POST /admin/maintenance/sa/toggle
     */
    public function saToggle(Request $request): JsonResponse
    {
        if (!$this->isAllowed($request)) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $current = (bool) Cache::get('sa_maintenance_mode', false);
        $new = !$current;

        Cache::forever('sa_maintenance_mode', $new);

        return response()->json([
            'maintenance' => $new,
            'message' => $new
                ? 'Sub Agent maintenance mode enabled.'
                : 'Sub Agent maintenance mode disabled.',
        ]);
    }
}