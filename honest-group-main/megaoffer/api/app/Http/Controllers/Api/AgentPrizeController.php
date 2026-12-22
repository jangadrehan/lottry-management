<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
// use App\Http\Requests\StoreBulkPrizeRequest; // Use appropriate request validation
use App\Models\AgentPrize;

class AgentPrizeController extends Controller
{
    // Fetch ALL agent rewards for the List page
    public function index()
    {
        // 'with' loads the relationships so React can display the Scheme Name and Inst Number
        $prizes = AgentPrize::with(['scheme', 'installment'])->latest()->get();
        return response()->json($prizes);
    }

    // Handle Delete button on the list page
    public function destroy($id)
    {
        try {
            $prize = AgentPrize::findOrFail($id);
            $prize->delete();
            
            return response()->json([
                'success' => true,
                'message' => 'Agent Reward deleted successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete agent reward'
            ], 500);
        }
    }

    // Store Bulk Agent Rewards
    public function storeBulk(Request $request) 
    {
        try {
            $schemeId = $request->scheme_id;
            $installmentId = $request->installment_id;
            $rewards = $request->rewards;

            $dataToInsert = [];
            $now = now();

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

            AgentPrize::insert($dataToInsert);

            return response()->json([
                'success' => true,
                'message' => count($dataToInsert) . ' Agent Rewards added successfully!'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to save agent rewards: ' . $e->getMessage()
            ], 500);
        }
    }

    // Fetch existing agent rewards for the edit page
    public function getBySchemeAndInstallment($schemeId, $installmentId)
    {
        $prizes = AgentPrize::where('scheme_id', $schemeId)
                       ->where('installment_id', $installmentId)
                       ->orderBy('id', 'asc')
                       ->get();
                       
        return response()->json($prizes);
    }

    // Safely update the matrix
    public function updateBulk(Request $request)
    {
        try {
            $schemeId = $request->scheme_id;
            $installmentId = $request->installment_id;
            $rewards = $request->rewards;

            // 1. Get IDs of the rewards coming from the frontend
            $incomingIds = collect($rewards)->pluck('id')->filter()->toArray();

            // 2. Delete any rewards that exist in the database for this scheme/installment 
            // but were REMOVED from the matrix on the frontend
            AgentPrize::where('scheme_id', $schemeId)
                 ->where('installment_id', $installmentId)
                 ->whereNotIn('id', $incomingIds)
                 ->delete();

            // 3. Loop through the incoming matrix and update or create them
            foreach ($rewards as $reward) {
                AgentPrize::updateOrCreate(
                    [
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
                'message' => 'Agent Rewards matrix updated successfully!'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update agent rewards: ' . $e->getMessage()
            ], 500);
        }
    }
}