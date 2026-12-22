<?php

namespace App\Jobs;

use App\Models\Scheme;
use App\Models\Management;
use App\Models\FieldMaster;
use App\Models\Agent;
use App\Models\SubAgent;
use App\Models\Customer;
use App\Models\Subscription;
use App\Models\Winner;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class GenerateSchemeBackupJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected string $jobId;
    protected int $schemeId;

    public function __construct(string $jobId, int $schemeId)
    {
        $this->jobId = $jobId;
        $this->schemeId = $schemeId;
    }

    public function handle(): void
    {
        set_time_limit(0);
        ignore_user_abort(true);
        ini_set('memory_limit', '512M');

        $cacheKey = "scheme_backup:{$this->jobId}";

        try {
            Cache::put($cacheKey, ['status' => 'processing'], now()->addHour());

            // 1. Fetch Scheme
            $scheme = Scheme::findOrFail($this->schemeId);

            // 2. Fast SQL counts
            $totalCustomers = Customer::withTrashed()->where('scheme_id', $this->schemeId)->count();
            $totalSubscriptions = Subscription::withTrashed()->where('scheme_id', $this->schemeId)->count();
            $totalWinners = Winner::where('scheme_id', $this->schemeId)->count();

            // Extract IDs hierarchically
            $subAgentIds = Customer::withTrashed()->where('scheme_id', $this->schemeId)->distinct()->pluck('sub_agent_id')
                ->merge(Subscription::withTrashed()->where('scheme_id', $this->schemeId)->distinct()->pluck('sub_agent_id'))
                ->unique()->filter()->values();

            $subAgents = SubAgent::withTrashed()->withoutGlobalScopes()->whereIn('id', $subAgentIds)->get();
            $totalSubAgents = $subAgents->count();

            $agentIds = $subAgents->pluck('agent_id')->unique()->filter()->values();
            $agents = Agent::withTrashed()->withoutGlobalScopes()->whereIn('id', $agentIds)->get();
            $totalAgents = $agents->count();

            $fieldMasterIds = $agents->pluck('field_master_id')->unique()->filter()->values();
            $fieldMasters = FieldMaster::withTrashed()->withoutGlobalScopes()->whereIn('id', $fieldMasterIds)->get();
            $totalFieldMasters = $fieldMasters->count();

            $managementIds = $fieldMasters->pluck('management_id')->unique()->filter()->values();
            $managements = Management::withTrashed()->whereIn('id', $managementIds)->get();
            $totalManagements = $managements->count();

            // 3. Prepare File Stream
            $safeName = preg_replace('/[^A-Za-z0-9_-]/', '_', $scheme->scheme_name);
            $fileName = 'Scheme_' . $this->schemeId . '_' . $safeName . '_FullBackup_' . now()->format('Y-m-d') . '.html';
            $relativePath = 'backups/' . $fileName;
            $fullPath = storage_path('app/' . $relativePath);

            if (!file_exists(dirname($fullPath))) {
                mkdir(dirname($fullPath), 0755, true);
            }

            $handle = fopen($fullPath, 'w');

            // Write Dashboard Header & Summary Navigation
            fwrite($handle, $this->getHtmlHeader(
                $scheme, $totalManagements, $totalFieldMasters, $totalAgents, 
                $totalSubAgents, $totalCustomers, $totalSubscriptions, $totalWinners
            ));

            // ==========================================
            // SECTION 1: MANAGEMENTS TABLE (ID Removed)
            // ==========================================
            fwrite($handle, $this->getSectionHeader('managements', '🏢 Managements', 'text-dark', $totalManagements, ['Code', 'Name', 'Mobile', 'City', 'Address', 'Commission', 'Active', 'Created At']));
            foreach ($managements as $m) {
                $row = sprintf(
                    "<tr><td>%s</td><td><b>%s</b></td><td>%s</td><td>%s</td><td>%s</td><td>₹%s</td><td>%s</td><td>%s</td></tr>\n",
                    htmlspecialchars((string)($m->code ?? $m->management_code ?? '-')), htmlspecialchars($m->name ?? 'N/A'), htmlspecialchars((string)($m->mobile ?? $m->phone ?? '-')),
                    htmlspecialchars($m->city ?? '-'), htmlspecialchars($m->address ?? '-'), number_format((float)($m->commission ?? 0), 2),
                    $m->deleted_at ? "<span class='badge bg-red'>No</span>" : "<span class='badge bg-green'>Yes</span>",
                    $m->created_at ? $m->created_at->format('Y-m-d H:i:s') : '-'
                );
                fwrite($handle, $row);
            }
            fwrite($handle, "</tbody></table></div>");

            // ==========================================
            // SECTION 2: FIELD MASTERS TABLE (ID Removed & Code Fallback Fixed)
            // ==========================================
            fwrite($handle, $this->getSectionHeader('field-masters', '👔 Field Masters', 'text-dark', $totalFieldMasters, ['Management ID', 'Code', 'Name', 'Phone', 'Village', 'Address', 'Commission', 'Active', 'Created At']));
            foreach ($fieldMasters as $fm) {
                $row = sprintf(
                    "<tr><td>%s</td><td>%s</td><td><b>%s</b></td><td>%s</td><td>%s</td><td>%s</td><td>₹%s</td><td>%s</td><td>%s</td></tr>\n",
                    htmlspecialchars((string)($fm->management_id ?? '-')), 
                    htmlspecialchars((string)($fm->field_master_code ?? $fm->code ?? $fm->fm_code ?? '-')), // Bulletproof code fetch
                    htmlspecialchars($fm->name ?? 'N/A'),
                    htmlspecialchars((string)($fm->phone ?? '-')), htmlspecialchars($fm->village ?? '-'), htmlspecialchars($fm->address ?? '-'),
                    number_format((float)($fm->commission ?? 0), 2), $fm->deleted_at ? "<span class='badge bg-red'>No</span>" : "<span class='badge bg-green'>Yes</span>",
                    $fm->created_at ? $fm->created_at->format('Y-m-d H:i:s') : '-'
                );
                fwrite($handle, $row);
            }
            fwrite($handle, "</tbody></table></div>");

            // ==========================================
            // SECTION 3: MAIN AGENTS TABLE (ID Removed)
            // ==========================================
            fwrite($handle, $this->getSectionHeader('main-agents', '🤝 Main Agents', 'text-dark', $totalAgents, ['Field Master ID', 'Code', 'Name', 'Phone', 'Village', 'Address', 'Commission', 'Active', 'Created At']));
            foreach ($agents as $a) {
                $row = sprintf(
                    "<tr><td>%s</td><td>%s</td><td><b>%s</b></td><td>%s</td><td>%s</td><td>%s</td><td>₹%s</td><td>%s</td><td>%s</td></tr>\n",
                    htmlspecialchars((string)($a->field_master_id ?? '-')), htmlspecialchars((string)($a->agent_code ?? $a->code ?? '-')), htmlspecialchars($a->name ?? 'N/A'),
                    htmlspecialchars((string)($a->phone ?? '-')), htmlspecialchars($a->village ?? '-'), htmlspecialchars($a->address ?? '-'),
                    number_format((float)($a->commission ?? 0), 2), $a->deleted_at ? "<span class='badge bg-red'>No</span>" : "<span class='badge bg-green'>Yes</span>",
                    $a->created_at ? $a->created_at->format('Y-m-d H:i:s') : '-'
                );
                fwrite($handle, $row);
            }
            fwrite($handle, "</tbody></table></div>");

            // ==========================================
            // SECTION 4: SUB AGENTS TABLE (ID Removed)
            // ==========================================
            fwrite($handle, $this->getSectionHeader('sub-agents', '🧑‍💼 Sub Agents', 'text-dark', $totalSubAgents, ['Agent ID', 'Code', 'Name', 'Phone', 'Village', 'Address', 'Commission', 'Active', 'Created At']));
            foreach ($subAgents as $sa) {
                $row = sprintf(
                    "<tr><td>%s</td><td>%s</td><td><b>%s</b></td><td>%s</td><td>%s</td><td>%s</td><td>₹%s</td><td>%s</td><td>%s</td></tr>\n",
                    htmlspecialchars((string)($sa->agent_id ?? '-')), htmlspecialchars((string)($sa->sub_agent_code ?? $sa->code ?? '-')), htmlspecialchars($sa->name ?? 'N/A'),
                    htmlspecialchars((string)($sa->phone ?? '-')), htmlspecialchars($sa->village ?? '-'), htmlspecialchars($sa->address ?? '-'),
                    number_format((float)($sa->commission ?? 0), 2), $sa->deleted_at ? "<span class='badge bg-red'>No</span>" : "<span class='badge bg-green'>Yes</span>",
                    $sa->created_at ? $sa->created_at->format('Y-m-d H:i:s') : '-'
                );
                fwrite($handle, $row);
            }
            fwrite($handle, "</tbody></table></div>");

            // ==========================================
            // SECTION 5: CUSTOMERS TABLE (50k+ Streamed, ID Removed)
            // ==========================================
            fwrite($handle, $this->getSectionHeader('customers', '👥 Customers', 'text-blue', $totalCustomers, ['Sub Agent ID', 'Series', 'Ticket No', 'Name', 'Village', 'Phone', 'Gift Choice', 'Active', 'Created At']));
            $customers = Customer::withTrashed()->where('scheme_id', $this->schemeId)->select('id', 'sub_agent_id', 'series', 'ticket_number', 'name', 'village', 'phone', 'gift_choice', 'deleted_at', 'created_at')->orderBy('id')->cursor();
            $cCount = 0;
            foreach ($customers as $c) {
                $cCount++;
                $row = sprintf(
                    "<tr><td>%s</td><td><b>%s</b></td><td style='color:#2563eb; font-weight:bold;'>%s</td><td><b>%s</b></td><td>%s</td><td>%s</td><td>%s</td><td>%s</td><td>%s</td></tr>\n",
                    htmlspecialchars((string)($c->sub_agent_id ?? '-')), htmlspecialchars((string)($c->series ?? '-')), htmlspecialchars((string)($c->ticket_number ?? '-')),
                    htmlspecialchars($c->name ?? 'N/A'), htmlspecialchars($c->village ?? '-'), htmlspecialchars((string)($c->phone ?? '-')), htmlspecialchars((string)($c->gift_choice ?? '-')),
                    $c->deleted_at ? "<span class='badge bg-red'>No</span>" : "<span class='badge bg-green'>Yes</span>",
                    $c->created_at ? $c->created_at->format('Y-m-d H:i:s') : '-'
                );
                fwrite($handle, $row);
                if ($cCount % 2000 === 0) fflush($handle);
            }
            fwrite($handle, "</tbody></table></div>");

            // ==========================================
            // SECTION 6: SUBSCRIPTIONS TABLE (Streamed, ID Removed)
            // ==========================================
            fwrite($handle, $this->getSectionHeader('subscriptions', '📄 Subscriptions', 'text-purple', $totalSubscriptions, ['Sub Agent ID', 'Draw No', 'Tickets', 'Ticket Price', 'Total', 'Commission', 'Rent', 'Deposit', 'Remaining', 'Payment Date', 'Created At']));
            $subscriptions = Subscription::withTrashed()->where('scheme_id', $this->schemeId)->select('id', 'sub_agent_id', 'draw_number', 'ticket_count', 'ticket_price', 'total_amount', 'commission', 'rent', 'deposit', 'remaining', 'payment_date', 'created_at', 'deleted_at')->orderBy('id')->cursor();
            $sCount = 0;
            foreach ($subscriptions as $s) {
                $sCount++;
                $row = sprintf(
                    "<tr><td>%s</td><td>%s</td><td>%s</td><td>₹%s</td><td><b>₹%s</b></td><td>₹%s</td><td>₹%s</td><td>₹%s</td><td style='color:#dc2626; font-weight:bold;'>₹%s</td><td>%s</td><td>%s</td></tr>\n",
                    htmlspecialchars((string)($s->sub_agent_id ?? '-')), htmlspecialchars((string)($s->draw_number ?? '-')), htmlspecialchars((string)($s->ticket_count ?? 0)),
                    number_format((float)($s->ticket_price ?? 0), 2), number_format((float)($s->total_amount ?? 0), 2), number_format((float)($s->commission ?? 0), 2),
                    number_format((float)($s->rent ?? 0), 2), number_format((float)($s->deposit ?? 0), 2), number_format((float)($s->remaining ?? 0), 2),
                    $s->payment_date ? htmlspecialchars((string)$s->payment_date) : '-', $s->created_at ? $s->created_at->format('Y-m-d H:i:s') : '-'
                );
                fwrite($handle, $row);
                if ($sCount % 2000 === 0) fflush($handle);
            }
            fwrite($handle, "</tbody></table></div>");

            // ==========================================
            // SECTION 7: WINNERS TABLE (Streamed, ID Removed)
            // ==========================================
            fwrite($handle, $this->getSectionHeader('winners', '🏆 Winners', 'text-amber', $totalWinners, ['Installment ID', 'Prize ID', 'Sub Index', 'Ticket No', 'Created At']));
            $winners = Winner::where('scheme_id', $this->schemeId)->select('id', 'installment_id', 'prize_id', 'sub_index', 'ticket_number', 'created_at')->orderBy('id')->cursor();
            $wCount = 0;
            foreach ($winners as $w) {
                $wCount++;
                $row = sprintf(
                    "<tr class='bg-amber-light'><td>%s</td><td>%s</td><td>%s</td><td><b style='font-size:15px; color:#d97706;'>%s</b></td><td>%s</td></tr>\n",
                    htmlspecialchars((string)($w->installment_id ?? '-')), htmlspecialchars((string)($w->prize_id ?? '-')), htmlspecialchars((string)($w->sub_index ?? '-')),
                    htmlspecialchars((string)($w->ticket_number ?? '')), $w->created_at ? $w->created_at->format('Y-m-d H:i:s') : '-'
                );
                fwrite($handle, $row);
                if ($wCount % 2000 === 0) fflush($handle);
            }
            fwrite($handle, "</tbody></table></div>");

            // 4. CLOSE HTML & STREAM
            fwrite($handle, "<div style='text-align:center; margin-top:40px; padding:20px; color:#888; font-size:12px;'>End of Backup Report — Generated by Wodex Web Systems</div></body></html>");
            fclose($handle);

            Cache::put($cacheKey, [
                'status'    => 'done',
                'path'      => $relativePath,
                'file_name' => $fileName,
            ], now()->addHour());

            Log::info("Full Scheme Hierarchy Backup generated successfully: {$fileName}");

        } catch (\Throwable $e) {
            Log::error("Backup job failed for scheme {$this->schemeId}: " . $e->getMessage());
            Cache::put($cacheKey, [
                'status'  => 'failed',
                'message' => $e->getMessage(),
            ], now()->addHour());
        }
    }

    private function getHtmlHeader($scheme, $mCount, $fmCount, $aCount, $saCount, $cCount, $subCount, $wCount): string
    {
        $date = now()->format('d M Y, h:i A');
        $ticketPrice = number_format((float)($scheme->ticket_price ?? 0), 2);
        
        return <<<HTML
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>{$scheme->scheme_name} - Scheme Database Backup</title>
            <style>
                body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; margin: 0; padding: 20px; background-color: #f8fafc; color: #1e293b; }
                .container { max-width: 1500px; margin: 0 auto; background: #ffffff; padding: 30px; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
                .header { border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 20px; }
                .header h1 { margin: 0 0 5px; font-size: 24px; color: #0f172a; }
                .header p { margin: 3px 0; color: #475569; font-size: 14px; }
                .records-summary { background: #f1f5f9; padding: 12px 16px; border-radius: 8px; font-weight: 600; font-size: 13px; color: #334155; margin-bottom: 25px; border-left: 4px solid #3b82f6; }
                .nav-pills { display: flex; gap: 8px; margin-bottom: 30px; background: #f8fafc; padding: 10px; border-radius: 8px; position: sticky; top: 10px; z-index: 1000; box-shadow: 0 2px 4px rgba(0,0,0,0.05); flex-wrap: wrap; border: 1px solid #e2e8f0; }
                .nav-pills a { text-decoration: none; padding: 6px 12px; border-radius: 6px; font-weight: 600; font-size: 13px; color: #334155; background: #fff; border: 1px solid #cbd5e1; }
                .nav-pills a:hover { background: #e2e8f0; }
                h3 { margin-top: 35px; padding-bottom: 10px; border-bottom: 2px solid #cbd5e1; display: flex; justify-content: space-between; align-items: center; font-size: 18px; }
                
                /* PIXEL-PERFECT STICKY SPREADSHEET CSS */
                .table-wrapper { overflow: auto; max-height: 650px; border: 1px solid #cbd5e1; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); margin-top: 10px; }
                table { width: 100%; border-collapse: separate; border-spacing: 0; margin: 0; font-size: 13px; background: #fff; }
                th, td { padding: 10px 14px; text-align: left; white-space: nowrap; border-bottom: 1px solid #e2e8f0; border-right: 1px solid #f1f5f9; }
                th { background-color: #f1f5f9; font-weight: 700; color: #0f172a; position: sticky; top: 0; z-index: 20; border-bottom: 2px solid #94a3b8; box-shadow: 0 1px 2px rgba(0,0,0,0.08); }
                tr:nth-child(even) td { background-color: #f8fafc; }
                tr:hover td { background-color: #f1f5f9; }
                
                .badge { padding: 3px 8px; border-radius: 12px; font-size: 11px; font-weight: bold; color: #fff; display: inline-block; }
                .bg-green { background-color: #10b981; }
                .bg-red { background-color: #ef4444; }
                .bg-amber { background-color: #f59e0b; }
                .bg-amber-light td { background-color: #fffbeb !important; }
                .text-amber { color: #d97706; }
                .text-blue { color: #2563eb; }
                .text-purple { color: #7c3aed; }
                .text-dark { color: #0f172a; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Scheme Database Backup</h1>
                    <p><b>Full hierarchical export:</b> Management &rarr; Field Master &rarr; Agent &rarr; Sub Agent &rarr; Customer / Subscription / Winner</p>
                    <p><b>Scheme:</b> {$scheme->scheme_name} (ID: {$scheme->id}) &bull; <b>Total Draws:</b> {$scheme->total_draws} &bull; <b>Ticket Price:</b> &#8377;{$ticketPrice} &bull; <b>Draw Location:</b> {$scheme->draw_location}</p>
                    <p><b>Generated At:</b> {$date}</p>
                </div>

                <div class="records-summary">
                    Records: {$mCount} Management, {$fmCount} Field Master, {$aCount} Main Agent, {$saCount} Sub Agent, {$cCount} Customer, {$subCount} Subscription, {$wCount} Winner
                </div>

                <div class="nav-pills">
                    <span style="align-self:center; font-weight:bold; color:#64748b; margin-right:5px;">⚡ Jump To:</span>
                    <a href="#managements">🏢 Managements ({$mCount})</a>
                    <a href="#field-masters">👔 Field Masters ({$fmCount})</a>
                    <a href="#main-agents">🤝 Main Agents ({$aCount})</a>
                    <a href="#sub-agents">🧑‍💼 Sub Agents ({$saCount})</a>
                    <a href="#customers">👥 Customers ({$cCount})</a>
                    <a href="#subscriptions">📄 Subscriptions ({$subCount})</a>
                    <a href="#winners">🏆 Winners ({$wCount})</a>
                </div>
        HTML;
    }

    private function getSectionHeader(string $id, string $title, string $colorClass, int $count, array $headers): string
    {
        $fmtCount = number_format($count);
        $thHtml = '';
        foreach ($headers as $h) {
            $thHtml .= "<th>{$h}</th>";
        }

        return <<<HTML
        <div id="{$id}">
            <h3 class="{$colorClass}">
                <span>{$title}</span>
                <span style="font-size: 13px; background: #f1f5f9; color: #475569; padding: 4px 12px; border-radius: 12px; border: 1px solid #cbd5e1;">{$fmtCount} records</span>
            </h3>
            <div class="table-wrapper">
                <table>
                    <thead>
                        <tr>{$thHtml}</tr>
                    </thead>
                    <tbody>
        HTML;
    }
}