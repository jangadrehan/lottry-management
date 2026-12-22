import re

def update_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    # Nav
    nav_target = 'else if (path.startsWith("/field-masters")) activate("fieldMaster");'
    nav_replace = 'else if (path.startsWith("/field-masters") || path.startsWith("/field-masters/payment-calculation") || path.startsWith("/field-masters/blank-print")) activate("fieldMaster");'
    if nav_target in content:
        content = content.replace(nav_target, nav_replace)
        
    menu_target = """        {
          label: "Paid Commission",
          link: "/field-masters/payment-calculation",
          isActive: location.pathname.startsWith("/field-masters/payment-calculation"),
          click: () => navigate("/field-masters/payment-calculation"),
        },"""
    menu_insert = menu_target + """
        {
          label: "Blank Print",
          link: "/field-masters/blank-print",
          isActive: location.pathname.startsWith("/field-masters/blank-print"),
          click: () => navigate("/field-masters/blank-print"),
        },"""
    
    if menu_target in content and 'Blank Print' not in content:
        content = content.replace(menu_target, menu_insert)

    with open(filename, 'w', encoding='utf-8') as f:
        f.write(content)
    print("Success")

update_file('admin/src/Layouts/LayoutMenuData.tsx')
