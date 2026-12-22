<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Expense;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ExpenseController extends Controller
{
    // --- ADDED THIS METHOD ---
    public function index()
    {
        // Fetch all expenses, including the related category data, ordered by newest first
        $expenses = Expense::with('category')->latest()->get();

        return response()->json([
            'success' => true,
            'data' => $expenses
        ]);
    }

    public function show($id)
    {
        $expense = Expense::findOrFail($id);

        // Map tags to match the expected format in React if necessary
        if ($expense->tags) {
            $expense->tags = array_map(function ($tag) {
                return ['id' => $tag];
            }, $expense->tags);
        }

        return response()->json([
            'success' => true,
            'data' => $expense
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'category_id' => 'required|exists:expense_categories,id',
            'name' => 'required|string|max:255',
            'amount' => 'required|numeric|min:0',
            'expense_date' => 'required|date',
            'reference_number' => 'nullable|string|max:255',
            'vendor_name' => 'nullable|string|max:255',
            'vendor_contact' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'notes' => 'nullable|string',
            'tags' => 'nullable|string', // Comes as stringified JSON from React
            'receipt' => 'nullable|file|mimes:png,jpg,jpeg,webp,pdf|max:10240', // max 10MB
        ]);

        if ($request->has('tags')) {
            $validated['tags'] = json_decode($request->tags, true);
        }

        if ($request->hasFile('receipt')) {
            $validated['receipt'] = $request->file('receipt')->store('receipts', 'public');
        }

        $expense = Expense::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Expense added successfully',
            'data' => $expense
        ]);
    }

    public function update(Request $request, $id)
    {
        $expense = Expense::findOrFail($id);

        $validated = $request->validate([
            'category_id' => 'required|exists:expense_categories,id',
            'name' => 'required|string|max:255',
            'amount' => 'required|numeric|min:0',
            'expense_date' => 'required|date',
            'reference_number' => 'nullable|string|max:255',
            'vendor_name' => 'nullable|string|max:255',
            'vendor_contact' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'notes' => 'nullable|string',
            'tags' => 'nullable|string',
            'receipt' => 'nullable|file|mimes:png,jpg,jpeg,webp,pdf|max:10240',
        ]);

        if ($request->has('tags')) {
            $validated['tags'] = json_decode($request->tags, true);
        }

        // Handle File Removal
        if ($request->input('remove_receipt') == '1') {
            if ($expense->getRawOriginal('receipt')) {
                Storage::disk('public')->delete($expense->getRawOriginal('receipt'));
            }
            $validated['receipt'] = null;
        }

        // Handle File Upload
        if ($request->hasFile('receipt')) {
            // Delete old file if exists
            if ($expense->getRawOriginal('receipt')) {
                Storage::disk('public')->delete($expense->getRawOriginal('receipt'));
            }
            $validated['receipt'] = $request->file('receipt')->store('receipts', 'public');
        }

        $expense->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Expense updated successfully',
            'data' => $expense
        ]);
    }

    // --- ADDED THIS METHOD ---
    public function destroy($id)
    {
        $expense = Expense::findOrFail($id);

        // Delete the physical receipt file from storage if it exists
        if ($expense->getRawOriginal('receipt')) {
            Storage::disk('public')->delete($expense->getRawOriginal('receipt'));
        }

        $expense->delete();

        return response()->json([
            'success' => true,
            'message' => 'Expense deleted successfully'
        ]);
    }
}