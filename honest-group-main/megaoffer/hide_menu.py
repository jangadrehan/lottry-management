import re

def modify_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    target = """        {
          label: t("Pending Winner Customer List") || "Pending Winner Customer List",
          link: "/customers/pending-winners",
          isActive: location.pathname === "/customers/pending-winners",
          click: () => navigate("/customers/pending-winners"),
        },"""
    
    insert = """        ...(!isFieldMaster ? [{
          label: t("Pending Winner Customer List") || "Pending Winner Customer List",
          link: "/customers/pending-winners",
          isActive: location.pathname === "/customers/pending-winners",
          click: () => navigate("/customers/pending-winners"),
        }] : []),"""
        
    if target in content:
        content = content.replace(target, insert)
        with open(filename, 'w', encoding='utf-8') as f:
            f.write(content)
        print("Success")
    else:
        print("Not found")

modify_file('admin/src/Layouts/LayoutMenuData.tsx')
