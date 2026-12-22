<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateSchemeRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
public function authorize(): bool
{
   return in_array(auth('admin')->user()?->role_id, [1,2,3,4,5,6]);
}

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
public function rules(): array
{
    return [
        'scheme_name'   => 'sometimes|required|string|max:150',
        'total_draws'   => 'sometimes|required|integer|min:1',
        'ticket_price'  => 'sometimes|required|numeric|min:0',
        'commission'    => 'nullable|numeric|min:0',
        'management_commission'    => 'nullable|numeric|min:0',
        'field_master_commission'  => 'nullable|numeric|min:0',
        'agent_commission'         => 'nullable|numeric|min:0',
        'sub_agent_commission'     => 'nullable|numeric|min:0',
        'draw_location' => 'sometimes|required|string',
        'gifts' => 'nullable|json', // 👈 accepts JSON string
        'thumbnail'     => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048', // Added
        'is_active'     => 'boolean',
        'start_series'  => 'nullable|string|max:5',
        'end_series'    => 'nullable|string|max:5',
        'ticket_limit'  => 'nullable|integer|min:1',
        'series_config' => 'nullable|json',   // 👈 ADD THIS
    ];
}
}
