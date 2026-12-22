<?php

namespace App\Models;

use App\Traits\LogsActivity;

use Illuminate\Database\Eloquent\Model;

class SubAgentDispatch extends Model
{
    use LogsActivity;

    protected $fillable = [
        'scheme_id',
        'installment_id',
        'sub_agent_id',
        'bill_no',
        'gifts_data'
    ];

    protected $casts = [
        'gifts_data' => 'array',
    ];

    public function getActivityLabel(): ?string
    {
        return 'SubAgentDispatch #' . $this->id;
    }
}
