<?php


// ====================================================================================================================

// app/Models/Admin.php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use App\Traits\LogsActivity;

class Admin extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable, SoftDeletes, LogsActivity;

    protected $table = 'admin';

    protected $fillable = [
        'name', 'email','phone', 'password', 'avatar',
        'role_id', 'two_factor_secret', 'two_factor_enabled',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected $casts = ['email_verified_at' => 'datetime'];

    /* ── Relations ── */

    public function adminRoles()
    {
        return $this->hasMany(AdminRole::class);
    }

    /* Helper: [3, 4, 5] jaise role IDs array */
    public function getRoleIds(): array
    {
        return $this->adminRoles()->pluck('role_id')->toArray();
    }

    /* Helper: specific role ka record (e.g. Management object) */
    public function getRoleRecord(int $roleId)
    {
        $pivot = $this->adminRoles()->where('role_id', $roleId)->first();
        return $pivot ? $pivot->roleRecord() : null;
    }

    public function hasRole(int $roleId): bool
    {
        return $this->adminRoles()->where('role_id', $roleId)->exists();
    }

    public function getActivityLabel(): ?string
    {
        return $this->name;
    }
}