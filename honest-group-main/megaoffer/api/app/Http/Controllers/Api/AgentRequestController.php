<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AgentRequest;
use Illuminate\Http\Request;

class AgentRequestController extends Controller
{
    // For Admin: Fetch all requests
    public function index()
    {
        $requests = AgentRequest::latest()->get();
        
        return response()->json([
            'success' => true,
            'data' => $requests
        ]);
    }

    // For Customer: Submit a new agent request from React frontend
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'mobile' => 'required|string|max:15',
            'gam' => 'required|string|max:255',
            'taluka' => 'required|string|max:255',
            'district' => 'required|string|max:255',
        ]);

        $agentRequest = AgentRequest::create([
            'name' => $request->name,
            'mobile' => $request->mobile,
            'gam' => $request->gam,
            'taluka' => $request->taluka,
            'district' => $request->district,
            'status' => 'pending'
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Agent request submitted successfully!',
            'data' => $agentRequest
        ], 201);
    }

    // For Admin: Update request status (Approve/Reject)
    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:pending,approved,rejected'
        ]);

        $agentRequest = AgentRequest::findOrFail($id);
        $agentRequest->update(['status' => $request->status]);

        return response()->json([
            'success' => true,
            'message' => 'Status updated successfully!'
        ]);
    }

    // For Admin: Delete request if it's spam
    public function destroy($id)
    {
        $agentRequest = AgentRequest::findOrFail($id);
        $agentRequest->delete();

        return response()->json([
            'success' => true,
            'message' => 'Agent request deleted successfully!'
        ]);
    }
}