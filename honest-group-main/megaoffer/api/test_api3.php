<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);
$admin = App\Models\Admin::first();
if($admin) {
    auth('admin')->login($admin);
}
$request = Illuminate\Http\Request::create('/api/admin/schemes', 'GET');
$response = $kernel->handle($request);
echo substr($response->getContent(), 0, 500);
