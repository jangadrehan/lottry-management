<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Traits\LogsActivity;
// use Illuminate\Database\Eloquent\SoftDeletes;

class Scheme extends Model
{
    use HasFactory, LogsActivity;
    // use SoftDeletes;

    protected $fillable = [
        'scheme_name',
        'total_draws',
        'ticket_price',
        'commission',
        'management_commission',
        'field_master_commission',
        'agent_commission',
        'sub_agent_commission',
        'draw_location',
        'gifts',
        'thumbnail',
        'is_active',
        'start_series',
        'end_series',
        'ticket_limit',
        'series_config',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'ticket_price' => 'decimal:2',
        'commission' => 'decimal:2',
        'management_commission' => 'decimal:2',
        'field_master_commission' => 'decimal:2',
        'agent_commission' => 'decimal:2',
        'sub_agent_commission' => 'decimal:2',
        'gifts' => 'array',
        'ticket_limit' => 'integer',
        'series_config' => 'array',
    ];

    protected $appends = ['thumbnail_url', 'first_draw_date', 'is_started'];

    /**
     * NUCLEAR DELETE: This automatically cleans up all related data 
     * when a scheme is deleted.
     */
    protected static function booted()
    {
        static::deleting(function ($scheme) {
            // 1. Gather all Sub Agent IDs linked to this scheme via Customers & Subscriptions
            $custSubAgentIds = \App\Models\Customer::where('scheme_id', $scheme->id)->pluck('sub_agent_id')->toArray();
            $subSubAgentIds  = \App\Models\Subscription::where('scheme_id', $scheme->id)->pluck('sub_agent_id')->toArray();
            
            $subAgentIds = collect(array_merge($custSubAgentIds, $subSubAgentIds))->unique()->filter()->values();

            // 2. Gather Agent IDs
            $agentIds = \App\Models\SubAgent::whereIn('id', $subAgentIds)->pluck('agent_id')->unique()->filter()->values();

            // 3. Gather Field Master IDs
            $fmIds = \App\Models\Agent::whereIn('id', $agentIds)->pluck('field_master_id')->unique()->filter()->values();

            // 4. Gather Management IDs
            $mIds = \App\Models\FieldMaster::whereIn('id', $fmIds)->pluck('management_id')->unique()->filter()->values();

            // 5. Delete Staff Hierarchy
            if ($mIds->isNotEmpty()) \App\Models\Management::whereIn('id', $mIds)->delete();
            if ($fmIds->isNotEmpty()) \App\Models\FieldMaster::whereIn('id', $fmIds)->delete();
            if ($agentIds->isNotEmpty()) \App\Models\Agent::whereIn('id', $agentIds)->delete();
            if ($subAgentIds->isNotEmpty()) \App\Models\SubAgent::whereIn('id', $subAgentIds)->delete();

            // 6. Delete Scheme Data
            \App\Models\Customer::where('scheme_id', $scheme->id)->delete();
            \App\Models\Subscription::where('scheme_id', $scheme->id)->delete();
            \App\Models\Winner::where('scheme_id', $scheme->id)->delete();
        });
    }

    public function getThumbnailUrlAttribute()
    {
        return $this->thumbnail ? asset('storage/' . $this->thumbnail) : null;
    }

    public function getFirstDrawDateAttribute()
    {
        $firstInstallment = $this->installments()
            ->orderBy('installment_number', 'asc')
            ->first();

        return $firstInstallment ? $firstInstallment->draw_date : null;
    }

    public function getIsStartedAttribute(): bool
    {
        $today = date('Y-m-d');
        $dates = [];

        // Check scheme-level date fields
        if ($this->first_draw_date) {
            $dates[] = \Carbon\Carbon::parse($this->first_draw_date)->format('Y-m-d');
        }
        if ($this->draw_date) {
            $dates[] = \Carbon\Carbon::parse($this->draw_date)->format('Y-m-d');
        }
        if ($this->start_date) {
            $dates[] = \Carbon\Carbon::parse($this->start_date)->format('Y-m-d');
        }

        // Check installment draw_dates from DB relationship
        $dbInstallments = $this->installments()->whereNotNull('draw_date')->pluck('draw_date');
        foreach ($dbInstallments as $dd) {
            $dates[] = \Carbon\Carbon::parse($dd)->format('Y-m-d');
        }

        // Check if earliest date has passed or is today
        if (!empty($dates)) {
            $minDate = min($dates);
            if ($today >= $minDate) {
                return true;
            }
        }

        return false;
    }

    // Relationships
    public function installments()
    {
        return $this->hasMany(Installment::class);
    }

    public function subscriptions()
    {
        return $this->hasMany(Subscription::class);
    }

    public function draws()
    {
        return $this->hasMany(Draw::class);
    }

    public function prizes()
    {
        return $this->hasMany(Prize::class);
    }

    public function customers()
    {
        return $this->hasMany(Customer::class);
    }

    public function getActivityLabel(): ?string
    {
        return $this->scheme_name;
    }
}
// namespace App\Models;

// use Illuminate\Database\Eloquent\Model;

// class Scheme extends Model
// {
//     protected $fillable = [
//         'scheme_name',
//         'total_draws',
//         'ticket_price',
//         'draw_location',
//         'gifts',
//         'thumbnail',
//         'is_active',
//         'start_series',   // 👈 added (e.g., 'A')
//         'end_series',     // 👈 added (e.g., 'N')
//         'ticket_limit',   // 👈 added (e.g., 10000)
//         'series_config',  // 👈 added (e.g., ['A' => 1000, 'B' => 2000])
//     ];

//     protected $casts = [
//         'is_active' => 'boolean',
//         'ticket_price' => 'decimal:2',
//         'gifts' => 'array',
//         'ticket_limit' => 'integer',
//         'series_config' => 'array',
//     ];

//     protected $appends = ['thumbnail_url'];

//     public function getThumbnailUrlAttribute()
//     {
//         return $this->thumbnail ? asset('storage/' . $this->thumbnail) : null;
//     }

//     // Relationships
//     public function installments()
//     {
//         return $this->hasMany(Installment::class);
//     }

//     public function subscriptions()
//     {
//         return $this->hasMany(Subscription::class);
//     }

//     public function draws()
//     {
//         return $this->hasMany(Draw::class);
//     }

//     public function prizes()
//     {
//         return $this->hasMany(Prize::class);
//     }

//     public function customers()
//     {
//         return $this->hasMany(Customer::class);
//     }
// }