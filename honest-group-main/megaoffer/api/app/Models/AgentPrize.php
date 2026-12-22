<?php

namespace App\Models;

use App\Traits\LogsActivity;

use Illuminate\Database\Eloquent\Model;

class AgentPrize extends Model
{
    use LogsActivity;

    protected $table = 'agent_prizes';

    protected $fillable = [
        'scheme_id',
        'installment_id',
        'prize_name',
        'prize_amount',
        'prize_number',
        'draw_date',
        'how_often'
    ];

    public function scheme()
    {
        return $this->belongsTo(Scheme::class);
    }

    public function installment()
    {
        return $this->belongsTo(Installment::class);
    }

    public function getActivityLabel(): ?string
    {
        return $this->prize_name;
    }
}
