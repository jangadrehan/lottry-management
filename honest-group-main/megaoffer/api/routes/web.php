<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome_api');
});
Route::get('/link', function () {
    Artisan::call('storage:link');
    

// Route::get('/fix-storage', function () {
//     Artisan::call('storage:link');
//     return 'Storage linked!';
// });    

Route::get('/migrate-db', function () {
    \Illuminate\Support\Facades\Artisan::call('migrate', ['--force' => true]);
    return 'Database migration completed! Output: ' . \Illuminate\Support\Facades\Artisan::output();
});

});