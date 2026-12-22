<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use Illuminate\Http\Request;

class ActivityLogController extends Controller
{
    /**
     * GET /api/admin/activity-logs
     * 
     * Returns paginated activity logs with filters.
     */
    public function index(Request $request)
    {
        $query = ActivityLog::query()->orderBy('created_at', 'desc');

        // ── Filter by admin ──
        if ($request->filled('admin_id')) {
            $query->where('admin_id', $request->admin_id);
        }

        // ── Filter by action ──
        if ($request->filled('action')) {
            $query->where('action', $request->action);
        }

        // ── Filter by model type ──
        if ($request->filled('model_type')) {
            $query->where('model_type', $request->model_type);
        }

        // ── Date range filter ──
        if ($request->filled('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }
        if ($request->filled('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        // ── Search in record label ──
        if ($request->filled('search')) {
            $query->where('record_label', 'like', '%' . $request->search . '%');
        }

        $perPage = $request->input('per_page', 50);
        $logs = $query->paginate($perPage);

        return response()->json($logs);
    }

    /**
     * GET /api/admin/activity-logs/admins
     * 
     * Returns list of admins who have activity logs (for filter dropdown).
     */
    public function admins()
    {
        $admins = ActivityLog::select('admin_id', 'admin_name')
            ->whereNotNull('admin_id')
            ->groupBy('admin_id', 'admin_name')
            ->orderBy('admin_name')
            ->get();

        return response()->json(['data' => $admins]);
    }

    /**
     * GET /api/admin/activity-logs/models
     * 
     * Returns distinct model types for filter dropdown.
     */
    public function models()
    {
        $models = ActivityLog::select('model_type')
            ->distinct()
            ->orderBy('model_type')
            ->pluck('model_type');

        return response()->json(['data' => $models]);
    }
}
