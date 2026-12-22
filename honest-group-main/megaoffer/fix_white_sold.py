import re

def modify_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    # 1. Change title
    target1 = "`All Remaining Tickets (Unsold + Active Sold) — (${fmtNum(combinedList.length)} tickets)`"
    insert1 = "`All Remaining Tickets (Unsold + Active Sold)`"

    if target1 in content:
        content = content.replace(target1, insert1)
        print("Replaced target 1 (title)")
    else:
        print("Target 1 not found")

    # 2. Change background for active sold
    target2 = """                            if ((item as any).isActiveSold) {
                                bg = "#fecaca"; // Light red for active sold
                            }"""
    insert2 = """                            if ((item as any).isActiveSold) {
                                bg = "#ffffff"; // White for active sold
                            }"""

    if target2 in content:
        content = content.replace(target2, insert2)
        print("Replaced target 2 (background color)")
    else:
        print("Target 2 not found")

    with open(filename, 'w', encoding='utf-8') as f:
        f.write(content)

modify_file('admin/src/pages/Schemes/SchemeList.tsx')
