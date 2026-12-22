<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class PermissionMiddleware
{
    private $permissions = [

        1 => [
            "dashboard",
            "roles",
            "master-settings",
            "menu",
            "pages",
            "media-library",
            "membership",
            "notices",
            "pdf-pages",
            "achievements",
            "gallery",
            "events",
            "announcements",
            "members",
            "gallray",
            "User"
        ],

        2 => [
            "dashboard",
            "menu",
            "pages",
            "media-library",
            "notices",
            "pdf-pages",
            "achievements",
            "events",
            "announcements",
            "gallray",
            "User"
        ],

        3 => [
            "dashboard",
            "membership"
        ],
    ];

    public function handle(Request $request, Closure $next, $module)
    {
        $user = $request->user();

        if (!$user) {
            return response()->json(['message' => 'Unauthenticated'], 401);
        }

        $roleId = $user->role_id;

        if (
            !isset($this->permissions[$roleId]) ||
            !in_array($module, $this->permissions[$roleId])
        ) {

            return response()->json(['message' => 'Unauthorized module access'], 403);
        }

        return $next($request);
    }
}
