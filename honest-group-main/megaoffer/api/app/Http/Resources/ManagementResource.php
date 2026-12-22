<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ManagementResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'scheme_id' => $this->scheme_id, // ✅ ADD THIS LINE
            'user_id' => $this->user_id,
            'management_code' => $this->management_code,
            'name' => $this->name,
            'mobile' => $this->mobile,
            'city' => $this->city,
            'address' => $this->address,
            'commission' => $this->commission,
            'photo' => $this->photo,
            'is_active' => $this->is_active,
            'created_at' => $this->created_at,
            'deleted_at' => $this->deleted_at,
            'is_promoted' => $this->is_promoted,
            'promoted_to_type' => $this->promoted_to_type,
            'promoted_to_id' => $this->promoted_to_id,
            'promoted_from_type' => $this->promoted_from_type,
            'promoted_from_id' => $this->promoted_from_id,
        ];
    }
}