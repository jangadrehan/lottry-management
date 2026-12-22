<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class SchemeResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'id' => $this->id,
            'scheme_name' => $this->scheme_name,
            'total_draws' => $this->total_draws,
            'ticket_price' => $this->ticket_price,
            'commission' => $this->commission,
            'management_commission' => $this->management_commission,
            'field_master_commission' => $this->field_master_commission,
            'agent_commission' => $this->agent_commission,
            'sub_agent_commission' => $this->sub_agent_commission,
            'draw_location' => $this->draw_location,
            'thumbnail' => $this->thumbnail,         // The raw file path in storage
            'thumbnail_url' => $this->thumbnail_url,    // <-- This makes the frontend previews work!
            'is_active' => $this->is_active,

            // 👇 ADD THESE MISSING FIELDS 👇
            'start_series' => $this->start_series,
            'end_series' => $this->end_series,
            'ticket_limit' => $this->ticket_limit,
            'gifts' => $this->gifts,
            'series_config' => $this->series_config,
            'draw_date' => $this->draw_date,
            'start_date' => $this->start_date,
            'first_draw_date' => $this->first_draw_date,
            'installments' => $this->installments,
            'is_started' => (bool) $this->is_started,

            'created_at' => $this->created_at->toDateString(),
        ];
    }
}