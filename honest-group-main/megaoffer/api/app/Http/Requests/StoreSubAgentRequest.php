<?php

namespace App\Http\Requests;
 
use Illuminate\Foundation\Http\FormRequest;
 
class StoreSubAgentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }
 
    public function rules(): array
    {
        $id = $this->route('sub_agent')?->id;
 
        return [
            'agent_id'        => 'required|exists:agents,id',
            'sub_agent_code'  => "required|string|max:50|unique:sub_agents,sub_agent_code,{$id}",
            'name'            => 'required|string|max:100',
            'phone'           => "required|digits:10|unique:sub_agents,phone,{$id}",
            'village'         => 'nullable|string|max:100',
            'commission_rate' => 'nullable|numeric|min:0|max:100',
            'photo'           => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'is_active'       => 'nullable|boolean',
        ];
    }
 
    public function messages(): array
    {
        return [
            'agent_id.required'       => 'Please select a Main Agent.',
            'agent_id.exists'         => 'Selected Agent does not exist.',
            'sub_agent_code.required' => 'Sub Agent Code is required.',
            'sub_agent_code.unique'   => 'This Sub Agent Code is already taken.',
            'name.required'           => 'Name is required.',
            'phone.required'          => 'Phone number is required.',
            'phone.digits'            => 'Phone must be exactly 10 digits.',
            'phone.unique'            => 'This phone number is already registered.',
        ];
    }
}