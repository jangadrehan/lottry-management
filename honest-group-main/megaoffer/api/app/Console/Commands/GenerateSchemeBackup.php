<?php

namespace App\Console\Commands;

use App\Models\Scheme;
use App\Models\Management;
use App\Models\FieldMaster;
use App\Models\Agent;
use App\Models\SubAgent;
use App\Models\Customer;
use App\Models\Subscription;
use App\Models\Winner;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Barryvdh\DomPDF\Facade\Pdf;

class GenerateSchemeBackup extends Command
{
    protected $signature = 'backup:generate {jobId} {schemeId}';
    protected $description = 'Generates a scheme backup PDF in the background (spawned per-request, no queue worker needed)';

    public function handle(): int
    {
        $jobId = $this->argument('jobId');
        $id = (int) $this->argument('schemeId');
        $cacheKey = "scheme_backup:{$jobId}";

        try {
            Cache::put($cacheKey, ['status' => 'processing'], now()->addHour());

            $scheme = Scheme::findOrFail($id);

            $customers = Customer::withTrashed()->where('scheme_id', $id)->get();
            $subscriptions = Subscription::withTrashed()->where('scheme_id', $id)->get();
            $winners = Winner::where('scheme_id', $id)->get();

            $subAgentIds = $customers->pluck('sub_agent_id')
                ->merge($subscriptions->pluck('sub_agent_id'))
                ->unique()->filter()->values();

            $subAgents = SubAgent::withTrashed()->withoutGlobalScopes()
                ->whereIn('id', $subAgentIds)->get();

            $agentIds = $subAgents->pluck('agent_id')->unique()->filter()->values();
            $agents = Agent::withTrashed()->withoutGlobalScopes()
                ->whereIn('id', $agentIds)->get();

            $fieldMasterIds = $agents->pluck('field_master_id')->unique()->filter()->values();
            $fieldMasters = FieldMaster::withTrashed()->withoutGlobalScopes()
                ->whereIn('id', $fieldMasterIds)->get();

            $managementIds = $fieldMasters->pluck('management_id')->unique()->filter()->values();
            $managements = Management::withTrashed()
                ->whereIn('id', $managementIds)->get();

            $data = [
                'scheme'        => $scheme,
                'managements'   => $managements,
                'fieldMasters'  => $fieldMasters,
                'agents'        => $agents,
                'subAgents'     => $subAgents,
                'customers'     => $customers,
                'subscriptions' => $subscriptions,
                'winners'       => $winners,
                'generatedAt'   => now()->format('d M Y, h:i A'),
            ];

            $pdf = Pdf::setOptions([
                'isHtml5ParserEnabled' => true,
                'isRemoteEnabled'      => false,
                'defaultFont'          => 'notosansgujarati',
            ])
                ->loadView('backups.scheme', $data)
                ->setPaper('a4', 'landscape');

            $safeName = preg_replace('/[^A-Za-z0-9_-]/', '_', $scheme->scheme_name);
            $fileName = 'Scheme_' . $id . '_' . $safeName . '_Backup_' . now()->format('Y-m-d') . '.pdf';
            $relativePath = 'backups/' . $fileName;

            Storage::disk('local')->put($relativePath, $pdf->output());

            Cache::put($cacheKey, [
                'status'    => 'done',
                'path'      => $relativePath,
                'file_name' => $fileName,
            ], now()->addHour());

            $this->info("Backup generated: {$fileName}");
            return self::SUCCESS;

        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error("Backup command failed for scheme {$id}: " . $e->getMessage());
            Cache::put($cacheKey, [
                'status'  => 'failed',
                'message' => $e->getMessage(),
            ], now()->addHour());
            $this->error($e->getMessage());
            return self::FAILURE;
        }
    }
}