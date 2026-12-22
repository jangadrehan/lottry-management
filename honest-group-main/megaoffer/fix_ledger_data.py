import re

def modify_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    # The code to replace is between "// --- Added for Baki Rakam calculation ---" and "// ----------------------------------------"
    start_marker = "// --- Added for Baki Rakam calculation ---"
    end_marker = "// ----------------------------------------"
    
    if start_marker in content and end_marker in content:
        start_idx = content.find(start_marker)
        end_idx = content.find(end_marker) + len(end_marker)
        
        old_block = content[start_idx:end_idx]
        
        new_block = """// --- Added for Baki Rakam calculation (Using Subscription Ledger) ---
        $saPreviousPending = collect();
        if ($drawNumberFilter > 1) {
            $lastDrawNumber = $drawNumberFilter - 1;
            
            $saIds = $subAgentsData->pluck('sub_agent_id');
            
            // We fetch the ledger data (subscriptions table) exactly like SubscriptionLedger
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
        
        with open(filename, 'w', encoding='utf-8') as f:
            f.write(content)
        print("Success")
    else:
        print("Markers not found")

modify_file('api/app/Http/Controllers/Api/FieldMasterPaymentCalculationController.php')
