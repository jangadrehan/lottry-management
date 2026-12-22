import re

def update_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    target_str = """        {
          label: t("nav_all_customers"),
          link: "/customers",
          isActive: location.pathname === "/customers",
          click: () => navigate("/customers"),
        },"""
        
    insert_str = target_str + """
        {
          label: t("Pending Winner Customer List") || "Pending Winner Customer List",
          link: "/customers/pending-winners",
          isActive: location.pathname === "/customers/pending-winners",
          click: () => navigate("/customers/pending-winners"),
        },"""

    if target_str in content:
        content = content.replace(target_str, insert_str)
        with open(filename, 'w', encoding='utf-8') as f:
            f.write(content)
        print("Success")
    else:
        print("Could not find menu to replace.")

update_file('admin/src/Layouts/LayoutMenuData.tsx')
