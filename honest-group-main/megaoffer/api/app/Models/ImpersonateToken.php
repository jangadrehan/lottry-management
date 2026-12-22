<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ImpersonateToken extends Model
{
    protected $table = 'impersonate_tokens';

    protected $fillable = [
        'admin_id',
        'target_user_id',
        'token',
        'used',
        'expires_at',
        'used_at',
    ];

    protected $casts = [
        'expires_at' => 'datetime',
        'used_at'    => 'datetime',
        'used'       => 'boolean',
    ];

    // ✅ admin table se relation
    public function admin()
    {
        return $this->belongsTo(Admin::class, 'admin_id');
    }

    // ✅ registrations table se relation
    public function targetUser()
    {
        return $this->belongsTo(Registration::class, 'target_user_id');
    }

    public function isExpired(): bool
    {
        return $this->expires_at->isPast();
    }

    public function isValid(): bool
    {
        return !$this->used && !$this->isExpired();
    }
}
