import re

def insert_actual_winners(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    # Find where soldKeys is created
    target_str = """            const soldKeys = new Set(
                activeCustomers.map(c => makeKey(c.series ?? "", c.ticket_number))
            );"""
            
    if target_str not in content:
        print("Could not find soldKeys definition")
        return False

    insert_str = """
            const actualWinners = allWinners.filter((w: any) => {
                const k = makeKey(w.series ?? "", w.ticket_number ?? "");
                return soldKeys.has(k);
            });
"""
    # Insert actualWinners right after soldKeys definition
    idx = content.find(target_str) + len(target_str)
    content = content[:idx] + insert_str + content[idx:]

    # Now replace original_winners: allWinners, with original_winners: actualWinners,
    content = content.replace("original_winners: allWinners,", "original_winners: actualWinners,")

    with open(filename, 'w', encoding='utf-8') as f:
        f.write(content)
        print("Success")

insert_actual_winners('admin/src/pages/Schemes/SchemeList.tsx')
