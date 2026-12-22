<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\AgentWinner;
use App\Models\AgentPrize;
use App\Models\Customer;
use App\Models\Scheme;
use Illuminate\Support\Facades\DB;

class AgentWinnerController extends Controller
{
    private function findCustomerForAgentWinner($winner)
    {
        if (!$winner || empty($winner->ticket_number)) {
            return null;
        }

        $ticketStr = strtoupper(trim($winner->ticket_number));
        $schemeId = $winner->scheme_id;

        $numPart = (int) preg_replace('/[^0-9]/', '', $ticketStr);
        $alphaPart = preg_replace('/[^A-Z]/', '', $ticketStr);

        if ($numPart === 0 && !preg_match('/0/', $ticketStr)) {
            return Customer::with(['subAgent.agent.fieldMaster'])
                ->where('scheme_id', $schemeId)
                ->where('ticket_number', $ticketStr)
                ->first();
        }

        $possibleNumbers = [
            (string) $numPart,
            sprintf('%02d', $numPart),
            sprintf('%03d', $numPart),
            sprintf('%04d', $numPart),
            sprintf('%05d', $numPart),
        ];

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
                    $query->orWhere(function ($q) use ($alphaPart, $possibleNumbers) {
                        $q->whereRaw('UPPER(TRIM(series)) = ?', [$alphaPart])
                            ->whereIn(DB::raw('UPPER(TRIM(ticket_number))'), $possibleNumbers);
                    });
                } else {
                    $query->orWhereIn(DB::raw('UPPER(TRIM(ticket_number))'), $possibleNumbers);
                }
            })
            ->get();

        $extractCustomerAlpha = function ($c) {
            $sAlpha = preg_replace('/[^A-Z]/', '', strtoupper(trim($c->series ?? '')));
            $tAlpha = preg_replace('/[^A-Z]/', '', strtoupper(trim($c->ticket_number ?? '')));
            return !empty($sAlpha) ? $sAlpha : $tAlpha;
        };

        $customer = $candidates->first(function ($c) use ($numPart, $alphaPart, $extractCustomerAlpha) {
            $cNum = (int) preg_replace('/[^0-9]/', '', $c->ticket_number);
            $cAlpha = $extractCustomerAlpha($c);
            return $cNum === $numPart && (empty($alphaPart) || empty($cAlpha) || $cAlpha === $alphaPart);
        });

        if (!$customer && empty($alphaPart)) {
            $customer = $candidates->first(function ($c) use ($numPart) {
                $cNum = (int) preg_replace('/[^0-9]/', '', $c->ticket_number);
                return $cNum === $numPart;
            });
        }

        if (!$customer && !empty($alphaPart)) {
            $customer = $candidates->first(function ($c) use ($numPart) {
                $cNum = (int) preg_replace('/[^0-9]/', '', $c->ticket_number);
                return $cNum === $numPart;
            });
        }

        return $customer;
    }

    public function verifyTicket(Request $request)
    {
        $request->validate([
            'scheme_id' => 'required|integer',
            'ticket_number' => 'required|string',
        ]);

        $dummyWinner = (object) [
            'ticket_number' => trim($request->ticket_number),
            'scheme_id' => $request->scheme_id
        ];

        $customer = $this->findCustomerForAgentWinner($dummyWinner);

        if ($customer) {
            $dbSeries = strtoupper(trim($customer->series ?? ''));
            $dbTicketRaw = strtoupper(trim($customer->ticket_number));

            $alphaPart = preg_replace('/[^A-Z]/', '', $dbSeries . $dbTicketRaw);
            $numPart = (int) preg_replace('/[^0-9]/', '', $dbTicketRaw);

            $formattedTicket = $alphaPart . $numPart;

            return response()->json([
                'found' => true,
                'data' => [
                    'name' => $customer->name,
                    'village' => $customer->village,
                    'phone' => $customer->phone,
                    'series' => $alphaPart,
                    'ticket_number' => $formattedTicket,
                ]
            ]);
        }

        return response()->json(['found' => false]);
    }

    public function index()
    {
        $winners = AgentWinner::with(['scheme', 'installment', 'prize'])->latest()->get();

        $winners->each(function ($winner) {
            $customer = $this->findCustomerForAgentWinner($winner);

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

                $drawPayments = is_string($customer->draw_payments) ? json_decode($customer->draw_payments, true) : ($customer->draw_payments ?? []);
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

    public function detail($id)
    {
        try {
            $winner = AgentWinner::with(['scheme', 'installment', 'prize'])->findOrFail($id);
            $customer = $this->findCustomerForAgentWinner($winner);

            $pendingDraws = [];
            if ($customer) {
                $drawPayments = is_string($customer->draw_payments) ? json_decode($customer->draw_payments, true) : ($customer->draw_payments ?? []);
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
                        'field_master' => ($customer && $customer->subAgent && $customer->subAgent->agent) ? $customer->subAgent->agent->fieldMaster : null,
                    ],
                    'payment_status' => [
                        'pending_draws' => $pendingDraws,
                        'has_pending_subscriptions' => count($pendingDraws) > 0
                    ]
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Failed to load agent winner details'], 500);
        }
    }

    public function destroy($id)
    {
        try {
            AgentWinner::destroy($id);
            return response()->json(['success' => true, 'message' => 'Agent Winning ticket deleted successfully']);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Failed to delete ticket'], 500);
        }
    }

    public function getWinnersByDraw($schemeId, $installmentId)
    {
        $winners = AgentWinner::with('prize')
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
            ]);

        return response()->json(['success' => true, 'data' => $winners]);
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
        if ($requestedSlot < 1) {
            $requestedSlot = 1;
        }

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
                return response()->json(['success' => false, 'message' => "Scheme not found."], 404);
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
            }

            // ── Optionally find customer (for response info only — NOT a gate) ─
            $dummyWinner = (object) ['ticket_number' => $ticketStr, 'scheme_id' => $schemeId];
            $customer = $this->findCustomerForAgentWinner($dummyWinner);
            $customerName = $customer ? $customer->name : '—';

            $finalTicketStr = $series . $ticketNum;

            return DB::transaction(function () use ($request, $finalTicketStr, $schemeId, $installmentId, $prizeId, $requestedSlot, $customerName) {

                if ($request->filled('id')) {
                    $winner = AgentWinner::where('id', $request->id)->lockForUpdate()->first();
                    if ($winner) {
                        $dupCheck = AgentWinner::where('scheme_id', $schemeId)
                            ->where('installment_id', $installmentId)
                            ->where('ticket_number', $finalTicketStr)
                            ->where('id', '!=', $winner->id)
                            ->exists();

                        if ($dupCheck) {
                            return response()->json(['success' => false, 'message' => "Ticket {$finalTicketStr} is already entered!"], 422);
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

                $dupExists = AgentWinner::where('scheme_id', $schemeId)
                    ->where('installment_id', $installmentId)
                    ->where('ticket_number', $finalTicketStr)
                    ->lockForUpdate()
                    ->exists();

                if ($dupExists) {
                    return response()->json(['success' => false, 'message' => "Ticket {$finalTicketStr} is already entered!"], 422);
                }

                $prize = AgentPrize::lockForUpdate()->find($prizeId);
                if (!$prize) {
                    return response()->json(['success' => false, 'message' => 'Agent Prize not found.'], 404);
                }
                $maxSlots = (int) ($prize->how_often ?? 1);

                $takenSlots = AgentWinner::where('scheme_id', $schemeId)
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
                    return response()->json(['success' => false, 'message' => "All winner slots for this prize are already filled!"], 422);
                }

                $winner = new AgentWinner();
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
            return response()->json(['success' => false, 'message' => 'Backend Error: ' . $e->getMessage()], 500);
        }
    }

    public function declareDraw(Request $request)
    {
        try {
            $schemeId = $request->scheme_id;
            $installmentId = $request->installment_id;
            $winners = $request->winners;

            AgentWinner::where('scheme_id', $schemeId)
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
                    $customer = $this->findCustomerForAgentWinner($dummy);
                    $finalTicket = strtoupper(trim($winner['ticket_number']));

                    if ($customer) {
                        $dbSeries = strtoupper(trim($customer->series ?? ''));
                        $dbTicketRaw = strtoupper(trim($customer->ticket_number));
                        $s = preg_replace('/[^A-Z]/', '', $dbSeries . $dbTicketRaw);
                        $n = (int) preg_replace('/[^0-9]/', '', $dbTicketRaw);
                        $finalTicket = $s . $n;
                    } else {
                        $s = preg_replace('/[^A-Z]/', '', $winner['ticket_number']);
                        $n = (int) preg_replace('/[^0-9]/', '', $winner['ticket_number']);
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
                AgentWinner::insert($dataToInsert);
            }

            return response()->json(['success' => true, 'message' => 'Agent Draw declared and winners saved successfully!']);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Failed to declare agent draw: ' . $e->getMessage()], 500);
        }
    }
}