import re

def modify_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    target = """        $query = FieldMaster::withoutGlobalScope('not_promoted')
            ->select('field_masters.*')
            ->addSelect([
                'total_tickets' => \App\Models\Customer::selectRaw('count(*)')
                    ->whereIn('sub_agent_id', \App\Models\SubAgent::select('id')
                        ->whereIn('agent_id', \App\Models\Agent::select('id')
                            ->whereColumn('field_master_id', 'field_masters.id')
                        )
                    )
            ]);"""
            
    insert = """        $query = FieldMaster::withoutGlobalScope('not_promoted')
            ->select('field_masters.*')
            ->addSelect([
                'total_tickets' => \App\Models\Customer::selectRaw('count(*)')
                    ->join('sub_agents', 'sub_agents.id', '=', 'customers.sub_agent_id')
                    ->join('agents', 'agents.id', '=', 'sub_agents.agent_id')
                    ->whereColumn('agents.field_master_id', 'field_masters.id')
                    ->whereNull('sub_agents.deleted_at')
                    ->whereNull('agents.deleted_at')
                    ->where('agents.is_promoted', 0)
                    ->where('sub_agents.is_promoted', 0)
                    ->when($request->filled('scheme_id'), fn($q) => $q->where('customers.scheme_id', $request->scheme_id))
            ]);"""

    if target in content:
        content = content.replace(target, insert)
        
        # Also let's filter Field Masters by scheme_id if needed
        # Wait, if we want to filter FieldMasters by scheme_id too, it could be good. 
        # The user's other pages (SubAgents) do filter the row if it doesn't match the scheme.
        # But wait, FieldMasters are NOT assigned directly to scheme? 
        # Actually in FieldMaster.php there is `scheme_id`.
        # Let's add the filter if it doesn't exist.
        if "if ($request->filled('scheme_id'))" not in content:
            filter_code = """        if ($request->boolean('trashed')) {
            $query->onlyTrashed();
        }
        
        if ($request->filled('scheme_id')) {
            $query->whereHas('agents.subAgents.customers', function($q) use ($request) {
                $q->where('scheme_id', $request->scheme_id);
            });
        }"""
            content = content.replace("""        if ($request->boolean('trashed')) {
            $query->onlyTrashed();
        }""", filter_code)

        with open(filename, 'w', encoding='utf-8') as f:
            f.write(content)
        print("Success")
    else:
        print("Target not found")

modify_file('api/app/Http/Controllers/Api/FieldMasterController.php')
