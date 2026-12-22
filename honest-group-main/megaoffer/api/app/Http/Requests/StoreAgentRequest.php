<?php

namespace App\Http\Requests;
 
use Illuminate\Foundation\Http\FormRequest;
 
class StoreAgentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }
 
    public function rules(): array
    {
        $id = $this->route('agent')?->id;
 
        return [
            'field_master_id' => 'required|exists:field_masters,id',
            'agent_code'      => "required|string|max:50|unique:agents,agent_code,{$id}",
            'name'            => 'required|string|max:100',
            'phone'           => "required|digits:10|unique:agents,phone,{$id}",
            'village'         => 'nullable|string|max:100',
            'commission_rate' => 'nullable|numeric|min:0|max:100',
            'photo'           => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'is_active'       => 'nullable|boolean',
        ];
    }
 
    public function messages(): array
    {
        return [
            'field_master_id.required' => 'Please select a Field Master.',
            'field_master_id.exists'   => 'Selected Field Master does not exist.',
            'agent_code.required'      => 'Agent Code is required.',
            'agent_code.unique'        => 'This Agent Code is already taken.',
            'name.required'            => 'Name is required.',
            'phone.required'           => 'Phone number is required.',
            'phone.digits'             => 'Phone must be exactly 10 digits.',
            'phone.unique'             => 'This phone number is already registered.',
        ];
    }
}