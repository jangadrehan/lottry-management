<?php
namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreSubscriptionRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'sub_agent_id'    => 'required|exists:sub_agents,id',
            'scheme_id'       => 'nullable|exists:schemes,id',
            'draw_number'     => 'required|integer|min:1',
            'ticket_count'    => 'required|integer|min:0',
            'ticket_price'    => 'required|numeric|min:0',
            'commission'      => 'nullable|numeric|min:0',
            'rent'            => 'nullable|numeric|min:0',
            'advance_balance' => 'nullable|numeric',
            'deposit'         => 'required|numeric|min:0',
            'payment_date'    => 'nullable|date',
            'notes'           => 'nullable|string|max:500',
        ];
    }

    public function messages(): array
    {
        return [
            'sub_agent_id.required' => 'Sub Agent is required.',
            'sub_agent_id.exists'   => 'Selected Sub Agent does not exist.',
            'draw_number.required'  => 'Draw number is required.',
            'ticket_count.required' => 'Ticket count is required.',
            'ticket_price.required' => 'Ticket price is required.',
            'deposit.required'      => 'Deposit amount is required.',
        ];
    }
}