<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use App\Traits\LogsActivity;

class Customer extends Model
{
    use HasFactory, SoftDeletes, LogsActivity;

    protected $fillable = [
        'sub_agent_id',
        'scheme_id',
        'series',
        'ticket_number',
        'name',
        'village',
        'address',
        'phone',
        'gift_choice',
        'note',
        'is_active',
        'added_by',
        // DO NOT add draw_payments here
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'draw_payments' => 'array',
        'draw_marked_by' => 'array',
        'draw_payment_dates'    => 'array',   // ✅ ADD THIS
        'draw_payment_amounts'  => 'array',   // ✅ ADD THIS
    ];


    public function subAgent()
    {
        return $this->belongsTo(SubAgent::class);
    }
    // 🔥 THIS WAS MISSING — causes $customer->scheme to always be null
    public function scheme()
    {
        return $this->belongsTo(Scheme::class);
    }

    public function getActivityLabel(): ?string
    {
        return $this->name;
    }
}
