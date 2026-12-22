import re

def modify_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    target = """        $query = FieldMaster::withoutGlobalScope('not_promoted');

        if ($request->boolean('trashed')) {
            $query->onlyTrashed();
        }"""
        
    insert = """        $query = FieldMaster::withoutGlobalScope('not_promoted')
            ->addSelect([
                'total_tickets' => \App\Models\Customer::selectRaw('count(*)')
                    ->whereIn('sub_agent_id', \App\Models\SubAgent::select('id')
                        ->whereIn('agent_id', \App\Models\Agent::select('id')
                            ->whereColumn('field_master_id', 'field_masters.id')
                        )
                    )
            ]);

        if ($request->boolean('trashed')) {
            $query->onlyTrashed();
        }"""

    if target in content:
        content = content.replace(target, insert)
        with open(filename, 'w', encoding='utf-8') as f:
            f.write(content)
        print("Success")
    else:
        print("Target not found")

modify_file('api/app/Http/Controllers/Api/FieldMasterController.php')
