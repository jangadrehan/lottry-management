<?php

namespace App\Models;

use App\Traits\LogsActivity;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AgentRequest extends Model
{
    use HasFactory, LogsActivity;

    protected $fillable = [
        'name', 
        'mobile', 
        'gam', 
        'taluka', 
        'district', 
        'status'
    ];

    public function getActivityLabel(): ?string
    {
        return 'AgentRequest #' . $this->id;
    }
}
