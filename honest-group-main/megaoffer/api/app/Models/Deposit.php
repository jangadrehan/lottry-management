<?php

namespace App\Models;

use App\Traits\LogsActivity;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Deposit extends Model
{
    use HasFactory, SoftDeletes, LogsActivity;

    protected $fillable = [
        'sub_agent_id',
        'scheme_id',
        'draw_number',
        'ticket_count',
        'ticket_price',
        'total_amount',
        'commission',
        'net_total',
        'deposit',
        'remaining',
        'advance_balance', // ✅ ADD THIS
        'payment_date',
        'notes',
    ];

    protected $casts = [
        'total_amount' => 'decimal:2',
        'commission'   => 'decimal:2',
        'net_total'    => 'decimal:2',
        'deposit'      => 'decimal:2',
        'remaining'    => 'decimal:2',
        'advance_balance' => 'decimal:2', // ✅ ADD THIS
        'ticket_price' => 'decimal:2',
        'payment_date' => 'date',
    ];

    public function subAgent()
    {
        return $this->belongsTo(SubAgent::class);
    }

    public function scheme()
    {
        return $this->belongsTo(Scheme::class);
    }

    public function getActivityLabel(): ?string
    {
        return 'Deposit #' . $this->id;
    }
}
