<?php

namespace App\Http\Controllers; // Update this namespace if you moved the file to Api/Admin

use Illuminate\Http\Request;
use App\Models\PrizeDeclaration;

class PrizeDeclarationController extends Controller
{
    public function store(Request $request)
    {
        // 1. Validate the incoming data
        $request->validate([
            'scheme_id' => 'required',
            'declaration_date' => 'required|date',
            'hierarchy' => 'nullable|array',
            'gifts_data' => 'required|array',
        ]);

        // 2. We can either CREATE a new record every time, or UPDATE if one already exists for this date/scheme.
        // Let's use updateOrCreate so if they click "Save" twice on the same day, it updates instead of duplicates.
        $declaration = PrizeDeclaration::updateOrCreate(
            [
                'scheme_id' => $request->scheme_id,
                'declaration_date' => $request->declaration_date,
                'management_id' => $request->hierarchy['management_id'] ?? null,
                'field_master_id' => $request->hierarchy['fm_id'] ?? null,
                'agent_id' => $request->hierarchy['agent_id'] ?? null,
                'sub_agent_id' => $request->hierarchy['sub_agent_id'] ?? null,
            ],
            [
                'gifts_data' => $request->gifts_data, // The actual manual edits
            ]
        );

        // 3. Send success response back to React
        return response()->json([
            'success' => true,
            'message' => 'Prize declaration saved successfully!',
            'data' => $declaration
        ], 201);
    }
}