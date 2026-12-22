<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use App\Traits\LogsActivity;

class Subscription extends Model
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
        'rent',
        'advance_balance',
        'net_total',
        'deposit',
        'remaining',
        'payment_date',
        'notes',
        'user',
    ];

    protected $casts = [
        'total_amount'    => 'decimal:2',
        'commission'      => 'decimal:2',
        'rent'            => 'decimal:2',
        'advance_balance' => 'decimal:2',
        'net_total'       => 'decimal:2',
        'deposit'         => 'decimal:2',
        'remaining'       => 'decimal:2',
        'ticket_price'    => 'decimal:2',
        'payment_date'    => 'date',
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
        return 'Sub #' . $this->id;
    }
}