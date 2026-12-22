<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$fms = \App\Models\FieldMaster::withoutGlobalScope('not_promoted')
    ->select('field_masters.id', 'field_masters.name')
    ->addSelect([
        'total_tickets' => \App\Models\Customer::selectRaw('count(*)')
            ->join('sub_agents', 'sub_agents.id', '=', 'customers.sub_agent_id')
            ->join('agents', 'agents.id', '=', 'sub_agents.agent_id')
            ->whereColumn('agents.field_master_id', 'field_masters.id')
            ->whereNull('sub_agents.deleted_at')
            ->whereNull('agents.deleted_at')
            ->where('agents.is_promoted', 0)
            ->where('sub_agents.is_promoted', 0)
    ])->get();

$sql = \App\Models\FieldMaster::withoutGlobalScope('not_promoted')
    ->select('field_masters.id', 'field_masters.name')
    ->addSelect([
        'total_tickets' => \App\Models\Customer::selectRaw('count(*)')
            ->join('sub_agents', 'sub_agents.id', '=', 'customers.sub_agent_id')
            ->join('agents', 'agents.id', '=', 'sub_agents.agent_id')
            ->whereColumn('agents.field_master_id', 'field_masters.id')
            ->whereNull('sub_agents.deleted_at')
            ->whereNull('agents.deleted_at')
            ->where('agents.is_promoted', 0)
            ->where('sub_agents.is_promoted', 0)
    ])->toSql();
echo $sql . "\n";
