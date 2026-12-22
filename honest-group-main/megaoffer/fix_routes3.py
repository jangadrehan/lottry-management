import re

def update_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    # Route
    route_target = '{ path: "/field-masters/payment-calculation/:fieldMasterId?", component: wrap(<FieldMasterPaymentCalculation />) },'
    route_insert = route_target + '\n  { path: "/field-masters/blank-print", component: wrap(<FieldMasterBlankPrint />) },'
    if route_target in content and '/field-masters/blank-print' not in content:
        content = content.replace(route_target, route_insert)

    # Import
    import_target = 'import FieldMasterPaymentCalculation from "pages/Fieldmaster/FieldMasterPaymentCalculation";'
    import_insert = import_target + '\nimport FieldMasterBlankPrint from "../pages/Fieldmaster/FieldMasterBlankPrint";'
    if import_target in content and 'import FieldMasterBlankPrint' not in content:
        content = content.replace(import_target, import_insert)

    with open(filename, 'w', encoding='utf-8') as f:
        f.write(content)
    print("Success")

update_file('admin/src/Routes/allRoutes.tsx')
