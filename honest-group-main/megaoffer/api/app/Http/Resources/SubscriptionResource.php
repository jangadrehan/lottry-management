<?php
namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SubscriptionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'              => $this->id,
            'sub_agent_id'    => $this->sub_agent_id,
            'scheme_id'       => $this->scheme_id,
            'draw_number'     => $this->draw_number,
            'ticket_count'    => $this->ticket_count,
            'ticket_price'    => $this->ticket_price,
            'total_amount'    => $this->total_amount,
            'commission'      => $this->commission,
            'rent'            => $this->rent,
            'advance_balance' => $this->advance_balance,
            'net_total'       => $this->net_total,
            'deposit'         => $this->deposit,
            'remaining'       => $this->remaining,
            'payment_date'    => $this->payment_date,
            'notes'           => $this->notes,
            'sub_agent'       => $this->whenLoaded('subAgent', fn() => [
                'id'             => $this->subAgent->id,
                'name'           => $this->subAgent->name,
                'sub_agent_code' => $this->subAgent->sub_agent_code,
                'phone'          => $this->subAgent->phone,
                'village'        => $this->subAgent->village,
                'photo'          => $this->subAgent->photo,
                'agent'          => $this->subAgent->agent ? [
                    'id'         => $this->subAgent->agent->id,
                    'name'       => $this->subAgent->agent->name,
                    'agent_code' => $this->subAgent->agent->agent_code,
                ] : null,
            ]),
            'scheme'          => $this->whenLoaded('scheme', fn() => [
                'id'   => $this->scheme->id,
                'name' => $this->scheme->name,
            ]),
            'created_at'      => $this->created_at,
        ];
    }
}