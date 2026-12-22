<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreBulkPrizeRequest;
use App\Models\Prize;

class PrizeController extends Controller
{


// Add this to fetch ALL rewards for the List page
    public function index()
    {
        // 'with' loads the relationships so React can display the Scheme Name and Inst Number
        $prizes = Prize::with(['scheme', 'installment'])->latest()->get();
        return response()->json($prizes);
    }

    // Add this to handle the Delete button on the list page
    public function destroy($id)
    {
        try {
            $prize = Prize::findOrFail($id);
            $prize->delete();
            
            return response()->json([
                'success' => true,
                'message' => 'Reward deleted successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete reward'
            ], 500);
        }
    }
    public function storeBulk(StoreBulkPrizeRequest $request)
    {
        try {
            $schemeId = $request->scheme_id;
            $installmentId = $request->installment_id;
            $rewards = $request->rewards;

            $dataToInsert = [];
            $now = now();

            // Loop through the matrix rows sent from React
            foreach ($rewards as $reward) {
                $dataToInsert[] = [
                    'scheme_id'      => $schemeId,
                    'installment_id' => $installmentId,
                    'prize_name'     => $reward['prize_name'],
                    'prize_amount'   => $reward['prize_amount'],
                    'prize_number'   => $reward['prize_number'] ?? null,
                    'draw_date'      => $reward['draw_date'] ?? null,
                    'how_often'      => $reward['how_often'] ?? null,
                    'created_at'     => $now,
                    'updated_at'     => $now,
                ];
            }

            // Perform bulk insert for maximum performance
            Prize::insert($dataToInsert);

            return response()->json([
                'success' => true,
                'message' => count($dataToInsert) . ' Rewards added successfully!'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to save rewards: ' . $e->getMessage()
            ], 500);
        }
    }
    // Add this to fetch existing rewards for the edit page
    public function getBySchemeAndInstallment($schemeId, $installmentId)
    {
        $prizes = Prize::where('scheme_id', $schemeId)
                       ->where('installment_id', $installmentId)
                       ->orderBy('id', 'asc')
                       ->get();
                       
        return response()->json($prizes);
    }

    // Add this to safely update the matrix
    public function updateBulk(\Illuminate\Http\Request $request)
    {
        try {
            $schemeId = $request->scheme_id;
            $installmentId = $request->installment_id;
            $rewards = $request->rewards;

            // 1. Get IDs of the rewards coming from the frontend
            $incomingIds = collect($rewards)->pluck('id')->filter()->toArray();

            // 2. Delete any rewards that exist in the database for this scheme/installment 
            // but were REMOVED from the matrix on the frontend
            Prize::where('scheme_id', $schemeId)
                 ->where('installment_id', $installmentId)
                 ->whereNotIn('id', $incomingIds)
                 ->delete();

            // 3. Loop through the incoming matrix and update or create them
            foreach ($rewards as $reward) {
                Prize::updateOrCreate(
                    [
                        // If it has an ID, update it. If not, it's a new row, so create it.
                        'id' => $reward['id'] ?? null 
                    ],
                    [
                        'scheme_id'      => $schemeId,
                        'installment_id' => $installmentId,
                        'prize_name'     => $reward['prize_name'],
                        'prize_amount'   => $reward['prize_amount'],
                        'prize_number'   => $reward['prize_number'] ?? null,
                        'draw_date'      => $reward['draw_date'] ?? null,
                        'how_often'      => $reward['how_often'] ?? null,
                    ]
                );
            }

            return response()->json([
                'success' => true,
                'message' => 'Rewards matrix updated successfully!'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update rewards: ' . $e->getMessage()
            ], 500);
        }
    }
}