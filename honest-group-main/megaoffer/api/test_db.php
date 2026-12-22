<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$subAgentId = 1957;
$schemeId = 36;
$lastDrawNumber = 13;

$ledgerTotals = \DB::table('subscriptions')
    ->where('scheme_id', $schemeId)
    ->where('sub_agent_id', $subAgentId)
    ->whereNull('deleted_at')
    ->where('draw_number', '<=', $lastDrawNumber)
    ->select(
        'sub_agent_id',
        \DB::raw('SUM(net_total) as total_charged'),
        \DB::raw('SUM(deposit) as total_deposited')
    )
    ->groupBy('sub_agent_id')
    ->first();

if ($ledgerTotals) {
    $charged = (float) $ledgerTotals->total_charged;
    $deposited = (float) $ledgerTotals->total_deposited;
    $pending = max(0.0, $charged - $deposited);
    echo "Charged: $charged, Deposited: $deposited, Pending: $pending\n";
} else {
    echo "No records found\n";
}

$all = \DB::table('subscriptions')
    ->where('scheme_id', $schemeId)
    ->where('sub_agent_id', $subAgentId)
    ->whereNull('deleted_at')
    ->orderBy('draw_number')
    ->get(['draw_number', 'net_total', 'deposit']);
    
foreach($all as $a) {
    echo "Draw {$a->draw_number}: Net {$a->net_total}, Dep {$a->deposit}\n";
}
