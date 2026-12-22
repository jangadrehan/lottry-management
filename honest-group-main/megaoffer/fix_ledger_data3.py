import re

def modify_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    start_marker = "// --- Added for Baki Rakam calculation (Using Subscription Ledger) ---"
    end_marker = "// ----------------------------------------"
    
    if start_marker in content and end_marker in content:
        start_idx = content.find(start_marker)
        end_idx = content.find(end_marker) + len(end_marker)
        
        old_block = content[start_idx:end_idx]
        
        new_block = """// --- Added for Baki Rakam calculation (Using Subscription Ledger) ---
        $saPreviousPending = collect();
        $saLastDrawPayment = collect();
        
        if ($drawNumberFilter > 1) {
            $lastDrawNumber = $drawNumberFilter - 1;
            $saIds = $subAgentsData->pluck('sub_agent_id');
            
            // Fetch Last Draw Deposit (Amount paid in Draw N-1)
            $lastDrawPayments = DB::table('subscriptions')
                ->where('scheme_id', $schemeId)
                ->whereIn('sub_agent_id', $saIds)
                ->where('draw_number', $lastDrawNumber)
                ->select('sub_agent_id', DB::raw('SUM(deposit) as last_draw_deposit'))
                ->groupBy('sub_agent_id')
                ->pluck('last_draw_deposit', 'sub_agent_id');
                
            foreach ($lastDrawPayments as $saId => $depositAmount) {
                $saLastDrawPayment[$saId] = (float) $depositAmount;
            }
            
            // Fetch the ledger data UP TO lastDrawNumber
            $ledgerTotals = DB::table('subscriptions')
                ->where('scheme_id', $schemeId)
                ->whereIn('sub_agent_id', $saIds)
                ->where('draw_number', '<=', $lastDrawNumber)
                ->select(
                    'sub_agent_id',
                    DB::raw('SUM(net_total) as total_charged'),
                    DB::raw('SUM(deposit) as total_deposited')
                )
                ->groupBy('sub_agent_id')
                ->get();
                
            foreach ($ledgerTotals as $lt) {
                $charged = (float) $lt->total_charged;
                $deposited = (float) $lt->total_deposited;
                $saPreviousPending[$lt->sub_agent_id] = max(0.0, $charged - $deposited);
            }
        }
        // ----------------------------------------"""
        
        content = content.replace(old_block, new_block)
        
        # Add 'last_draw_payment' to the output array
        target_output = """                'last_draw_tickets' => (int) $saLastDrawTickets->get($sa->sub_agent_id, 0),"""
        insert_output = target_output + """
                'last_draw_payment' => (float) $saLastDrawPayment->get($sa->sub_agent_id, 0),"""
                
        if target_output in content and "'last_draw_payment'" not in content:
            content = content.replace(target_output, insert_output)
            
        with open(filename, 'w', encoding='utf-8') as f:
            f.write(content)
        print("Success")
    else:
        print("Markers not found")

modify_file('api/app/Http/Controllers/Api/FieldMasterPaymentCalculationController.php')
