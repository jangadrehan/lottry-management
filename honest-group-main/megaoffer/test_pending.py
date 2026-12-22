import re

def modify_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    # We need to calculate `sa_previous_pending` for each sub-agent up to `drawNumberFilter - 1`.
    # First, let's inject a query to get subscriptions and calculations for all sub-agents.
    insert_after = """        $saLastDrawTickets = collect();"""
    
    injected_code = """
        // --- Added for Baki Rakam calculation ---
        $saPreviousPending = collect();
        if ($drawNumberFilter > 1) {
            $lastDrawNumber = $drawNumberFilter - 1;
            
            // Sub agent comm rate
            $saCommRate = (float) ($scheme->sub_agent_commission > 0 ? $scheme->sub_agent_commission : ($scheme->commission ?? 0));
            
            $saIds = $subAgentsData->pluck('sub_agent_id');
            
            $saSubscriptions = DB::table('subscriptions')
                ->where('scheme_id', $schemeId)
                ->whereIn('sub_agent_id', $saIds)
                ->where('draw_number', '<=', $lastDrawNumber)
                ->select(
                    'sub_agent_id',
                    'draw_number',
                    DB::raw('SUM(COALESCE(ticket_count, 0)) as ticket_count'),
                    DB::raw('SUM(COALESCE(commission, 0)) as commission')
                )
                ->groupBy('sub_agent_id', 'draw_number')
                ->get()
                ->groupBy('sub_agent_id');
                
            $saCalcs = DB::table('sub_agent_payment_calculations')
                ->where('scheme_id', $schemeId)
                ->whereIn('sub_agent_id', $saIds)
                ->where('draw_number', '<=', $lastDrawNumber)
                ->get()
                ->groupBy('sub_agent_id');
                
            foreach ($saIds as $saId) {
                $subs = $saSubscriptions->get($saId, collect())->keyBy('draw_number');
                $calcs = $saCalcs->get($saId, collect())->keyBy('draw_number');
                
                $totalNet = 0;
                $totalDeposit = 0;
                
                for ($d = 1; $d <= $lastDrawNumber; $d++) {
                    $rate = (float) ($installmentAmounts[$d - 1] ?? (float) $scheme->ticket_price);
                    
                    $sub = $subs->get($d);
                    $tc = $sub ? (int) $sub->ticket_count : 0;
                    $comm = $sub ? (float) $sub->commission : ($tc * $saCommRate);
                    $amt = $tc * $rate;
                    
                    $calc = $calcs->get($d);
                    $rent = $calc ? (float) $calc->rent : 0.0;
                    $adv = $calc ? (float) $calc->advance_balance : 0.0;
                    $dep = $calc ? (float) $calc->deposit : 0.0;
                    
                    $net = max(0.0, $amt - $comm - $rent + $adv);
                    $totalNet += $net;
                    $totalDeposit += $dep;
                }
                
                $saPreviousPending[$saId] = max(0.0, $totalNet - $totalDeposit);
            }
        }
        // ----------------------------------------
"""
    
    if insert_after in content and "saPreviousPending" not in content:
        content = content.replace(insert_after, insert_after + injected_code)

    # Now add `previous_pending` to the `agentGroupsRaw` output
    target2 = """                'last_draw_tickets' => (int) $saLastDrawTickets->get($sa->sub_agent_id, 0),"""
    insert2 = target2 + """
                'previous_pending'  => (float) $saPreviousPending->get($sa->sub_agent_id, 0),"""
                
    if target2 in content and "previous_pending" not in content:
        content = content.replace(target2, insert2)

    with open(filename, 'w', encoding='utf-8') as f:
        f.write(content)
    print("Success")

modify_file('api/app/Http/Controllers/Api/FieldMasterPaymentCalculationController.php')
