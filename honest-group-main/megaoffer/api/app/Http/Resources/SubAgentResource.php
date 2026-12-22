<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SubAgentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'agent_id' => $this->agent_id,
            'agent' => $this->whenLoaded('agent', fn() => [
                'id' => $this->agent->id,
                'name' => $this->agent->name,
                'agent_code' => $this->agent->agent_code,
                'field_master' => $this->agent->fieldMaster ? [
                    'id' => $this->agent->fieldMaster->id,
                    'name' => $this->agent->fieldMaster->name,
                    'fm_code' => $this->agent->fieldMaster->fm_code,
                ] : null,
            ]),
            'sub_agent_code' => $this->sub_agent_code,
            'name' => $this->name,
            'phone' => $this->phone,
            'village' => $this->village,
            'address' => $this->address,
            'commission' => $this->commission,
            'photo' => $this->photo,
            'is_active' => $this->is_active,
            'is_promoted' => $this->is_promoted,
            'promoted_to_id' => $this->promoted_to_id,
            'promoted_to_type' => $this->promoted_to_type,
            'promoted_from_type' => $this->promoted_from_type,
            'promoted_from_id' => $this->promoted_from_id,
            'created_at' => $this->created_at,
            'deleted_at' => $this->deleted_at,
            
            // ✅ ADDED: Exposing the ticket counts to the React frontend
            'total_tickets' => $this->total_tickets ?? 0,
            'paid_tickets'  => $this->paid_tickets ?? 0,

            'commissions'    => $this->whenLoaded('commissionRates', function () {
                return $this->commissionRates->map(function ($rate) {
                    return [
                        'scheme_id'  => $rate->scheme_id,
                        'commission' => (float) $rate->commission,
                    ];
                });
            }),
        ];
    }
}