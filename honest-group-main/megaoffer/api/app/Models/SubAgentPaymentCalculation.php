<?php

namespace App\Models;

use App\Traits\LogsActivity;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SubAgentPaymentCalculation extends Model
{
    use HasFactory, LogsActivity;

    protected $table = 'sub_agent_payment_calculations';

    protected $fillable = [
        'sub_agent_id',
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
        'deposit' => 'float',
        'rent' => 'float',
        'advance_balance' => 'float',
        'payment_date' => 'date',
    ];

    public function subAgent()
    {
        return $this->belongsTo(SubAgent::class);
    }
    public function installment()
    {
        return $this->belongsTo(Installment::class, 'draw_number', 'draw_number');
    }
    public function scheme()
    {
        return $this->belongsTo(Scheme::class);
    }

    public function getActivityLabel(): ?string
    {
        return 'SubAgentPaymentCalculation #' . $this->id;
    }
}
