<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSchemeRequest;
use App\Http\Requests\UpdateSchemeRequest;
use App\Http\Resources\SchemeResource;
use App\Models\Scheme;
use App\Models\Customer;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;

class SchemeController extends Controller
{
    private function getAuthContext(): array
    {
        /** @var \App\Models\Admin $admin */
        $admin = auth()->user() ?? auth('sanctum')->user();

        if (!$admin) {
            return ['roleId' => null, 'recordId' => null, 'recordType' => null];
        }

        $pivots = DB::table('admin_roles')->where('admin_id', $admin->id)->get();
        $roleId = isset($admin->role_id) ? (int) $admin->role_id : null;
        if ($pivots->isNotEmpty()) {
            $highestPivotRole = (int) $pivots->min('role_id');
            if (!$roleId || $roleId > $highestPivotRole) {
                $roleId = $highestPivotRole;
            }
        }

        if (in_array($roleId, [1, 2])) {
            return ['roleId' => $roleId, 'recordId' => null, 'recordType' => null];
        }

        $roleTypeMap = [
            3 => 'Management',
            4 => 'FieldMaster',
            5 => 'Agent',
            6 => 'SubAgent',
        ];
        $expectedType = $roleTypeMap[$roleId] ?? null;

        $pivot = DB::table('admin_roles')
            ->where('admin_id', $admin->id)
            ->when($expectedType, fn($q) => $q->where('role_record_type', $expectedType))
            ->orderBy('id')
            ->first();

        if (!$pivot) {
            return ['roleId' => $roleId ?? 1, 'recordId' => null, 'recordType' => null];
        }

        return [
            'roleId' => (int) $pivot->role_id,
            'recordId' => $pivot->role_record_id,
            'recordType' => $pivot->role_record_type,
        ];
    }

    private function applyRoleSchemeFilter($query)
    {
        $ctx = $this->getAuthContext();
        $roleId = $ctx['roleId'];
        $recordId = $ctx['recordId'];

        // ✅ FM, Main Agent, Sub Agent, Management, Super Admin & Admin see ALL schemes
        if (in_array($roleId, [1, 2, 3, 4, 5, 6]) || !$roleId) {
            return $query;
        }

        if (!$recordId) {
            return $query->whereRaw('1 = 0');
        }

        $schemeIds = [];

        switch ($roleId) {
            case 3: // Management
                $custSchemeIds = DB::table('customers')
                    ->join('sub_agents', 'customers.sub_agent_id', '=', 'sub_agents.id')
                    ->join('agents', 'sub_agents.agent_id', '=', 'agents.id')
                    ->join('field_masters', 'agents.field_master_id', '=', 'field_masters.id')
                    ->where('field_masters.management_id', $recordId)
                    ->whereNull('customers.deleted_at')
                    ->distinct()
                    ->pluck('customers.scheme_id')
                    ->toArray();

                $subSchemeIds = DB::table('subscriptions')
                    ->join('sub_agents', 'subscriptions.sub_agent_id', '=', 'sub_agents.id')
                    ->join('agents', 'sub_agents.agent_id', '=', 'agents.id')
                    ->join('field_masters', 'agents.field_master_id', '=', 'field_masters.id')
                    ->where('field_masters.management_id', $recordId)
                    ->distinct()
                    ->pluck('subscriptions.scheme_id')
                    ->toArray();

                $schemeIds = array_unique(array_filter(array_merge($custSchemeIds, $subSchemeIds)));
                break;

            case 4: // Field Master
                $custSchemeIds = DB::table('customers')
                    ->join('sub_agents', 'customers.sub_agent_id', '=', 'sub_agents.id')
                    ->join('agents', 'sub_agents.agent_id', '=', 'agents.id')
                    ->where('agents.field_master_id', $recordId)
                    ->whereNull('customers.deleted_at')
                    ->distinct()
                    ->pluck('customers.scheme_id')
                    ->toArray();

                $subSchemeIds = DB::table('subscriptions')
                    ->join('sub_agents', 'subscriptions.sub_agent_id', '=', 'sub_agents.id')
                    ->join('agents', 'sub_agents.agent_id', '=', 'agents.id')
                    ->where('agents.field_master_id', $recordId)
                    ->distinct()
                    ->pluck('subscriptions.scheme_id')
                    ->toArray();

                $schemeIds = array_unique(array_filter(array_merge($custSchemeIds, $subSchemeIds)));
                break;

            case 5: // Main Agent
                $custSchemeIds = DB::table('customers')
                    ->join('sub_agents', 'customers.sub_agent_id', '=', 'sub_agents.id')
                    ->where('sub_agents.agent_id', $recordId)
                    ->whereNull('customers.deleted_at')
                    ->distinct()
                    ->pluck('customers.scheme_id')
                    ->toArray();

                $subSchemeIds = DB::table('subscriptions')
                    ->join('sub_agents', 'subscriptions.sub_agent_id', '=', 'sub_agents.id')
                    ->where('sub_agents.agent_id', $recordId)
                    ->distinct()
                    ->pluck('subscriptions.scheme_id')
                    ->toArray();

                $schemeIds = array_unique(array_filter(array_merge($custSchemeIds, $subSchemeIds)));
                break;

            case 6: // Sub Agent
                $custSchemeIds = DB::table('customers')
                    ->where('sub_agent_id', $recordId)
                    ->whereNull('deleted_at')
                    ->distinct()
                    ->pluck('scheme_id')
                    ->toArray();

                $subSchemeIds = DB::table('subscriptions')
                    ->where('sub_agent_id', $recordId)
                    ->distinct()
                    ->pluck('scheme_id')
                    ->toArray();

                $schemeIds = array_unique(array_filter(array_merge($custSchemeIds, $subSchemeIds)));
                break;
        }

        // ✅ Also include all upcoming schemes (the same schemes available in Add Customer dropdown)
        $today = date('Y-m-d');
        $allSchemes = Scheme::with('installments')->get();
        $upcomingIds = $allSchemes->filter(function($scheme) use ($today) {
            $dates = [];
            try {
                if ($scheme->first_draw_date) $dates[] = \Carbon\Carbon::parse($scheme->first_draw_date)->format('Y-m-d');
                if ($scheme->draw_date) $dates[] = \Carbon\Carbon::parse($scheme->draw_date)->format('Y-m-d');
                if ($scheme->start_date) $dates[] = \Carbon\Carbon::parse($scheme->start_date)->format('Y-m-d');
                
                $installments = is_string($scheme->installments) ? json_decode($scheme->installments, true) : $scheme->installments;
                if ($installments) {
                    foreach($installments as $inst) {
                        if (is_array($inst) && isset($inst['draw_date'])) $dates[] = \Carbon\Carbon::parse($inst['draw_date'])->format('Y-m-d');
                        elseif (is_object($inst) && isset($inst->draw_date)) $dates[] = \Carbon\Carbon::parse($inst->draw_date)->format('Y-m-d');
                    }
                }
            } catch (\Exception $e) {}
            
            if (count($dates) == 0) return true;
            $min_date = min($dates);
            return $today < $min_date;
        })->pluck('id')->toArray();

        $mergedSchemeIds = array_unique(array_filter(array_merge($schemeIds, $upcomingIds)));

        if (empty($mergedSchemeIds)) {
            return $query->whereRaw('1 = 0');
        }

        return $query->whereIn('id', $mergedSchemeIds);
    }

    // ✅ SchemeResource use karo — thumbnail_url $appends se automatically aayega
    public function index(Request $request)
    {
        $query = Scheme::with('installments')->orderBy('id', 'desc');

        if ($request->has('status') && $request->status === 'upcoming') {
            // ✅ In admin, do not hide inactive schemes — all schemes remain visible in admin dropdowns
        } else {
            if ($request->has('status')) {
                if ($request->status === 'active') {
                    $query->where('is_active', 1);
                } elseif ($request->status === 'inactive') {
                    $query->where('is_active', 0);
                }
            }
            $query = $this->applyRoleSchemeFilter($query);
        }

        $schemes = $query->get();

        if ($request->has('status') && $request->status === 'upcoming') {
            $schemes = $schemes->filter(function($scheme) {
                return !$scheme->is_started;
            })->values();
        }

        return SchemeResource::collection($schemes);
    }

    // ✅ Public endpoint for frontend — strictly returns only active schemes (hides inactive schemes)
    public function publicIndex(Request $request)
    {
        $query = Scheme::with('installments')
            ->where('is_active', 1)
            ->orderBy('id', 'desc');

        $schemes = $query->get();

        if ($request->has('status') && $request->status === 'upcoming') {
            $today = date('Y-m-d');
            $schemes = $schemes->filter(function($scheme) use ($today) {
                $dates = [];
                try {
                    if ($scheme->first_draw_date) $dates[] = \Carbon\Carbon::parse($scheme->first_draw_date)->format('Y-m-d');
                    if ($scheme->draw_date) $dates[] = \Carbon\Carbon::parse($scheme->draw_date)->format('Y-m-d');
                    if ($scheme->start_date) $dates[] = \Carbon\Carbon::parse($scheme->start_date)->format('Y-m-d');
                    
                    $installments = is_string($scheme->installments) ? json_decode($scheme->installments, true) : $scheme->installments;
                    if ($installments) {
                        foreach($installments as $inst) {
                            if (is_array($inst) && isset($inst['draw_date'])) $dates[] = \Carbon\Carbon::parse($inst['draw_date'])->format('Y-m-d');
                            elseif (is_object($inst) && isset($inst->draw_date)) $dates[] = \Carbon\Carbon::parse($inst->draw_date)->format('Y-m-d');
                        }
                    }
                } catch (\Exception $e) {}
                
                if (count($dates) == 0) return false;
                $min_date = min($dates);
                return $today < $min_date;
            })->values();
        }

        return SchemeResource::collection($schemes);
    }

    public function store(StoreSchemeRequest $request)
    {
        $extraData = $request->validate([
            'start_series' => 'nullable|string|max:5',
            'end_series' => 'nullable|string|max:5',
            'ticket_limit' => 'nullable|integer|min:1',
            'series_config' => 'nullable|json',
        ]);

        $data = array_merge($request->validated(), $extraData);
        $data['series_config'] = $request->input('series_config');

        // ✅ Thumbnail upload
        if ($request->hasFile('thumbnail')) {
            $data['thumbnail'] = $request->file('thumbnail')->store('schemes', 'public');
        }

        if ($request->filled('gifts')) {
            $decodedGifts = json_decode($request->input('gifts'), true);
            $data['gifts'] = is_array($decodedGifts) ? $decodedGifts : null;
        } else {
            $data['gifts'] = null;
        }

        $scheme = Scheme::create($data);
        return new SchemeResource($scheme); // ✅ Resource use karo
    }

    public function show(Scheme $scheme)
    {
        return new SchemeResource($scheme); // ✅ Already correct
    }

    public function update(UpdateSchemeRequest $request, Scheme $scheme)
    {
        try {
            $extraData = $request->validate([
                'start_series' => 'nullable|string|max:5',
                'end_series' => 'nullable|string|max:5',
                'ticket_limit' => 'nullable|integer|min:1',
                'series_config' => 'nullable|json',
            ]);

            $data = array_merge($request->validated(), $extraData);
            $data['series_config'] = $request->input('series_config');

            // ✅ Thumbnail update
            if ($request->hasFile('thumbnail')) {
                if ($scheme->thumbnail) {
                    Storage::disk('public')->delete($scheme->thumbnail);
                }
                $data['thumbnail'] = $request->file('thumbnail')->store('schemes', 'public');
            }

            if ($request->filled('gifts')) {
                $decodedGifts = json_decode($request->input('gifts'), true);
                $data['gifts'] = is_array($decodedGifts) ? $decodedGifts : null;
            } elseif ($request->has('gifts')) {
                $data['gifts'] = null;
            }

            $scheme->update($data);

            return new SchemeResource($scheme); // ✅ Resource use karo — thumbnail_url milega
        } catch (\Exception $e) {
            return response()->json([
                'message' => $e->getMessage(),
                'line' => $e->getLine(),
                'file' => $e->getFile(),
            ], 500);
        }
    }

    public function destroy(Scheme $scheme)
    {
        if ($scheme->thumbnail) {
            Storage::disk('public')->delete($scheme->thumbnail);
        }
        $scheme->delete();
        return response()->json(['message' => 'Scheme deleted successfully']);
    }

    public function schemeStats($schemeId)
    {
        $scheme = Scheme::findOrFail($schemeId);
        $soldCount = Customer::where('scheme_id', $schemeId)->count();
        $remaining = $scheme->ticket_limit > 0
            ? max(0, $scheme->ticket_limit - $soldCount)
            : null;

        return response()->json([
            'success' => true,
            'data' => [
                'sold' => $soldCount,
                'remaining' => $remaining,
                'ticket_limit' => $scheme->ticket_limit,
                'start_series' => $scheme->start_series,
                'end_series' => $scheme->end_series,
            ],
        ]);
    }

    public function series($schemeId)
    {
        $scheme = Scheme::findOrFail($schemeId);

        $config = is_string($scheme->series_config)
            ? json_decode($scheme->series_config, true)
            : $scheme->series_config;

        if (!$config || !is_array($config)) {
            return response()->json(['success' => true, 'data' => []]);
        }

        $data = array_map(function ($item) {
            $start = (int) ($item['ticket_start'] ?? 1);
            $end = (int) ($item['ticket_end'] ?? 0);
            $limit = (int) ($item['ticket_limit'] ?? 0);

            $total = $limit > 0
                ? $limit
                : ($end >= $start ? $end - $start + 1 : 0);

            return [
                'series' => $item['series'] ?? '',
                'ticket_start' => $start,
                'ticket_end' => $end,
                'total_tickets' => $total,
            ];
        }, $config);

        return response()->json(['success' => true, 'data' => $data]);
    }
}
// namespace App\Http\Controllers\Api;

// use App\Http\Controllers\Controller;
// use App\Http\Requests\StoreSchemeRequest;
// use App\Http\Requests\UpdateSchemeRequest;
// use App\Http\Resources\SchemeResource;
// use App\Models\Scheme;
// use App\Models\Customer;
// use Illuminate\Support\Facades\Storage;
// use Illuminate\Http\Request;

// class SchemeController extends Controller
// {
//     public function index()
//     {
//         $schemes = Scheme::orderBy('id', 'desc')->get();
//         return response()->json(['success' => true, 'data' => $schemes]);
//     }

//     public function store(StoreSchemeRequest $request)
//     {
//         $extraData = $request->validate([
//             'start_series' => 'nullable|string|max:5',
//             'end_series' => 'nullable|string|max:5',
//             'ticket_limit' => 'nullable|integer|min:1',
//             'series_config' => 'nullable|json',
//         ]);
//         $data = array_merge($request->validated(), $extraData);

//         // Save raw JSON string to prevent array-to-string crash
//         $data['series_config'] = $request->input('series_config');

//         if ($request->filled('gifts')) {
//             $decodedGifts = json_decode($request->input('gifts'), true);
//             $data['gifts'] = is_array($decodedGifts) ? $decodedGifts : null;
//         } else {
//             $data['gifts'] = null;
//         }

//         $scheme = Scheme::create($data);
//         return new SchemeResource($scheme);
//     }

//     public function show(Scheme $scheme)
//     {
//         return new SchemeResource($scheme);
//     }

//     public function update(UpdateSchemeRequest $request, Scheme $scheme)
//     {
//         try {
//             $extraData = $request->validate([
//                 'start_series' => 'nullable|string|max:5',
//                 'end_series' => 'nullable|string|max:5',
//                 'ticket_limit' => 'nullable|integer|min:1',
//                 'series_config' => 'nullable|json',
//             ]);

//             $data = array_merge($request->validated(), $extraData);

//             // Save raw JSON string to prevent array-to-string crash
//             $data['series_config'] = $request->input('series_config');

//             if ($request->hasFile('thumbnail')) {
//                 if ($scheme->thumbnail) {
//                     Storage::disk('public')->delete($scheme->thumbnail);
//                 }
//                 $data['thumbnail'] = $request->file('thumbnail')->store('schemes', 'public');
//             }

//             if ($request->filled('gifts')) {
//                 $decodedGifts = json_decode($request->input('gifts'), true);
//                 $data['gifts'] = is_array($decodedGifts) ? $decodedGifts : null;
//             } elseif ($request->has('gifts')) {
//                 $data['gifts'] = null;
//             }

//             $scheme->update($data);

//             return response()->json(['success' => true, 'data' => $scheme]);

//         } catch (\Exception $e) {
//             return response()->json([
//                 'message' => $e->getMessage(),
//                 'line' => $e->getLine(),
//                 'file' => $e->getFile(),
//             ], 500);
//         }
//     }

//     public function destroy(Scheme $scheme)
//     {
//         if ($scheme->thumbnail) {
//             Storage::disk('public')->delete($scheme->thumbnail);
//         }
//         $scheme->delete();
//         return response()->json(['message' => 'Scheme deleted successfully']);
//     }

//     public function schemeStats($schemeId)
//     {
//         $scheme = Scheme::findOrFail($schemeId);

//         $soldCount = Customer::where('scheme_id', $schemeId)->count();
//         $remaining = $scheme->ticket_limit > 0
//             ? max(0, $scheme->ticket_limit - $soldCount)
//             : null;

//         return response()->json([
//             'success' => true,
//             'data' => [
//                 'sold' => $soldCount,
//                 'remaining' => $remaining,
//                 'ticket_limit' => $scheme->ticket_limit,
//                 'start_series' => $scheme->start_series,
//                 'end_series' => $scheme->end_series,
//             ],
//         ]);
//     }

//     /**
//      * 🔥 FIXED: Fetch Series Configuration for Printing Stickers
//      *
//      * Root cause of the "Total Tickets = 0 / Unsold = 0" bug:
//      *   `clone $item['ticket_limit']` — PHP's `clone` only works on objects,
//      *   not integers. On an integer it silently returns null / 0, so every
//      *   series reported total_tickets = 0, which made unsoldCount = 0.
//      *
//      * Fix: just cast to (int) directly.
//      */
//     public function series($schemeId)
//     {
//         $scheme = Scheme::findOrFail($schemeId);

//         $config = is_string($scheme->series_config)
//             ? json_decode($scheme->series_config, true)
//             : $scheme->series_config;

//         if (!$config || !is_array($config)) {
//             return response()->json(['success' => true, 'data' => []]);
//         }

//         $data = array_map(function ($item) {
//             $start = (int) ($item['ticket_start'] ?? 1);
//             $end = (int) ($item['ticket_end'] ?? 0);
//             $limit = (int) ($item['ticket_limit'] ?? 0);

//             // total_tickets: prefer explicit ticket_limit; fall back to (end - start + 1)
//             $total = $limit > 0
//                 ? $limit
//                 : ($end >= $start ? $end - $start + 1 : 0);

//             return [
//                 'series' => $item['series'] ?? '',
//                 'ticket_start' => $start,
//                 'ticket_end' => $end,
//                 'total_tickets' => $total,   // ✅ always a plain integer now
//             ];
//         }, $config);

//         return response()->json(['success' => true, 'data' => $data]);
//     }
// }