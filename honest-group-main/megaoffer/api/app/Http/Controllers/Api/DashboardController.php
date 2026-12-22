<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Subscription;
use App\Models\Scheme;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function stats(Request $request)
    {
        $schemeId = $request->query('scheme_id');
        
        $query = Subscription::query();
        if ($schemeId && $schemeId !== 'all') {
            $query->where('scheme_id', $schemeId);
        }

        $user = auth('sanctum')->user() ?? auth()->user();
        if ($user) {
            $roles = $user->adminRoles()->get();
            $roleId = $roles->count() > 0 ? (int) $roles->min('role_id') : (int) ($user->role_id ?: 1);

            if (!in_array($roleId, [1, 2])) {
                $pivot = $roles->where('role_id', $roleId)->first();
                $recordId = $pivot?->role_record_id;

                if ($roleId == 3) {
                    $recordId = $recordId ?: DB::table('management')->where('user_id', $user->id)->value('id');
                    if ($recordId) {
                        $query->whereHas('subAgent.agent.fieldMaster', function ($q) use ($recordId) {
                            $q->where('management_id', $recordId);
                        });
                    }
                } elseif ($roleId == 4) {
                    $recordId = $recordId ?: DB::table('field_masters')->where('user_id', $user->id)->value('id');
                    if ($recordId) {
                        $query->whereHas('subAgent.agent', function ($q) use ($recordId) {
                            $q->where('field_master_id', $recordId);
                        });
                    }
                } elseif ($roleId == 5) {
                    $recordId = $recordId ?: DB::table('agents')->where('user_id', $user->id)->value('id');
                    if ($recordId) {
                        $query->whereHas('subAgent', function ($q) use ($recordId) {
                            $q->where('agent_id', $recordId);
                        });
                    }
                } elseif ($roleId == 6) {
                    $recordId = $recordId ?: DB::table('sub_agents')->where('user_id', $user->id)->value('id');
                    if ($recordId) {
                        $query->where('sub_agent_id', $recordId);
                    }
                }
            }
        }
        
        $totalsQuery = clone $query;
        $date = $request->query('date');
        if ($date) {
            $totalsQuery->whereDate('payment_date', $date);
        }
        
        $totals = (clone $totalsQuery)->select(
            DB::raw('SUM(deposit) as total_collection'),
            DB::raw('SUM(remaining) as pending_dues')
        )->first();

        // Monthly data for the last 6 months
        $months = collect();
        for ($i = 5; $i >= 0; $i--) {
            $date = Carbon::now()->subMonths($i);
            $monthKey = $date->format('Y-m');
            $monthLabel = $date->format('M');
            $months->put($monthKey, [
                'month' => $monthLabel,
                'collection' => 0,
                'dues' => 0,
                'sortKey' => $monthKey
            ]);
        }

        $startDate = Carbon::now()->subMonths(5)->startOfMonth();
        $monthlyQuery = clone $query;
        
        // For compatibility, we'll fetch the matching records and group them in PHP to avoid DATE_FORMAT issues across different DBs.
        $monthlyDataRaw = $monthlyQuery->whereNotNull('payment_date')
            ->where('payment_date', '>=', $startDate)
            ->select('payment_date', 'deposit', 'remaining')
            ->get();

        foreach ($monthlyDataRaw as $row) {
            $date = Carbon::parse($row->payment_date);
            $monthKey = $date->format('Y-m');
            
            if ($months->has($monthKey)) {
                $item = $months->get($monthKey);
                $item['collection'] += (float) $row->deposit;
                $item['dues'] += (float) $row->remaining;
                $months->put($monthKey, $item);
            }
        }

        $schemes = Scheme::where('is_active', true)->select('id', 'scheme_name as name')->get();

        return response()->json([
            'total_collection' => (float) $totals->total_collection,
            'pending_dues' => (float) $totals->pending_dues,
            'monthly' => $months->values()->toArray(),
            'schemes' => $schemes
        ]);
    }
}
