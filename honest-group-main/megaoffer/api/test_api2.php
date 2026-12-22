<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);
// Bypass auth for test
App\Models\Admin::factory()->create(['email' => 'test@example.com', 'password' => bcrypt('password')]);
$admin = App\Models\Admin::first();
auth('admin')->login($admin);
$request = Illuminate\Http\Request::create('/api/admin/schemes', 'GET');
$response = $kernel->handle($request);
echo $response->getContent();
