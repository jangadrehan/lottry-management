<?php

namespace App\Http\Middleware;

use Illuminate\Cookie\Middleware\EncryptCookies as Middleware;

class EncryptCookies extends Middleware
{
    protected $except = [
        'admin_token',  // Plain rakho — Sanctum padhega
        'admin_user',   // Plain rakho — JS padhega
        'otp_login_email',
    ];
}
