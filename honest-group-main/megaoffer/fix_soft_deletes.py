import re

def modify_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    # Add whereNull('deleted_at') to both queries
    target1 = """->where('scheme_id', $schemeId)
                ->whereIn('sub_agent_id', $saIds)
                ->where('draw_number', $lastDrawNumber)"""
                
    insert1 = """->where('scheme_id', $schemeId)
                ->whereIn('sub_agent_id', $saIds)
                ->whereNull('deleted_at')
                ->where('draw_number', $lastDrawNumber)"""
                
    if target1 in content:
        content = content.replace(target1, insert1)
        
    target2 = """->where('scheme_id', $schemeId)
                ->whereIn('sub_agent_id', $saIds)
                ->where('draw_number', '<=', $lastDrawNumber)"""
                
    insert2 = """->where('scheme_id', $schemeId)
                ->whereIn('sub_agent_id', $saIds)
                ->whereNull('deleted_at')
                ->where('draw_number', '<=', $lastDrawNumber)"""
                
    if target2 in content:
        content = content.replace(target2, insert2)

    with open(filename, 'w', encoding='utf-8') as f:
        f.write(content)
    print("Success")

modify_file('api/app/Http/Controllers/Api/FieldMasterPaymentCalculationController.php')
