<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SubAgentDispatch;
use Illuminate\Http\Request;

class SubAgentDispatchController extends Controller
{
    public function index(Request $request)
    {
        $request->validate([
            'scheme_id' => 'required|exists:schemes,id',
            'installment_id' => 'nullable|exists:installments,id',
        ]);

        $query = SubAgentDispatch::where('scheme_id', $request->scheme_id);
        
        if ($request->filled('installment_id')) {
            $query->where('installment_id', $request->installment_id);
        } else {
            $query->whereNull('installment_id');
        }

        return response()->json($query->get());
    }

    public function store(Request $request)
    {
        $request->validate([
            'scheme_id' => 'required|exists:schemes,id',
            'installment_id' => 'nullable|exists:installments,id',
            'dispatches' => 'required|array',
            'dispatches.*.sub_agent_id' => 'required|exists:sub_agents,id',
            'dispatches.*.bill_no' => 'nullable|string',
            'dispatches.*.gifts_data' => 'nullable|array',
        ]);

        foreach ($request->dispatches as $dispatchData) {
            SubAgentDispatch::updateOrCreate(
                [
                    'scheme_id' => $request->scheme_id,
                    'installment_id' => $request->installment_id,
                    'sub_agent_id' => $dispatchData['sub_agent_id'],
                ],
                [
                    'bill_no' => $dispatchData['bill_no'] ?? null,
                    'gifts_data' => $dispatchData['gifts_data'] ?? null,
                ]
            );
        }

        return response()->json(['message' => 'Dispatches saved successfully']);
    }
}
