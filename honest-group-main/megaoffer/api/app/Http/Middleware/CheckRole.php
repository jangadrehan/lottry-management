<?php



namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckRole
{
    public function handle(Request $request, Closure $next, ...$roles): Response
    {
        $user = $request->user();

        if (!$user) {
            return response()->json([
                'message' => 'Unauthenticated',
            ], 401);
        }

        if (!in_array((int) $user->role_id, array_map('intval', $roles))) {
            return response()->json([
                'message'       => 'Forbidden - insufficient permissions',
                'your_role'     => $user->role_id,
                'allowed_roles' => $roles,
            ], 403);
        }

        return $next($request);
    }
}

// namespace App\Http\Middleware;

// use Closure;
// use Illuminate\Http\Request;
// use Symfony\Component\HttpFoundation\Response;

// class CheckRole
// {
//     public function handle(Request $request, Closure $next, ...$roles): Response
//     {
//         $user = $request->user();

//         if (!$user) {
//             return response()->json([
//                 'message' => 'Unauthenticated'
//             ], 401);
//         }

//         if (!in_array((int)$user->role_id, array_map('intval', $roles))) {
//             return response()->json([
//                 'message' => 'Forbidden - role mismatch',
//                 'your_role' => $user->role_id,
//                 'allowed_roles' => $roles
//             ], 403);
//         }

//         return $next($request);
//     }
// }
