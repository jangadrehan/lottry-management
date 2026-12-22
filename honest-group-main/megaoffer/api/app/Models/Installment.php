<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Traits\LogsActivity;

class Installment extends Model
{
    use LogsActivity;

    protected $fillable = [
        'scheme_id',
        'installment_number',
        'amount',
        'draw_date',
        'draw_date_end'
    ];

    public function scheme()
    {
        return $this->belongsTo(Scheme::class);
    }

    public function getActivityLabel(): ?string
    {
        return 'Installment #' . $this->installment_number;
    }
}