<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ActivityLog extends Model
{
    public $timestamps = false; // we only use created_at (set by DB default)

    protected $table = 'activity_logs';

    protected $fillable = [
        'admin_id',
        'admin_name',
        'action',
        'model_type',
        'model_id',
        'record_label',
        'old_values',
        'new_values',
        'ip_address',
        'user_agent',
        'created_at',
    ];

    protected $casts = [
        'old_values' => 'array',
        'new_values' => 'array',
        'created_at' => 'datetime',
    ];

    /* ── Relations ── */

    public function admin()
    {
        return $this->belongsTo(Admin::class);
    }
}
