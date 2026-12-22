<?php


use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Console\Scheduling\Schedule;
use App\Http\Middleware\UseSanctumTokenFromCookie;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__ . '/../routes/web.php',
        api: __DIR__ . '/../routes/api.php',
        commands: __DIR__ . '/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {

        $middleware->alias([
            'role' => \App\Http\Middleware\CheckRole::class,
            'cookie.token' => UseSanctumTokenFromCookie::class,
        ]);


        // ✅ Cookie ko decrypt karo aur Bearer inject karo
        // BEFORE auth:admin runs
        $middleware->prependToGroup(
            'api',
            \Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse::class
        );
        $middleware->prependToGroup(
            'api',
            \App\Http\Middleware\EncryptCookies::class
        );
        $middleware->prependToGroup(
            'api',
            UseSanctumTokenFromCookie::class
        );
        $middleware->appendToGroup('api', \App\Http\Middleware\CheckMaintenance::class);
        $middleware->appendToGroup('api', \App\Http\Middleware\CheckFmSaMaintenance::class);
        $middleware->alias([
            'check.allowed.ip' => \App\Http\Middleware\CheckAllowedIp::class,
        ]);
    })
    ->withSchedule(function (Schedule $schedule) {
        $schedule->command('events:update-status')->everyMinute();
    })
    ->withExceptions(function (Exceptions $exceptions) {
        //
    })
    ->create();
