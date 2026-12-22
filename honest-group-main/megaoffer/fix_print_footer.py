import re

def modify_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()
        
    # We need to compute total last draw amount
    content = content.replace("let totalTableTickets = 0;", "let totalTableTickets = 0;\n        let totalLastDrawAmount = 0;")
    content = content.replace("totalTableTickets += tCount;", "totalTableTickets += tCount;\n            totalLastDrawAmount += lastDrawAmount;")

    old_footer = """<td style="font-size:14px; font-weight:bold; color:#198754;">${isBlank ? '' : '₹' + fmt(totalTableTickets * commRate)}</td>
                <td colspan="2"></td>"""
                
    new_footer = """<td style="font-size:14px; font-weight:bold; color:#198754;">₹${fmt(totalLastDrawAmount)}</td>
                <td colspan="3"></td>"""

    if old_footer in content:
        content = content.replace(old_footer, new_footer)

    with open(filename, 'w', encoding='utf-8') as f:
        f.write(content)
    print("Success")

modify_file('admin/src/pages/Fieldmaster/FieldMasterBlankPrint.tsx')
