<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class FieldMasterResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'scheme_id' => $this->scheme_id, // ✅ ADD THIS LINE
            'user_id' => $this->user_id,
            'login_email' => $this->when(
                $this->user_id !== null,
                fn() => \App\Models\Admin::withTrashed()->find($this->user_id)?->email
            ),
            'has_login_account' => $this->user_id !== null,
            'management_id' => $this->management_id,
            'fm_code' => $this->fm_code,
            'name' => $this->name,
            'phone' => $this->phone,
            'village' => $this->village,
            'address' => $this->address,
            'commission' => $this->commission,
            'photo' => $this->photo,
            'is_active' => $this->is_active,
            'is_promoted' => $this->is_promoted,
            'promoted_to_type' => $this->promoted_to_type,
            'promoted_to_management_id' => $this->promoted_to_management_id,
            'promoted_from_type' => $this->promoted_from_type,
            'promoted_from_id' => $this->promoted_from_id,
            'created_at' => $this->created_at,
            'deleted_at' => $this->deleted_at,

            // ✅ EXPOSE THESE TO REACT
            'total_tickets' => $this->total_tickets ?? 0,
            'paid_tickets'  => $this->paid_tickets ?? 0,

            // ✅ NEW: scheme-wise commission rows (only populated when
            // the controller eager-loads 'commissionRates.scheme')
            'commissions' => $this->whenLoaded('commissionRates', function () {
                return $this->commissionRates->map(fn($c) => [
                    'scheme_id' => $c->scheme_id,
                    'scheme_name' => $c->scheme?->scheme_name,
                    'commission' => (float) $c->commission,
                ])->values();
            }, []),
        ];
    }
}