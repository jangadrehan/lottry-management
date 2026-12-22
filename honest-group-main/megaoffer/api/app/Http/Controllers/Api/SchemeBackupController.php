<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Scheme;
use App\Jobs\GenerateSchemeBackupJob; // <-- Import the Job
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class SchemeBackupController extends Controller
{
    /**
     * GET /api/admin/backup/schemes
     */
    public function schemesList()
    {
        $schemes = Scheme::select('id', 'scheme_name', 'total_draws', 'is_active', 'created_at')
            ->orderBy('id', 'desc')
            ->get();

        return response()->json(['data' => $schemes]);
    }

    /**
     * POST /api/admin/backup/scheme/{id}/start
     * Spawns a background task via Laravel's termination hook — NO CRON OR EXEC REQUIRED!
     */
    public function start($id)
    {
        // 404 early if scheme doesn't exist
        Scheme::findOrFail($id); 

        $jobId = (string) Str::uuid();
        Cache::put("scheme_backup:{$jobId}", ['status' => 'queued'], now()->addHour());

        // This sends the JSON response immediately, then executes the Job in the background!
        GenerateSchemeBackupJob::dispatchAfterResponse($jobId, (int) $id);

        return response()->json(['job_id' => $jobId]);
    }

    /**
     * GET /api/admin/backup/status/{jobId}
     */
    public function status($jobId)
    {
        $state = Cache::get("scheme_backup:{$jobId}");

        if (!$state) {
            return response()->json(['status' => 'not_found'], 404);
        }

        return response()->json($state);
    }

    /**
     * GET /api/admin/backup/download/{jobId}
     */
    public function download($jobId)
    {
        $state = Cache::get("scheme_backup:{$jobId}");

        if (!$state || ($state['status'] ?? null) !== 'done') {
            return response()->json(['message' => 'File not ready'], 404);
        }

        $path = $state['path'];

        if (!Storage::disk('local')->exists($path)) {
            return response()->json(['message' => 'File missing on server'], 404);
        }

        return Storage::disk('local')->download($path, $state['file_name']);
    }
}