<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Complaint;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ComplaintController extends Controller
{
    // GET /api/complaints — sanctum protected
    public function index()
    {
        $complaints = Complaint::with(['user', 'scheme'])
            ->latest()
            ->get()
            ->map(function ($c) {
                return [
                    'id' => $c->id,
                    'user_name' => $c->user->name ?? 'Guest',  // ✅ safe
                    'scheme' => $c->scheme->name ?? 'N/A',  // ✅ safe
                    'subject' => $c->subject,
                    'phone' => $c->phone,
                    'message' => $c->message,
                    'created_at' => $c->created_at->toDateTimeString(),
                ];
            });

        return response()->json(['data' => $complaints]);
    }

    // POST /api/complaints — public route
    public function store(Request $request)
    {
        $request->validate([
            'subject' => 'nullable|string|max:255',
            'phone' => 'nullable|string',
            'message' => 'required|string',
            'scheme_id' => 'nullable|exists:schemes,id',
        ]);

        $complaint = Complaint::create([
            'user_id' => Auth::id() ?? null,
            'scheme_id' => $request->scheme_id,
            'subject' => $request->subject,
            'phone' => $request->phone,
            'message' => $request->message,
        ]);

        return response()->json([
            'message' => 'Complaint sent successfully!',
            'data' => $complaint,
        ], 201);
    }

    // DELETE /api/complaints/{id} — sanctum protected
    public function destroy($id)
    {
        $complaint = Complaint::findOrFail($id);
        $complaint->delete();

        return response()->json(['message' => 'Complaint deleted successfully.']);
    }
}