<?php

namespace App\Http\Requests;
 
use Illuminate\Foundation\Http\FormRequest;
 
class StoreManagementRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }
 
    public function rules(): array
    {
        // Unique ignore on update
        $id = $this->route('management')?->id;
 
        return [
            'management_code' => "required|string|max:50|unique:managements,management_code,{$id}",
            'name'            => 'required|string|max:100',
            'mobile'          => "required|digits:10|unique:managements,mobile,{$id}",
            'city'            => 'required|string|max:100',
            'photo'           => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'is_active'       => 'nullable|boolean',
        ];
    }
 
    public function messages(): array
    {
        return [
            'management_code.required' => 'Management Code is required.',
            'management_code.unique'   => 'This Management Code is already taken.',
            'name.required'            => 'Name is required.',
            'mobile.required'          => 'Mobile number is required.',
            'mobile.digits'            => 'Mobile must be exactly 10 digits.',
            'mobile.unique'            => 'This mobile number is already registered.',
            'city.required'            => 'City is required.',
        ];
    }
}