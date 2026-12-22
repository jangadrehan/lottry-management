import re

def modify_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    target = """                    ->where('sub_agents.is_promoted', 0)
                    ->when($request->filled('scheme_id'), fn($q) => $q->where('customers.scheme_id', $request->scheme_id))
            ]);"""
            
    insert = """                    ->where('sub_agents.is_promoted', 0)
                    ->when($request->filled('scheme_id'), fn($q) => $q->where('customers.scheme_id', $request->scheme_id)),
                
                'paid_tickets' => \App\Models\Customer::selectRaw('count(*)')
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
        with open(filename, 'w', encoding='utf-8') as f:
            f.write(content)
        print("Success")
    else:
        print("Target not found")

modify_file('api/app/Http/Controllers/Api/FieldMasterController.php')
