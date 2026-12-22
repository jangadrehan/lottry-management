<?php
/**
 * ONE-TIME REPAIR — make pending/advance data match the new payment rules:
 *   • Extra paid in a draw REALLY clears earlier draws' remaining (oldest first)
 *   • Only the leftover extra stays as advance_balance (on the last overpaying draw)
 *   • Deposit attribution never moves (payment stays in the draw that received it)
 *
 * Run once: php repair_pending_advances.php
 */
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;

$groups = DB::table('subscriptions')
    ->select('sub_agent_id', 'scheme_id')
    ->groupBy('sub_agent_id', 'scheme_id')
    ->get();

foreach ($groups as $g) {
    $rows = DB::table('subscriptions')
        ->where('sub_agent_id', $g->sub_agent_id)
        ->where('scheme_id', $g->scheme_id)
        ->orderBy('draw_number')
        ->orderBy('id')
        ->get();

    if ($rows->isEmpty()) {
        continue;
    }

    // Group rows per draw: net = net_total sum, deposit = deposit sum
    $draws = [];
    foreach ($rows as $r) {
        $dn = (int) $r->draw_number;
        if (!isset($draws[$dn])) {
            $draws[$dn] = ['net' => 0.0, 'deposit' => 0.0, 'rows' => []];
        }
        $draws[$dn]['net'] += (float) $r->net_total;
        $draws[$dn]['deposit'] += (float) $r->deposit;
        $draws[$dn]['rows'][] = $r;
    }

    $updates = []; // [id => [remaining, advance]]
    $credit = 0.0;

    foreach ($draws as $dn => $d) {
        // This draw's real shortfall
        $shortfall = max(0.0, $d['net'] - $d['deposit']);

        if ($shortfall > 0 && $credit > 0) {
            // Earlier overpayment covers this shortfall
            $use = min($shortfall, $credit);
            $shortfall -= $use;
            $credit -= $use;
        }

        // Write the shortfall onto this draw's rows (rows already carry their
        // own remaining split; scale it down proportionally to be safe)
        $rowRemainingSum = 0.0;
        foreach ($d['rows'] as $r) {
            $rowRemainingSum += max(0.0, (float) $r->remaining);
        }

        if ($rowRemainingSum > 0) {
            $factor = $shortfall / $rowRemainingSum;
            foreach ($d['rows'] as $r) {
                $updates[$r->id] = ['remaining' => max(0.0, (float) $r->remaining) * $factor];
            }
        } elseif ($shortfall == 0.0) {
            foreach ($d['rows'] as $r) {
                $updates[$r->id] = ['remaining' => 0.0];
            }
        }

        // Overpayment in this draw becomes credit for the NEXT draws
        if ($d['deposit'] > $d['net']) {
            $credit += $d['deposit'] - $d['net'];
        }
    }

    // Reset all advances, then park leftover credit on the LAST overpaying draw
    foreach ($rows as $r) {
        $updates[$r->id]['advance'] = 0.0;
    }
    if ($credit > 0) {
        $lastOverpayId = null;
        foreach ($draws as $d) {
            if ($d['deposit'] > $d['net']) {
                $lastOverpayId = $d['rows'][count($d['rows']) - 1]->id;
            }
        }
        if ($lastOverpayId) {
            $updates[$lastOverpayId]['advance'] = $credit;
        }
    }

    foreach ($updates as $id => $vals) {
        DB::table('subscriptions')->where('id', $id)->update([
            'remaining' => round($vals['remaining'], 2),
            'advance_balance' => round($vals['advance'], 2),
        ]);
    }

    echo "sub_agent {$g->sub_agent_id} / scheme {$g->scheme_id}: repaired ("
        . count($updates) . " rows, leftover advance " . round($credit, 2) . ")\n";
}

echo "DONE\n";
