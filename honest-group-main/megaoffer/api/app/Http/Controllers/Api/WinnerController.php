<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreBulkWinnerRequest;
use App\Models\Winner;
use App\Models\Prize;
use App\Models\Customer;
use App\Models\Scheme;
use App\Models\Installment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class WinnerController extends Controller
{
    /**
     * 🔒 STRICT MATCHING: series + number must BOTH match.
     *    No fallback that ignores a series mismatch.
     */
    private function findCustomerForWinner($winner)
    {
        if (!$winner || empty($winner->ticket_number)) {
            return null;
        }

        $ticketStr = strtoupper(trim($winner->ticket_number));
        $schemeId = $winner->scheme_id;

        // Parse the searched ticket
        $numPart = (int) preg_replace('/[^0-9]/', '', $ticketStr);
        $alphaPart = preg_replace('/[^A-Z]/', '', $ticketStr);

        // Pure-alpha ticket (no digits at all) → exact match only
        if ($numPart === 0 && !preg_match('/0/', $ticketStr)) {
            return Customer::with(['subAgent.agent.fieldMaster'])
                ->where('scheme_id', $schemeId)
                ->where(DB::raw('UPPER(TRIM(ticket_number))'), $ticketStr)
                ->first();
        }

        // Build candidate number formats
        $possibleNumbers = [
            (string) $numPart,
            sprintf('%02d', $numPart),
            sprintf('%03d', $numPart),
            sprintf('%04d', $numPart),
            sprintf('%05d', $numPart),
        ];

        // Build possible full-ticket strings to match against the DB
        $possibleTickets = [];
        foreach ($possibleNumbers as $n) {
            $possibleTickets[] = $n;
            if (!empty($alphaPart)) {
                $possibleTickets[] = $alphaPart . $n;
                $possibleTickets[] = $alphaPart . '-' . $n;
                $possibleTickets[] = $alphaPart . ' ' . $n;
                $possibleTickets[] = $n . $alphaPart;
            }
        }

        $candidates = Customer::with(['subAgent.agent.fieldMaster'])
            ->where('scheme_id', $schemeId)
            ->where(function ($query) use ($possibleNumbers, $possibleTickets, $alphaPart) {
                $query->whereIn(DB::raw('UPPER(TRIM(ticket_number))'), $possibleTickets);

                if (!empty($alphaPart)) {
                    // Also match rows where series is stored separately
                    $query->orWhere(function ($q) use ($alphaPart, $possibleNumbers) {
                        $q->whereRaw('UPPER(TRIM(series)) = ?', [$alphaPart])
                            ->whereIn(DB::raw('UPPER(TRIM(ticket_number))'), $possibleNumbers);
                    });
                } else {
                    $query->orWhereIn(DB::raw('UPPER(TRIM(ticket_number))'), $possibleNumbers);
                }
            })
            ->get();

        // Helper: derive the effective alpha for a customer row
        $extractCustomerAlpha = function ($c) {
            $sAlpha = preg_replace('/[^A-Z]/', '', strtoupper(trim($c->series ?? '')));
            $tAlpha = preg_replace('/[^A-Z]/', '', strtoupper(trim($c->ticket_number ?? '')));
            // series column takes priority; fall back to letters inside ticket_number
            return !empty($sAlpha) ? $sAlpha : $tAlpha;
        };

        // ── PRIMARY MATCH: number AND series must both agree ──────────────────
        $customer = $candidates->first(function ($c) use ($numPart, $alphaPart, $extractCustomerAlpha) {
            $cNum = (int) preg_replace('/[^0-9]/', '', $c->ticket_number);
            $cAlpha = $extractCustomerAlpha($c);

            if ($cNum !== $numPart) {
                return false;
            }

            // If the searched ticket has NO series, only accept customers that
            // also have no series (empty alpha).
            if (empty($alphaPart)) {
                return empty($cAlpha);
            }

            // If the searched ticket HAS a series, the customer's series must match.
            return $cAlpha === $alphaPart;
        });

        // ── SECONDARY MATCH (no-series search, no-series customer) ───────────
        // Only runs when alphaPart is empty AND the primary pass found nothing.
        // This handles tickets stored purely as numbers with no series column.
        if (!$customer && empty($alphaPart)) {
            $customer = $candidates->first(function ($c) use ($numPart, $extractCustomerAlpha) {
                $cNum = (int) preg_replace('/[^0-9]/', '', $c->ticket_number);
                $cAlpha = $extractCustomerAlpha($c);
                // Number must match AND customer must also have no series
                return $cNum === $numPart && empty($cAlpha);
            });
        }

        // ❌ NO last-resort fallback that ignores series.
        //    If series was supplied but nothing matched above, return null.
        return $customer;
    }

    public function verifyTicket(Request $request)
    {
        $request->validate([
            'scheme_id' => 'required|integer',
            'ticket_number' => 'required|string',
        ]);

        $ticketStr = strtoupper(trim($request->ticket_number));
        $schemeId = (int) $request->scheme_id;

        // Parse series (alpha) and number parts
        $series = preg_replace('/[^A-Z]/', '', $ticketStr);
        $ticketNum = (int) preg_replace('/[^0-9]/', '', $ticketStr);

        // A valid entry must have at least a number
        if ($ticketNum === 0 && !str_contains($ticketStr, '0')) {
            return response()->json(['valid' => false, 'message' => 'Invalid ticket format.']);
        }

        $scheme = Scheme::find($schemeId);
        if (!$scheme) {
            return response()->json(['valid' => false, 'message' => 'Scheme not found.']);
        }

        // ── Load series_config ────────────────────────────────────────────────
        $seriesConfig = [];
        if (!empty($scheme->series_config)) {
            $seriesConfig = is_string($scheme->series_config)
                ? json_decode($scheme->series_config, true)
                : $scheme->series_config;
        }

        // ── Build allowed series range from start_series / end_series ─────────
        // Used when series_config is absent or does not list the series explicitly.
        $schemeStart = strtoupper(trim($scheme->start_series ?? ''));
        $schemeEnd = strtoupper(trim($scheme->end_series ?? ''));

        // Validate series letter is within the scheme's allowed range
        if (!empty($series)) {
            if (!empty($schemeStart) && !empty($schemeEnd)) {
                $seriesCode = ord($series[0]);
                $schemeStartCode = ord($schemeStart[0]);
                $schemeEndCode = ord($schemeEnd[0]);

                if ($seriesCode < $schemeStartCode || $seriesCode > $schemeEndCode) {
                    return response()->json([
                        'valid' => false,
                        'message' => "Series '{$series}' is not available in this scheme. Allowed: {$schemeStart} to {$schemeEnd}.",
                    ]);
                }
            }
        }

        // ── Validate ticket number range from series_config ───────────────────
        if (!empty($seriesConfig) && is_array($seriesConfig)) {
            $rangeConfig = collect($seriesConfig)->first(function ($r) use ($series) {
                $sName = strtoupper(trim($r['series'] ?? $r['series_name'] ?? $r['name'] ?? ''));
                return $sName === $series;
            });

            if ($rangeConfig) {
                $startLimit = (int) ($rangeConfig['ticket_start'] ?? $rangeConfig['start_number'] ?? $rangeConfig['start'] ?? 1);
                $endLimit = (int) ($rangeConfig['ticket_end'] ?? $rangeConfig['end_number'] ?? $rangeConfig['end'] ?? 0);

                if ($endLimit > 0 && ($ticketNum < $startLimit || $ticketNum > $endLimit)) {
                    return response()->json([
                        'valid' => false,
                        'message' => "Ticket No. {$ticketNum} is out of range for Series {$series}. Allowed: {$startLimit}–{$endLimit}.",
                    ]);
                }
            } elseif (!empty($series)) {
                // series_config exists but this series is not listed → invalid
                return response()->json([
                    'valid' => false,
                    'message' => "Series '{$series}' is not configured in this scheme.",
                ]);
            }
        }

        // ── Optionally look up customer (for informational display only) ───────
        $dummyWinner = (object) ['ticket_number' => $ticketStr, 'scheme_id' => $schemeId];
        $customer = $this->findCustomerForWinner($dummyWinner);

        $formattedTicket = $series . $ticketNum;

        return response()->json([
            'valid' => true,
            'ticket_number' => $formattedTicket,
            'is_customer' => (bool) $customer,
            'data' => $customer ? [
                'name' => $customer->name,
                'village' => $customer->village ?? '',
                'phone' => $customer->phone ?? '',
                'series' => $series,
                'ticket_number' => $formattedTicket,
            ] : null,
        ]);
    }

    public function count(Request $request)
    {
        $query = Winner::query();
        if ($request->has('scheme_id')) {
            $query->where('scheme_id', $request->scheme_id);
        }
        return response()->json(['count' => $query->count()]);
    }

    public function index(Request $request)
{
    $query = Winner::with(['scheme', 'installment', 'prize'])->orderBy('id', 'asc');
    
    if ($request->has('scheme_id')) {
        $query->where('scheme_id', $request->scheme_id);
    }
    
    $winners = $query->get();

    if ($winners->isEmpty()) {
        return response()->json($winners);
    }

    if ($request->has('minimal') && $request->boolean('minimal')) {
        return response()->json($winners);
    }

    // Get distinct scheme_ids involved
    $schemeIds = $winners->pluck('scheme_id')->unique()->values();

    // 🚀 High-performance query: ONLY pull customers who match the winning ticket numbers
    $candidateNumbers = [];
    $candidateTickets = [];
    $candidateSeries = [];

    foreach ($winners as $w) {
        if (empty($w->ticket_number)) {
            continue;
        }

        $ticketStr = strtoupper(trim($w->ticket_number));
        $candidateTickets[] = $ticketStr;

        $numPart = (int) preg_replace('/[^0-9]/', '', $ticketStr);
        $alphaPart = preg_replace('/[^A-Z]/', '', $ticketStr);

        if (!empty($alphaPart)) {
            $candidateSeries[] = $alphaPart;
        }

        $possibleNums = [
            (string) $numPart,
            sprintf('%02d', $numPart),
            sprintf('%03d', $numPart),
            sprintf('%04d', $numPart),
            sprintf('%05d', $numPart),
        ];

        foreach ($possibleNums as $n) {
            $candidateNumbers[] = $n;
            $candidateTickets[] = $n;
            if (!empty($alphaPart)) {
                $candidateTickets[] = $alphaPart . $n;
                $candidateTickets[] = $alphaPart . '-' . $n;
                $candidateTickets[] = $alphaPart . ' ' . $n;
                $candidateTickets[] = $n . $alphaPart;
            }
        }
    }

    $candidateTickets = array_values(array_unique($candidateTickets));
    $candidateNumbers = array_values(array_unique($candidateNumbers));
    $candidateSeries = array_values(array_unique($candidateSeries));

    // Pull ONLY matching customers from DB (a few hundred rows max, NOT 60,000+ rows)
    $allCustomers = Customer::with(['subAgent.agent.fieldMaster'])
        ->whereIn('scheme_id', $schemeIds)
        ->where(function ($query) use ($candidateTickets, $candidateNumbers, $candidateSeries) {
            $query->whereIn(DB::raw('UPPER(TRIM(ticket_number))'), $candidateTickets);

            if (!empty($candidateSeries)) {
                $query->orWhere(function ($q) use ($candidateSeries, $candidateNumbers) {
                    $q->whereIn(DB::raw('UPPER(TRIM(series))'), $candidateSeries)
                      ->whereIn(DB::raw('UPPER(TRIM(ticket_number))'), $candidateNumbers);
                });
            }
            $query->orWhereIn(DB::raw('UPPER(TRIM(ticket_number))'), $candidateNumbers);
        })
        ->get();

    // Build a fast lookup: scheme_id => [ "NUM|ALPHA" => customer ]
    $lookup = [];
    foreach ($allCustomers as $c) {
        $cNum = (int) preg_replace('/[^0-9]/', '', $c->ticket_number ?? '');
        $sAlpha = preg_replace('/[^A-Z]/', '', strtoupper(trim($c->series ?? '')));
        $tAlpha = preg_replace('/[^A-Z]/', '', strtoupper(trim($c->ticket_number ?? '')));
        $cAlpha = !empty($sAlpha) ? $sAlpha : $tAlpha;

        $key = $c->scheme_id . '|' . $cNum . '|' . $cAlpha;
        $lookup[$key] = $c;

        // also index a "no-series" version so empty-alpha searches can find no-series customers
        if (empty($cAlpha)) {
            $lookup[$c->scheme_id . '|' . $cNum . '|'] = $c;
        }
    }

    $winners->each(function ($winner) use ($lookup) {
        $customer = $this->matchCustomerFromLookup($winner, $lookup);

        if (!$customer) {
            $customer = $this->findCustomerForWinner($winner);
        }

        if ($customer) {
            $winner->customer_name = $customer->name;
            $winner->customer_village = $customer->village;
            $winner->customer_phone = $customer->phone;

            $subAgent = $customer->subAgent;
            $winner->sub_agent_name = $subAgent ? $subAgent->name : '—';
            $winner->sub_agent_code = $subAgent ? $subAgent->sub_agent_code : '—';

            $agent = $subAgent ? $subAgent->agent : null;
            $winner->main_agent_name = $agent ? $agent->name : '—';
            $winner->main_agent_code = $agent ? $agent->agent_code : '—';

            $fm = $agent ? $agent->fieldMaster : null;
            $winner->field_master_name = $fm ? $fm->name : '—';
            $winner->field_master_code = $fm ? $fm->fm_code : '—';

            $drawPayments = is_string($customer->draw_payments)
                ? json_decode($customer->draw_payments, true)
                : ($customer->draw_payments ?? []);

            $wonDrawNumber = $winner->installment->installment_number ?? 1;
            $isPaid = true;
            for ($i = 1; $i <= $wonDrawNumber; $i++) {
                if (!isset($drawPayments[$i]) || $drawPayments[$i] !== 'paid') {
                    $isPaid = false;
                    break;
                }
            }
            $winner->all_installments_paid = $isPaid;
        } else {
            $winner->customer_name = 'Unknown Customer';
            $winner->customer_village = '—';
            $winner->customer_phone = '—';
            $winner->sub_agent_name = '—';
            $winner->sub_agent_code = '—';
            $winner->main_agent_name = '—';
            $winner->main_agent_code = '—';
            $winner->field_master_name = '—';
            $winner->field_master_code = '—';
            $winner->all_installments_paid = false;
        }
    });

    return response()->json($winners);
}

/**
 * In-memory version of findCustomerForWinner — uses the prebuilt lookup
 * instead of hitting the DB. Same matching rules (series must match).
 */
private function matchCustomerFromLookup($winner, array $lookup)
{
    if (!$winner || empty($winner->ticket_number)) {
        return null;
    }

    $ticketStr = strtoupper(trim($winner->ticket_number));
    $numPart = (int) preg_replace('/[^0-9]/', '', $ticketStr);
    $alphaPart = preg_replace('/[^A-Z]/', '', $ticketStr);

    $key = $winner->scheme_id . '|' . $numPart . '|' . $alphaPart;

    return $lookup[$key] ?? null;
}

    public function detail($id)
    {
        try {
            $winner = Winner::with(['scheme', 'installment', 'prize'])->findOrFail($id);
            $customer = $this->findCustomerForWinner($winner);

            $pendingDraws = [];
            if ($customer) {
                $drawPayments = is_string($customer->draw_payments)
                    ? json_decode($customer->draw_payments, true)
                    : ($customer->draw_payments ?? []);
                $wonDrawNumber = $winner->installment->installment_number ?? 1;
                for ($i = 1; $i <= $wonDrawNumber; $i++) {
                    if (!isset($drawPayments[$i]) || $drawPayments[$i] !== 'paid') {
                        $pendingDraws[] = $i;
                    }
                }
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'winner' => $winner,
                    'customer' => $customer,
                    'hierarchy' => [
                        'sub_agent' => $customer ? $customer->subAgent : null,
                        'agent' => ($customer && $customer->subAgent) ? $customer->subAgent->agent : null,
                        'field_master' => ($customer && $customer->subAgent && $customer->subAgent->agent)
                            ? $customer->subAgent->agent->fieldMaster : null,
                    ],
                    'payment_status' => [
                        'pending_draws' => $pendingDraws,
                        'has_pending_subscriptions' => count($pendingDraws) > 0,
                    ],
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Failed to load winner details'], 500);
        }
    }

    public function destroy($id)
    {
        try {
            Winner::destroy($id);
            return response()->json(['success' => true, 'message' => 'Winning ticket deleted successfully']);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Failed to delete ticket'], 500);
        }
    }

    public function updateNote(Request $request, $id)
    {
        try {
            $winner = Winner::findOrFail($id);
            $winner->note = $request->note;
            $winner->save();
            return response()->json(['success' => true, 'message' => 'Note updated successfully']);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Failed to update note'], 500);
        }
    }

    public function getWinnersByDraw($schemeId, $installmentId)
    {
        $installment = Installment::find($installmentId);

        $winners = Winner::with(['prize', 'installment'])
            ->where('scheme_id', $schemeId)
            ->where('installment_id', $installmentId)
            ->orderBy('id')
            ->get()
            ->map(fn($w) => [
                'id' => $w->id,
                'ticket_number' => $w->ticket_number,
                'prize_id' => $w->prize_id,
                'sub_index' => $w->sub_index,
                'prize_name' => $w->prize?->prize_name ?? '—',
                'prize_amount' => $w->prize?->prize_amount ?? null,
                'draw_date' => $w->prize?->draw_date ?: ($w->installment?->draw_date ?: null),
                'created_at' => $w->created_at ? $w->created_at->format('Y-m-d') : null,
            ]);

        return response()->json([
            'success' => true,
            'data' => $winners,
            'installment' => $installment ? [
                'id' => $installment->id,
                'installment_number' => $installment->installment_number,
                'draw_date' => $installment->draw_date,
                'draw_date_end' => $installment->draw_date_end,
                'amount' => $installment->amount,
            ] : null,
        ]);
    }

    public function autoSaveSingle(Request $request)
    {
        $request->validate([
            'scheme_id' => 'required|integer',
            'installment_id' => 'required|integer',
            'prize_id' => 'required|integer',
            'ticket_number' => 'required|string',
        ]);

        $ticketStr = strtoupper(trim($request->ticket_number));
        $schemeId = $request->scheme_id;
        $installmentId = $request->installment_id;
        $prizeId = $request->prize_id;
        $requestedSlot = (int) ($request->sub_index ?? 1);
        if ($requestedSlot < 1)
            $requestedSlot = 1;

        try {
            // ── Parse series + number ─────────────────────────────────────────
            $series = preg_replace('/[^A-Z]/', '', $ticketStr);
            $ticketNum = (int) preg_replace('/[^0-9]/', '', $ticketStr);

            if (empty($series)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Ticket number must include a series prefix (e.g. A100).'
                ], 422);
            }

            $scheme = Scheme::find($schemeId);
            if (!$scheme) {
                return response()->json(['success' => false, 'message' => 'Scheme not found.'], 404);
            }

            // ── Load series_config ────────────────────────────────────────────
            $seriesConfig = [];
            if (!empty($scheme->series_config)) {
                $seriesConfig = is_string($scheme->series_config)
                    ? json_decode($scheme->series_config, true)
                    : $scheme->series_config;
            }

            // ── Validate series letter against start_series / end_series ──────
            $schemeStart = strtoupper(trim($scheme->start_series ?? ''));
            $schemeEnd = strtoupper(trim($scheme->end_series ?? ''));

            if (!empty($series) && !empty($schemeStart) && !empty($schemeEnd)) {
                $seriesCode = ord($series[0]);
                $schemeStartCode = ord($schemeStart[0]);
                $schemeEndCode = ord($schemeEnd[0]);

                if ($seriesCode < $schemeStartCode || $seriesCode > $schemeEndCode) {
                    return response()->json([
                        'success' => false,
                        'message' => "Series '{$series}' is not available in this scheme. Allowed: {$schemeStart} to {$schemeEnd}.",
                    ], 422);
                }
            }

            // ── Validate ticket number range from series_config ───────────────
            if (!empty($seriesConfig) && is_array($seriesConfig)) {
                $rangeConfig = collect($seriesConfig)->first(function ($r) use ($series) {
                    $sName = strtoupper(trim($r['series'] ?? $r['series_name'] ?? $r['name'] ?? ''));
                    return $sName === $series;
                });

                if ($rangeConfig) {
                    $startLimit = (int) ($rangeConfig['ticket_start'] ?? $rangeConfig['start_number'] ?? $rangeConfig['start'] ?? 1);
                    $endLimit = (int) ($rangeConfig['ticket_end'] ?? $rangeConfig['end_number'] ?? $rangeConfig['end'] ?? 0);

                    if ($endLimit > 0 && ($ticketNum < $startLimit || $ticketNum > $endLimit)) {
                        return response()->json([
                            'success' => false,
                            'message' => "Invalid Ticket No. {$ticketNum} for Series {$series}. Allowed: {$startLimit} to {$endLimit}.",
                        ], 422);
                    }
                } elseif (!empty($series)) {
                    return response()->json([
                        'success' => false,
                        'message' => "Series '{$series}' is not configured in this scheme.",
                    ], 422);
                }
            } elseif (empty($seriesConfig)) {
                // No series_config at all — only validate via start_series/end_series (already done above).
                // If no range info is available at all, allow through (admin discretion).
            }

            // ── Build canonical ticket string ─────────────────────────────────
            $finalTicketStr = $series . $ticketNum;

            // ── Optionally find customer (for response info only — NOT a gate) ─
            $dummyWinner = (object) ['ticket_number' => $ticketStr, 'scheme_id' => $schemeId];
            $customer = $this->findCustomerForWinner($dummyWinner);
            $customerName = $customer ? $customer->name : 'Unsold/Unassigned Ticket';

            // ── DB transaction: dup-check + slot assignment + save ────────────
            return DB::transaction(function () use ($request, $finalTicketStr, $schemeId, $installmentId, $prizeId, $requestedSlot, $customerName) {
                if ($request->filled('id')) {
                    $winner = Winner::where('id', $request->id)->lockForUpdate()->first();
                    if ($winner) {
                        $dupCheck = Winner::where('scheme_id', $schemeId)
                            ->where('installment_id', $installmentId)
                            ->where('ticket_number', $finalTicketStr)
                            ->where('id', '!=', $winner->id)
                            ->exists();

                        if ($dupCheck) {
                            return response()->json([
                                'success' => false,
                                'message' => "Ticket {$finalTicketStr} is already entered!",
                            ], 422);
                        }

                        $winner->ticket_number = $finalTicketStr;
                        $winner->save();

                        return response()->json([
                            'success' => true,
                            'id' => $winner->id,
                            'sub_index' => $winner->sub_index,
                            'prize_id' => $winner->prize_id,
                            'ticket_number' => $finalTicketStr,
                            'customer_name' => $customerName,
                        ]);
                    }
                }

                $dupExists = Winner::where('scheme_id', $schemeId)
                    ->where('installment_id', $installmentId)
                    ->where('ticket_number', $finalTicketStr)
                    ->lockForUpdate()
                    ->exists();

                if ($dupExists) {
                    return response()->json([
                        'success' => false,
                        'message' => "Ticket {$finalTicketStr} is already entered!",
                    ], 422);
                }

                $prize = Prize::lockForUpdate()->find($prizeId);
                if (!$prize) {
                    return response()->json(['success' => false, 'message' => 'Prize not found.'], 404);
                }
                $maxSlots = (int) ($prize->how_often ?? 1);

                $takenSlots = Winner::where('scheme_id', $schemeId)
                    ->where('installment_id', $installmentId)
                    ->where('prize_id', $prizeId)
                    ->lockForUpdate()
                    ->pluck('sub_index')
                    ->map(fn($v) => (int) $v)
                    ->toArray();

                $assignedSlot = null;
                if ($requestedSlot <= $maxSlots && !in_array($requestedSlot, $takenSlots)) {
                    $assignedSlot = $requestedSlot;
                } else {
                    for ($i = 1; $i <= $maxSlots; $i++) {
                        if (!in_array($i, $takenSlots)) {
                            $assignedSlot = $i;
                            break;
                        }
                    }
                }

                if ($assignedSlot === null) {
                    return response()->json([
                        'success' => false,
                        'message' => 'All winner slots for this prize are already filled!',
                    ], 422);
                }

                $winner = new Winner();
                $winner->scheme_id = $schemeId;
                $winner->installment_id = $installmentId;
                $winner->prize_id = $prizeId;
                $winner->sub_index = $assignedSlot;
                $winner->ticket_number = $finalTicketStr;
                $winner->save();

                return response()->json([
                    'success' => true,
                    'id' => $winner->id,
                    'sub_index' => $assignedSlot,
                    'prize_id' => $prizeId,
                    'ticket_number' => $finalTicketStr,
                    'customer_name' => $customerName,
                    'slot_reassigned' => $assignedSlot !== $requestedSlot,
                ]);
            });

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Backend Error: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function declareDraw(StoreBulkWinnerRequest $request)
    {
        try {
            $schemeId = $request->scheme_id;
            $installmentId = $request->installment_id;
            $winners = $request->winners;

            Winner::where('scheme_id', $schemeId)
                ->where('installment_id', $installmentId)
                ->delete();

            $dataToInsert = [];
            $now = now();
            $counters = [];

            foreach ($winners as $winner) {
                if (!empty($winner['ticket_number'])) {
                    $pid = $winner['prize_id'];
                    $counters[$pid] = ($counters[$pid] ?? 0) + 1;

                    $dummy = (object) ['ticket_number' => $winner['ticket_number'], 'scheme_id' => $schemeId];
                    $customer = $this->findCustomerForWinner($dummy);
                    $finalTicket = strtoupper(trim($winner['ticket_number']));

                    if ($customer) {
                        $dbSeries = strtoupper(trim($customer->series ?? ''));
                        $dbTicketRaw = strtoupper(trim($customer->ticket_number));
                        $s = preg_replace('/[^A-Z]/', '', $dbSeries . $dbTicketRaw);
                        $n = (int) preg_replace('/[^0-9]/', '', $dbTicketRaw);
                        $finalTicket = $s . $n;
                    }

                    $dataToInsert[] = [
                        'scheme_id' => $schemeId,
                        'installment_id' => $installmentId,
                        'prize_id' => $pid,
                        'sub_index' => $winner['sub_index'] ?? $counters[$pid],
                        'ticket_number' => $finalTicket,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ];
                }
            }

            if (count($dataToInsert) > 0) {
                Winner::insert($dataToInsert);
            }

            return response()->json([
                'success' => true,
                'message' => 'Draw declared and winners saved successfully!',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to declare draw: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * 🔍 DEBUG ENDPOINT — remove after verifying fix
     */
    public function debugUnmatched(Request $request)
    {
        $query = Winner::with(['scheme']);
        if ($request->filled('scheme_id')) {
            $query->where('scheme_id', $request->scheme_id);
        }
        $winners = $query->get();

        $unmatched = [];
        foreach ($winners as $w) {
            $customer = $this->findCustomerForWinner($w);
            if (!$customer) {
                $unmatched[] = [
                    'winner_id' => $w->id,
                    'ticket_number' => $w->ticket_number,
                    'scheme_id' => $w->scheme_id,
                    'scheme_name' => $w->scheme->scheme_name ?? null,
                ];
            }
        }

        return response()->json([
            'total_winners' => $winners->count(),
            'matched_count' => $winners->count() - count($unmatched),
            'unmatched_count' => count($unmatched),
            'unmatched' => $unmatched,
        ]);
    }

    public function saveDispatch(Request $request)
    {
        $request->validate([
            'dispatches' => 'required|array',
            'dispatches.*.prize_id' => 'required|exists:winners,id',
            'dispatches.*.dispatch_bill_no' => 'nullable|string',
            'dispatches.*.dispatch_modify_total' => 'required|integer',
            'dispatches.*.dispatch_sent' => 'required|integer',
        ]);

        foreach ($request->dispatches as $dispatch) {
            $winner = Winner::find($dispatch['prize_id']);
            $winner->update($dispatch);
        }

        return response()->json(['message' => 'Dispatch entries saved successfully']);
    }
}

// namespace App\Http\Controllers\Api;

// use App\Http\Controllers\Controller;
// use App\Http\Requests\StoreBulkWinnerRequest;
// use App\Models\Winner;
// use App\Models\Prize;
// use App\Models\Customer;
// use App\Models\Scheme;
// use Illuminate\Http\Request;
// use Illuminate\Support\Facades\DB;

// class WinnerController extends Controller
// {
//     /**
//      * 🚀 FAST & BULLETPROOF MATCHING LOGIC
//      */
//     private function findCustomerForWinner($winner)
//     {
//         if (!$winner || empty($winner->ticket_number)) {
//             return null;
//         }

//         $ticketStr = strtoupper(trim($winner->ticket_number));
//         $schemeId = $winner->scheme_id;

//         $numPart = (int) preg_replace('/[^0-9]/', '', $ticketStr);
//         $alphaPart = preg_replace('/[^A-Z]/', '', $ticketStr);

//         if ($numPart === 0 && !preg_match('/0/', $ticketStr)) {
//             return Customer::with(['subAgent.agent.fieldMaster'])
//                 ->where('scheme_id', $schemeId)
//                 ->where('ticket_number', $ticketStr)
//                 ->first();
//         }

//         $possibleNumbers = [
//             (string) $numPart,
//             sprintf('%02d', $numPart),
//             sprintf('%03d', $numPart),
//             sprintf('%04d', $numPart),
//             sprintf('%05d', $numPart),
//         ];

//         $possibleTickets = [];
//         foreach ($possibleNumbers as $n) {
//             $possibleTickets[] = $n;
//             if (!empty($alphaPart)) {
//                 $possibleTickets[] = $alphaPart . $n;
//                 $possibleTickets[] = $alphaPart . '-' . $n;
//                 $possibleTickets[] = $alphaPart . ' ' . $n;
//                 $possibleTickets[] = $n . $alphaPart;
//             }
//         }

//         $candidates = Customer::with(['subAgent.agent.fieldMaster'])
//             ->where('scheme_id', $schemeId)
//             ->where(function ($query) use ($possibleNumbers, $possibleTickets, $alphaPart) {
//                 $query->whereIn(DB::raw('UPPER(TRIM(ticket_number))'), $possibleTickets);

//                 if (!empty($alphaPart)) {
//                     $query->orWhere(function ($q) use ($alphaPart, $possibleNumbers) {
//                         $q->whereRaw('UPPER(TRIM(series)) = ?', [$alphaPart])
//                             ->whereIn(DB::raw('UPPER(TRIM(ticket_number))'), $possibleNumbers);
//                     });
//                 } else {
//                     $query->orWhereIn(DB::raw('UPPER(TRIM(ticket_number))'), $possibleNumbers);
//                 }
//             })
//             ->get();

//         // ✅ FIXED: priority-based alpha extraction (no more duplicate letters
//         // when both `series` AND `ticket_number` contain the series letter)
//         $extractCustomerAlpha = function ($c) {
//             $sAlpha = preg_replace('/[^A-Z]/', '', strtoupper(trim($c->series ?? '')));
//             $tAlpha = preg_replace('/[^A-Z]/', '', strtoupper(trim($c->ticket_number ?? '')));
//             return !empty($sAlpha) ? $sAlpha : $tAlpha;
//         };

//         $customer = $candidates->first(function ($c) use ($numPart, $alphaPart, $extractCustomerAlpha) {
//             $cNum = (int) preg_replace('/[^0-9]/', '', $c->ticket_number);
//             $cAlpha = $extractCustomerAlpha($c);
//             return $cNum === $numPart && (empty($alphaPart) || empty($cAlpha) || $cAlpha === $alphaPart);
//         });

//         if (!$customer && empty($alphaPart)) {
//             $customer = $candidates->first(function ($c) use ($numPart) {
//                 $cNum = (int) preg_replace('/[^0-9]/', '', $c->ticket_number);
//                 return $cNum === $numPart;
//             });
//         }

//         // ✅ Last-resort fallback: number matches but alpha mismatched
//         // (helps surface near-matches instead of total silence; remove
//         // this block if you want strict series enforcement only)
//         if (!$customer && !empty($alphaPart)) {
//             $customer = $candidates->first(function ($c) use ($numPart) {
//                 $cNum = (int) preg_replace('/[^0-9]/', '', $c->ticket_number);
//                 return $cNum === $numPart;
//             });
//         }

//         return $customer;
//     }

//     public function verifyTicket(Request $request)
//     {
//         $request->validate([
//             'scheme_id' => 'required|integer',
//             'ticket_number' => 'required|string',
//         ]);

//         $dummyWinner = (object) [
//             'ticket_number' => trim($request->ticket_number),
//             'scheme_id' => $request->scheme_id
//         ];

//         $customer = $this->findCustomerForWinner($dummyWinner);

//         if (!$customer) {
//             $ticketStr = strtoupper(trim($request->ticket_number));
//             $numPart = (int) preg_replace('/[^0-9]/', '', $ticketStr);
//             $alphaPart = preg_replace('/[^A-Z]/', '', $ticketStr);

//             \Log::info('verifyTicket NOT FOUND', [
//                 'searched_scheme_id' => $request->scheme_id,
//                 'searched_raw' => $request->ticket_number,
//                 'parsed_series' => $alphaPart,
//                 'parsed_number' => $numPart,
//                 'customers_in_this_scheme' => Customer::where('scheme_id', $request->scheme_id)
//                     ->select('id', 'scheme_id', 'series', 'ticket_number')
//                     ->get()
//                     ->toArray(),
//             ]);
//         }

//         if ($customer) {
//             $dbSeries = strtoupper(trim($customer->series ?? ''));
//             $dbTicketRaw = strtoupper(trim($customer->ticket_number));

//             $alphaPart = preg_replace('/[^A-Z]/', '', $dbSeries . $dbTicketRaw);
//             $numPart = (int) preg_replace('/[^0-9]/', '', $dbTicketRaw);

//             $formattedTicket = $alphaPart . $numPart;

//             return response()->json([
//                 'found' => true,
//                 'data' => [
//                     'name' => $customer->name,
//                     'village' => $customer->village,
//                     'phone' => $customer->phone,
//                     'series' => $alphaPart,
//                     'ticket_number' => $formattedTicket,
//                 ]
//             ]);
//         }

//         return response()->json(['found' => false]);
//     }

//     public function index()
//     {
//         $winners = Winner::with(['scheme', 'installment', 'prize'])->latest()->get();

//         $winners->each(function ($winner) {
//             $customer = $this->findCustomerForWinner($winner);

//             if ($customer) {
//                 $winner->customer_name = $customer->name;
//                 $winner->customer_village = $customer->village;
//                 $winner->customer_phone = $customer->phone;

//                 $subAgent = $customer->subAgent;
//                 $winner->sub_agent_name = $subAgent ? $subAgent->name : '—';
//                 $winner->sub_agent_code = $subAgent ? $subAgent->sub_agent_code : '—';

//                 $agent = $subAgent ? $subAgent->agent : null;
//                 $winner->main_agent_name = $agent ? $agent->name : '—';
//                 $winner->main_agent_code = $agent ? $agent->agent_code : '—';

//                 $fm = $agent ? $agent->fieldMaster : null;
//                 $winner->field_master_name = $fm ? $fm->name : '—';
//                 $winner->field_master_code = $fm ? $fm->fm_code : '—';

//                 $drawPayments = is_string($customer->draw_payments) ? json_decode($customer->draw_payments, true) : ($customer->draw_payments ?? []);
//                 $wonDrawNumber = $winner->installment->installment_number ?? 1;
//                 $isPaid = true;

//                 for ($i = 1; $i <= $wonDrawNumber; $i++) {
//                     if (!isset($drawPayments[$i]) || $drawPayments[$i] !== 'paid') {
//                         $isPaid = false;
//                         break;
//                     }
//                 }
//                 $winner->all_installments_paid = $isPaid;
//             } else {
//                 $winner->customer_name = 'Unknown Customer';
//                 $winner->customer_village = '—';
//                 $winner->customer_phone = '—';
//                 $winner->sub_agent_name = '—';
//                 $winner->sub_agent_code = '—';
//                 $winner->main_agent_name = '—';
//                 $winner->main_agent_code = '—';
//                 $winner->field_master_name = '—';
//                 $winner->field_master_code = '—';
//                 $winner->all_installments_paid = false;
//             }
//         });

//         return response()->json($winners);
//     }

//     public function detail($id)
//     {
//         try {
//             $winner = Winner::with(['scheme', 'installment', 'prize'])->findOrFail($id);
//             $customer = $this->findCustomerForWinner($winner);

//             $pendingDraws = [];
//             if ($customer) {
//                 $drawPayments = is_string($customer->draw_payments) ? json_decode($customer->draw_payments, true) : ($customer->draw_payments ?? []);
//                 $wonDrawNumber = $winner->installment->installment_number ?? 1;
//                 for ($i = 1; $i <= $wonDrawNumber; $i++) {
//                     if (!isset($drawPayments[$i]) || $drawPayments[$i] !== 'paid') {
//                         $pendingDraws[] = $i;
//                     }
//                 }
//             }

//             return response()->json([
//                 'success' => true,
//                 'data' => [
//                     'winner' => $winner,
//                     'customer' => $customer,
//                     'hierarchy' => [
//                         'sub_agent' => $customer ? $customer->subAgent : null,
//                         'agent' => ($customer && $customer->subAgent) ? $customer->subAgent->agent : null,
//                         'field_master' => ($customer && $customer->subAgent && $customer->subAgent->agent) ? $customer->subAgent->agent->fieldMaster : null,
//                     ],
//                     'payment_status' => [
//                         'pending_draws' => $pendingDraws,
//                         'has_pending_subscriptions' => count($pendingDraws) > 0
//                     ]
//                 ]
//             ]);
//         } catch (\Exception $e) {
//             return response()->json(['success' => false, 'message' => 'Failed to load winner details'], 500);
//         }
//     }

//     public function destroy($id)
//     {
//         try {
//             Winner::destroy($id);
//             return response()->json(['success' => true, 'message' => 'Winning ticket deleted successfully']);
//         } catch (\Exception $e) {
//             return response()->json(['success' => false, 'message' => 'Failed to delete ticket'], 500);
//         }
//     }

//     public function getWinnersByDraw($schemeId, $installmentId)
//     {
//         $winners = Winner::with('prize')
//             ->where('scheme_id', $schemeId)
//             ->where('installment_id', $installmentId)
//             ->orderBy('id')
//             ->get()
//             ->map(fn($w) => [
//                 'id' => $w->id,
//                 'ticket_number' => $w->ticket_number,
//                 'prize_id' => $w->prize_id,
//                 'sub_index' => $w->sub_index,
//                 'prize_name' => $w->prize?->prize_name ?? '—',
//                 'prize_amount' => $w->prize?->prize_amount ?? null,
//             ]);

//         return response()->json(['success' => true, 'data' => $winners]);
//     }

//     public function autoSaveSingle(Request $request)
//     {
//         $request->validate([
//             'scheme_id' => 'required|integer',
//             'installment_id' => 'required|integer',
//             'prize_id' => 'required|integer',
//             'ticket_number' => 'required|string',
//         ]);

//         $ticketStr = strtoupper(trim($request->ticket_number));
//         $schemeId = $request->scheme_id;
//         $installmentId = $request->installment_id;
//         $prizeId = $request->prize_id;

//         $requestedSlot = (int) ($request->sub_index ?? 1);
//         if ($requestedSlot < 1) {
//             $requestedSlot = 1;
//         }

//         try {
//             $dummyWinner = (object) ['ticket_number' => $ticketStr, 'scheme_id' => $schemeId];
//             $customer = $this->findCustomerForWinner($dummyWinner);

//             if (!$customer) {
//                 return response()->json(['success' => false, 'message' => "❌ No registered customer found for Ticket {$ticketStr} in this scheme!"], 422);
//             }

//             $dbSeries = strtoupper(trim($customer->series ?? ''));
//             $dbTicketRaw = strtoupper(trim($customer->ticket_number));
//             $series = preg_replace('/[^A-Z]/', '', $dbSeries . $dbTicketRaw);
//             $ticketNum = (int) preg_replace('/[^0-9]/', '', $dbTicketRaw);

//             $finalTicketStr = $series . $ticketNum;

//             $scheme = Scheme::find($schemeId);
//             if (!$scheme) {
//                 return response()->json(['success' => false, 'message' => "Scheme not found."], 404);
//             }

//             $seriesConfig = [];
//             if (!empty($scheme->series_config)) {
//                 $seriesConfig = is_string($scheme->series_config) ? json_decode($scheme->series_config, true) : $scheme->series_config;
//             }

//             if (empty($seriesConfig)) {
//                 return response()->json(['success' => false, 'message' => "Backend Error: 'series_config' is empty."], 422);
//             }

//             $rangeConfig = collect($seriesConfig)->first(function ($r) use ($series) {
//                 $sName = strtoupper($r['series'] ?? $r['series_name'] ?? $r['name'] ?? '');
//                 return $sName === $series;
//             });

//             if ($rangeConfig) {
//                 $startLimit = (int) ($rangeConfig['ticket_start'] ?? $rangeConfig['start_number'] ?? $rangeConfig['start'] ?? 1);
//                 $endLimit = (int) ($rangeConfig['ticket_end'] ?? $rangeConfig['end_number'] ?? $rangeConfig['end'] ?? 0);

//                 if ($endLimit > 0 && ($ticketNum < $startLimit || $ticketNum > $endLimit)) {
//                     return response()->json(['success' => false, 'message' => "Invalid Ticket No. {$ticketNum} for Series {$series}. Allowed: {$startLimit} to {$endLimit}."], 422);
//                 }
//             } else {
//                 return response()->json(['success' => false, 'message' => "Series '{$series}' is not allowed in this scheme."], 422);
//             }

//             return DB::transaction(function () use ($request, $finalTicketStr, $schemeId, $installmentId, $prizeId, $requestedSlot, $customer) {

//                 if ($request->filled('id')) {
//                     $winner = Winner::where('id', $request->id)->lockForUpdate()->first();
//                     if ($winner) {
//                         $dupCheck = Winner::where('scheme_id', $schemeId)
//                             ->where('installment_id', $installmentId)
//                             ->where('ticket_number', $finalTicketStr)
//                             ->where('id', '!=', $winner->id)
//                             ->exists();

//                         if ($dupCheck) {
//                             return response()->json(['success' => false, 'message' => "Ticket {$finalTicketStr} is already entered!"], 422);
//                         }

//                         $winner->ticket_number = $finalTicketStr;
//                         $winner->save();

//                         return response()->json([
//                             'success' => true,
//                             'id' => $winner->id,
//                             'sub_index' => $winner->sub_index,
//                             'prize_id' => $winner->prize_id,
//                             'ticket_number' => $finalTicketStr,
//                             'customer_name' => $customer->name,
//                         ]);
//                     }
//                 }

//                 $dupExists = Winner::where('scheme_id', $schemeId)
//                     ->where('installment_id', $installmentId)
//                     ->where('ticket_number', $finalTicketStr)
//                     ->lockForUpdate()
//                     ->exists();

//                 if ($dupExists) {
//                     return response()->json(['success' => false, 'message' => "Ticket {$finalTicketStr} is already entered!"], 422);
//                 }

//                 $prize = Prize::lockForUpdate()->find($prizeId);
//                 if (!$prize) {
//                     return response()->json(['success' => false, 'message' => 'Prize not found.'], 404);
//                 }
//                 $maxSlots = (int) ($prize->how_often ?? 1);

//                 $takenSlots = Winner::where('scheme_id', $schemeId)
//                     ->where('installment_id', $installmentId)
//                     ->where('prize_id', $prizeId)
//                     ->lockForUpdate()
//                     ->pluck('sub_index')
//                     ->map(fn($v) => (int) $v)
//                     ->toArray();

//                 $assignedSlot = null;
//                 if ($requestedSlot <= $maxSlots && !in_array($requestedSlot, $takenSlots)) {
//                     $assignedSlot = $requestedSlot;
//                 } else {
//                     for ($i = 1; $i <= $maxSlots; $i++) {
//                         if (!in_array($i, $takenSlots)) {
//                             $assignedSlot = $i;
//                             break;
//                         }
//                     }
//                 }

//                 if ($assignedSlot === null) {
//                     return response()->json(['success' => false, 'message' => "All winner slots for this prize are already filled!"], 422);
//                 }

//                 $winner = new Winner();
//                 $winner->scheme_id = $schemeId;
//                 $winner->installment_id = $installmentId;
//                 $winner->prize_id = $prizeId;
//                 $winner->sub_index = $assignedSlot;
//                 $winner->ticket_number = $finalTicketStr;
//                 $winner->save();

//                 return response()->json([
//                     'success' => true,
//                     'id' => $winner->id,
//                     'sub_index' => $assignedSlot,
//                     'prize_id' => $prizeId,
//                     'ticket_number' => $finalTicketStr,
//                     'customer_name' => $customer->name,
//                     'slot_reassigned' => $assignedSlot !== $requestedSlot,
//                 ]);
//             });

//         } catch (\Exception $e) {
//             return response()->json(['success' => false, 'message' => 'Backend Error: ' . $e->getMessage()], 500);
//         }
//     }

//     public function declareDraw(StoreBulkWinnerRequest $request)
//     {
//         try {
//             $schemeId = $request->scheme_id;
//             $installmentId = $request->installment_id;
//             $winners = $request->winners;

//             Winner::where('scheme_id', $schemeId)
//                 ->where('installment_id', $installmentId)
//                 ->delete();

//             $dataToInsert = [];
//             $now = now();
//             $counters = [];

//             foreach ($winners as $winner) {
//                 if (!empty($winner['ticket_number'])) {
//                     $pid = $winner['prize_id'];
//                     $counters[$pid] = ($counters[$pid] ?? 0) + 1;

//                     $dummy = (object) ['ticket_number' => $winner['ticket_number'], 'scheme_id' => $schemeId];
//                     $customer = $this->findCustomerForWinner($dummy);
//                     $finalTicket = strtoupper(trim($winner['ticket_number']));

//                     if ($customer) {
//                         $dbSeries = strtoupper(trim($customer->series ?? ''));
//                         $dbTicketRaw = strtoupper(trim($customer->ticket_number));
//                         $s = preg_replace('/[^A-Z]/', '', $dbSeries . $dbTicketRaw);
//                         $n = (int) preg_replace('/[^0-9]/', '', $dbTicketRaw);
//                         $finalTicket = $s . $n;
//                     }

//                     $dataToInsert[] = [
//                         'scheme_id' => $schemeId,
//                         'installment_id' => $installmentId,
//                         'prize_id' => $pid,
//                         'sub_index' => $winner['sub_index'] ?? $counters[$pid],
//                         'ticket_number' => $finalTicket,
//                         'created_at' => $now,
//                         'updated_at' => $now,
//                     ];
//                 }
//             }

//             if (count($dataToInsert) > 0) {
//                 Winner::insert($dataToInsert);
//             }

//             return response()->json(['success' => true, 'message' => 'Draw declared and winners saved successfully!']);
//         } catch (\Exception $e) {
