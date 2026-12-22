<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use App\Models\Scheme;

class StoreBulkInstallmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return in_array(auth('admin')->user()?->role_id, [1,2,3,4,5,6]);
    }

    public function rules(): array
    {
        return [
            'scheme_id' => 'required|exists:schemes,id',
            'installments' => 'required|array|min:1',
            'installments.*.installment_number' => 'required|integer|min:1',
            'installments.*.amount' => 'required|numeric|min:0',
            'installments.*.draw_date' => 'required|date',
        ];
    }

    // Optional but recommended: Add an extra check to ensure they don't exceed total_draws
    public function withValidator($validator)
    {
        $validator->after(function ($validator) {
            $scheme = Scheme::find($this->scheme_id);
            
            if ($scheme && count($this->installments) > $scheme->total_draws) {
                $validator->errors()->add(
                    'installments', 
                    'You cannot add more installments than the total draws allowed for this scheme ('.$scheme->total_draws.').'
                );
            }
        });
    }
}