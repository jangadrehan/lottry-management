import re

def modify_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    # We need to add calculation for `last_draw_payment`
    target_str = """        if ($drawNumberFilter) {
            // When a specific draw is selected, count customers who have 'paid' for that draw
            $saTickets = collect();
            foreach ($subAgentsData->pluck('sub_agent_id')->unique() as $saId) {
                $count = $allCustomers->filter(function ($c) use ($saId, $drawNumberFilter) {
                    if ($c->sub_agent_id != $saId) return false;
                    $payments = json_decode($c->draw_payments, true) ?? [];
                    return ($payments[$drawNumberFilter] ?? 'pending') === 'paid';
                })->count();
                if ($count > 0) {
                    $saTickets[$saId] = $count;
                }
            }
            $saTickets = collect($saTickets);
        } else {"""
        
    insert_str = """        $saLastDrawTickets = collect();
        if ($drawNumberFilter) {
            // When a specific draw is selected, count customers who have 'paid' for that draw
            $saTickets = collect();
            $lastDrawNumber = $drawNumberFilter - 1;
            foreach ($subAgentsData->pluck('sub_agent_id')->unique() as $saId) {
                $count = 0;
                $lastDrawCount = 0;
                foreach ($allCustomers as $c) {
                    if ($c->sub_agent_id == $saId) {
                        $payments = json_decode($c->draw_payments, true) ?? [];
                        if (($payments[$drawNumberFilter] ?? 'pending') === 'paid') {
                            $count++;
                        }
                        if ($lastDrawNumber > 0 && ($payments[$lastDrawNumber] ?? 'pending') === 'paid') {
                            $lastDrawCount++;
                        }
                    }
                }
                if ($count > 0) $saTickets[$saId] = $count;
                if ($lastDrawCount > 0) $saLastDrawTickets[$saId] = $lastDrawCount;
            }
            $saTickets = collect($saTickets);
        } else {"""

    if target_str in content:
        content = content.replace(target_str, insert_str)
        
    target2 = """            $agentGroupsRaw[$sa->agent_id]['sub_agents'][] = [
                'sub_agent_id'      => $sa->sub_agent_id,
                'sub_agent_code'    => $sa->sub_agent_code,
                'sub_agent_name'    => $sa->sub_agent_name,
                'ticket_count'      => $tickets,"""
    insert2 = target2 + """
                'last_draw_tickets' => (int) $saLastDrawTickets->get($sa->sub_agent_id, 0),"""
    
    if target2 in content:
        content = content.replace(target2, insert2)

    with open(filename, 'w', encoding='utf-8') as f:
        f.write(content)
    print("Success")

modify_file('api/app/Http/Controllers/Api/FieldMasterPaymentCalculationController.php')
