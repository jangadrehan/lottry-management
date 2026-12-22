<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Scheme; // ✅ Make sure to import Scheme if needed
use App\Traits\LogsActivity;

class CommissionRate extends Model
{
    use LogsActivity;

    protected $fillable = ['owner_type', 'owner_id', 'scheme_id', 'commission'];

    /**
     * ✅ ADD THIS: Defines the relationship to the Scheme model
     */
    public function scheme()
    {
        return $this->belongsTo(Scheme::class, 'scheme_id');
    }

    /**
     * Optional but good practice: Polymorphic relationship back to SubAgent / Agent
     */
    public function owner()
    {
        return $this->morphTo();
    }

    public function getActivityLabel(): ?string
    {
        return $this->owner_type . ' #' . $this->owner_id;
    }
}