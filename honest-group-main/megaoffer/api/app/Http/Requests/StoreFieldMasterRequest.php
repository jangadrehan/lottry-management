<?php

namespace App\Http\Requests;
 
use Illuminate\Foundation\Http\FormRequest;
 
class StoreFieldMasterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }
 
    public function rules(): array
    {
        // Get ID for unique ignore on update
        $id = $this->route('field_master')?->id;
 
        return [
            'fm_code'         => "required|string|max:50|unique:field_masters,fm_code,{$id}",
            'name'            => 'required|string|max:100',
            'phone'           => "required|digits:10|unique:field_masters,phone,{$id}",
            'village'         => 'nullable|string|max:100',
            'commission_rate' => 'nullable|numeric|min:0|max:100',
            'photo'           => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'is_active'       => 'nullable|boolean',
        ];
    }
 
    public function messages(): array
    {
        return [
            'fm_code.required' => 'FM Code is required.',
            'fm_code.unique'   => 'This FM Code is already taken.',
            'name.required'    => 'Name is required.',
            'phone.required'   => 'Phone number is required.',
            'phone.digits'     => 'Phone must be exactly 10 digits.',
            'phone.unique'     => 'This phone number is already registered.',
        ];
    }
}