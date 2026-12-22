import re

def modify_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    # Move `totalLastDrawAmount += lastDrawAmount;` after declaration
    content = content.replace("totalLastDrawAmount += lastDrawAmount;", "")
    
    target = """const lastDrawAmount = lastDrawTickets * (data.ticket_price || 0);"""
    insert = """const lastDrawAmount = lastDrawTickets * (data.ticket_price || 0);
            totalLastDrawAmount += lastDrawAmount;"""
            
    content = content.replace(target, insert)

    with open(filename, 'w', encoding='utf-8') as f:
        f.write(content)
    print("Success")

modify_file('admin/src/pages/Fieldmaster/FieldMasterBlankPrint.tsx')
