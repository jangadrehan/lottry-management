import re

def modify_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    # Replace the old lastDrawAmount calculation
    target = """const lastDrawTickets = sa.last_draw_tickets || 0;
            const lastDrawAmount = lastDrawTickets * (data.ticket_price || 0);"""
            
    insert = """const lastDrawAmount = (sa as any).last_draw_payment || 0;"""
    
    if target in content:
        content = content.replace(target, insert)
        with open(filename, 'w', encoding='utf-8') as f:
            f.write(content)
        print("Success")
    else:
        print("Target not found")

modify_file('admin/src/pages/Fieldmaster/FieldMasterBlankPrint.tsx')
