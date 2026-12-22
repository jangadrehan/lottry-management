<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Database\Eloquent\SoftDeletes; // ✅ add this
use App\Models\Address;

class User extends Authenticatable
{
    use HasApiTokens, Notifiable, SoftDeletes; // ✅ add SoftDeletes

    protected $fillable = [
        'name',
        'email',
        'password',
        'avatar',
        'phone',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    public function addresses()
    {
        return $this->hasMany(Address::class);
    }
}