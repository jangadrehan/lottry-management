import re

def modify_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    target = """        $query = FieldMaster::withoutGlobalScope('not_promoted')
            ->addSelect(["""
        
    insert = """        $query = FieldMaster::withoutGlobalScope('not_promoted')
            ->select('field_masters.*')
            ->addSelect(["""

    if target in content:
        content = content.replace(target, insert)
        with open(filename, 'w', encoding='utf-8') as f:
            f.write(content)
        print("Success")
    else:
        print("Target not found")

modify_file('api/app/Http/Controllers/Api/FieldMasterController.php')
