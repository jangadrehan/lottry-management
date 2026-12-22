<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreBulkInstallmentRequest;
use App\Models\Installment;
use App\Models\ActivityLog;
use Illuminate\Support\Facades\DB;

class InstallmentController extends Controller
{
    public function index()
    {
        // Load the scheme relationship so we can display the scheme name
        $installments = Installment::with('scheme')->latest()->get();
        return response()->json($installments);
    }

    public function storeBulk(StoreBulkInstallmentRequest $request)
    {
        try {
            $schemeId = $request->scheme_id;
            $installments = $request->installments;

            $dataToInsert = [];
            $now = now();

            foreach ($installments as $inst) {
                $dataToInsert[] = [
                    'scheme_id' => $schemeId,
                    'installment_number' => $inst['installment_number'],
                    'amount' => $inst['amount'],
                    'draw_date' => $inst['draw_date'],
                    // Added draw_date_end, falling back to null if it's missing just in case
                    'draw_date_end' => $inst['draw_date_end'] ?? null, 
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }

            // Using upsert prevents errors if an installment already exists. 
            // It will update existing ones and insert new ones based on scheme_id + installment_number.
                        $admin = auth('admin')->user() ?? auth('sanctum')->user();
            ActivityLog::create([
                'admin_id' => $admin?->id,
                'admin_name' => $admin?->name ?? 'System',
                'action' => 'updated',
                'model_type' => 'Installment',
                'model_id' => $schemeId,
                'record_label' => count($dataToInsert) . ' Installments upserted for Scheme #' . $schemeId,
                'old_values' => null,
                'new_values' => ['scheme_id' => $schemeId, 'count' => count($dataToInsert)],
                'ip_address' => request()->ip(),
                'user_agent' => request()->userAgent(),
                'created_at' => now(),
            ]);

            Installment::upsert(
                $dataToInsert,
                ['scheme_id', 'installment_number'], // Unique columns to check
                ['amount', 'draw_date', 'draw_date_end', 'updated_at'] // Added draw_date_end here to allow edits
            );

            return response()->json([
                'success' => true,
                'message' => count($dataToInsert) . ' Installments added successfully'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }

    // You can also add an endpoint to fetch installments for a specific scheme 
    // to populate the frontend table later
    public function getByScheme($schemeId)
    {
        $installments = Installment::where('scheme_id', $schemeId)
            ->orderBy('installment_number', 'asc')
            ->get();
            
        // Return wrapped response so frontend can handle consistently
        return response()->json([
            'success' => true,
            'data' => $installments
        ]);
    }
    public function destroy($id)
{
    $installment = Installment::find($id);
    if (!$installment) {
        return response()->json(['message' => 'Not found'], 404);
    }
    $installment->delete();
    return response()->json(['message' => 'Deleted successfully']);
}
}