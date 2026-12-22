<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$fms = \App\Models\FieldMaster::withoutGlobalScope('not_promoted')
    ->select('field_masters.*')
    ->addSelect([
        'total_tickets' => \App\Models\Customer::selectRaw('count(*)')
            ->whereIn('sub_agent_id', \App\Models\SubAgent::select('id')
                ->whereIn('agent_id', \App\Models\Agent::select('id')
                    ->whereColumn('field_master_id', 'field_masters.id')
                )
            )
    ])->get();

foreach($fms as $fm) {
    echo "FM: {$fm->name}, Tickets: {$fm->total_tickets}\n";
}
