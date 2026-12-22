<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AgentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'field_master_id' => $this->field_master_id,
            'field_master' => $this->whenLoaded('fieldMaster', function () {
                $fm = $this->fieldMaster
                    ?? \App\Models\FieldMaster::withoutGlobalScope('not_promoted')
                        ->find($this->field_master_id);

                if (!$fm)
                    return null;

                return [
                    'id' => $fm->id,
                    'name' => $fm->name,
                    'fm_code' => $fm->fm_code,
                    'is_promoted' => $fm->is_promoted,
                ];
            }),
            'agent_code' => $this->agent_code,
            'name' => $this->name,
            'phone' => $this->phone,
            'village' => $this->village,
            'address' => $this->address,
            'commission' => $this->commission,
            'photo' => $this->photo,
            'is_active' => $this->is_active,
            'created_at' => $this->created_at,
            'deleted_at' => $this->deleted_at,
            'is_promoted' => $this->is_promoted,
            'promoted_to_id' => $this->promoted_to_id,
            'promoted_to_type' => $this->promoted_to_type,
            'promoted_from_type' => $this->promoted_from_type,
            'promoted_from_id' => $this->promoted_from_id,

            'total_tickets' => $this->total_tickets ?? 0,
            'paid_tickets'  => $this->paid_tickets ?? 0,

            // ✅ scheme-wise commissions, same pattern as SubAgentResource
            'commissions' => $this->whenLoaded('commissionRates', function () {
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