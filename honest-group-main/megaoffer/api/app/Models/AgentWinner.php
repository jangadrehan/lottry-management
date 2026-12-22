<?php

namespace App\Models;

use App\Traits\LogsActivity;

use Illuminate\Database\Eloquent\Model;

class AgentWinner extends Model
{
    use LogsActivity;

    protected $table = 'agent_winners';

    protected $fillable = [
        'scheme_id',
        'installment_id',
        'prize_id',
        'sub_index',
        'ticket_number',
    ];

    public function scheme()
    {
        return $this->belongsTo(Scheme::class);
    }

    public function installment()
    {
        return $this->belongsTo(Installment::class);
    }

    public function prize()
    {
        return $this->belongsTo(AgentPrize::class, 'prize_id');
    }

    public function getActivityLabel(): ?string
    {
        return $this->ticket_number;
    }
}
