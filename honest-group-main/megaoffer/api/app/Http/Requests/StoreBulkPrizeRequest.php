<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreBulkPrizeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return in_array(auth('admin')->user()?->role_id, [1,2,3,4,5,6]);
    }

    public function rules(): array
    {
        return [
            'scheme_id' => 'required|exists:schemes,id',
            'installment_id' => 'required|exists:installments,id',
            'rewards' => 'required|array|min:1', // The array of dynamically added rows
            'rewards.*.prize_name' => 'required|string|max:255',
            'rewards.*.prize_amount' => 'required|numeric|min:0',
            'rewards.*.prize_number' => 'nullable|string',
            'rewards.*.draw_date' => 'nullable|date',
            'rewards.*.how_often' => 'nullable|integer',
        ];
    }
}