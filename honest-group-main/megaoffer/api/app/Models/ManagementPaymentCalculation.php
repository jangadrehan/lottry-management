<?php

namespace App\Models;

use App\Traits\LogsActivity;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ManagementPaymentCalculation extends Model
{
    use HasFactory, LogsActivity;

    protected $table = 'management_payment_calculations';

    protected $fillable = [
        'management_id', 'scheme_id', 'draw_number', 'deposit', 'rent', 
        'advance_balance', 'notes', 'nondh', 'payment_date', 'user'
    ];

    protected $casts = [
        'deposit'         => 'float',
        'rent'            => 'float',
        'advance_balance' => 'float',
        'draw_number'     => 'integer',
        'payment_date'    => 'date',
    ];

    public function management()
    {
        return $this->belongsTo(Management::class, 'management_id');
    }

    public function scheme()
    {
        return $this->belongsTo(Scheme::class, 'scheme_id');
    }

    public function getActivityLabel(): ?string
    {
        return 'ManagementPaymentCalculation #' . $this->id;
    }
}
