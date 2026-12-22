<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Message;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class MessageController extends Controller
{
    // GET /api/messages
    public function index()
{
    $messages = Message::with('sender')
        ->latest()
        ->get()
        ->map(function ($msg) {
            return [
                'id' => $msg->id,
                'target_group' => $msg->target_group,
                'message' => $msg->message,
                'sent_by' => $msg->sender->name ?? 'System',
                'created_at' => $msg->created_at ? $msg->created_at->toDateTimeString() : null, // ✅ Fix
            ];
        });

    return response()->json(['data' => $messages]);
}

    // POST /api/messages
    public function store(Request $request)
    {
        $request->validate([
            'target_group' => 'required|string',
            'message' => 'required|string',
        ]);

        $message = Message::create([
            'target_group' => $request->target_group,
            'message' => $request->message,
            'sent_by' => Auth::id(),
        ]);

        return response()->json([
            'message' => 'Message saved successfully!',
            'data' => $message->load('sender')
        ], 201);
    }

    // PUT /api/messages/{id}
    public function update(Request $request, $id)
    {
        $request->validate([
            'target_group' => 'required|string',
            'message' => 'required|string',
        ]);

        $message = Message::findOrFail($id);
        $message->update([
            'target_group' => $request->target_group,
            'message' => $request->message,
        ]);

        return response()->json([
            'message' => 'Message updated successfully!',
            'data' => $message->load('sender')
        ]);
    }

    // DELETE /api/messages/{id}
    public function destroy($id)
    {
        $message = Message::findOrFail($id);
        $message->delete();

        return response()->json(['message' => 'Message deleted successfully.']);
    }
}