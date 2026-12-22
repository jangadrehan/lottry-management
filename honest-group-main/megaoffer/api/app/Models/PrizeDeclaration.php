<?php

namespace App\Models;

use App\Traits\LogsActivity;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PrizeDeclaration extends Model
{
    use HasFactory, LogsActivity;

    protected $fillable = [
        'scheme_id',
        'declaration_date',
        'management_id',
        'field_master_id',
        'agent_id',
        'sub_agent_id',
        'gifts_data'
    ];

    // This automatically converts the JSON from the DB into a PHP array
    protected $casts = [
        'gifts_data' => 'array',
        'declaration_date' => 'date'
    ];

    public function getActivityLabel(): ?string
    {
        return 'PrizeDeclaration #' . $this->id;
    }
}
