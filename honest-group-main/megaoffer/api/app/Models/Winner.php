<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Traits\LogsActivity;

class Winner extends Model
{
    use LogsActivity;

    protected $fillable = [
        'scheme_id',
        'installment_id',
        'prize_id',
        'sub_index',      // ✅ ADDED — exact slot (1st/2nd/3rd winner) this winner occupies for the prize
        'ticket_number',
        'dispatch_bill_no',
        'dispatch_modify_total',
        'dispatch_sent',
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
        return $this->belongsTo(Prize::class);
    }

    public function getActivityLabel(): ?string
    {
        return 'Ticket: ' . $this->ticket_number;
    }
}