<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$data = \DB::table('subscriptions')->where('sub_agent_id', 1957)->get();
echo json_encode($data);
