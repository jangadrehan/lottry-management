<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreBulkWinnerRequest extends FormRequest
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
            // 'winners' will be an array coming from the dynamic inputs
            'winners' => 'required|array|min:1',
            'winners.*.prize_id' => 'required|exists:prizes,id',
            'winners.*.ticket_number' => 'required|string|max:255',
        ];
    }
}

