<?php

namespace App\Models;

use App\Traits\LogsActivity;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AgentPaymentCalculation extends Model
{
    use HasFactory, LogsActivity;

    protected $table = 'agent_payment_calculations';

    protected $fillable = [
        'agent_id',
        'scheme_id',
        'draw_number',
        'deposit',
        'rent',
        'advance_balance',
        'notes',
        'nondh',
        'payment_date',
        'user',
    ];

    protected $casts = [
        'deposit'         => 'float',
        'rent'            => 'float',
        'advance_balance' => 'float',
        'draw_number'     => 'integer',
        'payment_date'    => 'date',
    ];

    /* ── Relationships ── */

    public function agent(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(Agent::class, 'agent_id');
    }

    public function scheme(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(Scheme::class, 'scheme_id');
    }

    public function getActivityLabel(): ?string
    {
        return 'AgentPaymentCalculation #' . $this->id;
    }
}
