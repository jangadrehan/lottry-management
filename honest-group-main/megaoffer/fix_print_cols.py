import re

def modify_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    old_headers = """                <th>મેઈન એજન્ટ</th>
                <th>સબ એજન્ટ</th>
                <th>ટિકિટ</th>
                <th>બાકી રકમ</th>
                <th>જમા ટિકિટ (New Draw)</th>
                <th style="width:120px;">જમા રકમ</th>"""
                
    new_headers = """                <th>મેઈન એજન્ટ</th>
                <th>સબ એજન્ટ</th>
                <th>ટિકિટ</th>
                <th>લાસ્ટ ડ્રો પેમેન્ટ</th>
                <th>બાકી રકમ</th>
                <th>જમા ટિકિટ (New Draw)</th>
                <th style="width:120px;">જમા રકમ</th>"""
                
    content = content.replace(old_headers, new_headers)

    old_row = """            <tr>
                <td>${printSr}</td>
                <td style="text-align:left;">${j===0 ? ag.agent_code + ' - ' + ag.agent_name : ''}</td>
                <td style="text-align:left;">${sa.sub_agent_code} - ${sa.sub_agent_name}</td>
                <td style="font-weight:bold;">${tCount}</td>
                <td style="font-weight:bold;color:#198754;">${isBlank ? '' : '₹' + fmt(saComm)}</td>
                <td></td>
                <td></td>
            </tr>"""
            
    new_row = """            <tr>
                <td>${printSr}</td>
                <td style="text-align:left;">${j===0 ? ag.agent_code + ' - ' + ag.agent_name : ''}</td>
                <td style="text-align:left;">${sa.sub_agent_code} - ${sa.sub_agent_name}</td>
                <td style="font-weight:bold;">${tCount}</td>
                <td style="font-weight:bold;color:#198754;">₹${fmt(lastDrawAmount)}</td>
                <td></td>
                <td></td>
                <td></td>
            </tr>"""
            
    if "const saComm = tCount * commRate;" in content:
        content = content.replace("const saComm = tCount * commRate;", "const saComm = tCount * commRate;\n            const lastDrawTickets = sa.last_draw_tickets || 0;\n            const lastDrawAmount = lastDrawTickets * (data.ticket_price || 0);")
        
    content = content.replace(old_row, new_row)
    
    old_colspan = """<td colspan="3" style="text-align:right; padding-right:15px; font-weight:bold; font-size:14px;">કુલ ટિકિટ (Total Tickets)</td>"""
    new_colspan = """<td colspan="3" style="text-align:right; padding-right:15px; font-weight:bold; font-size:14px;">કુલ ટિકિટ (Total Tickets)</td>"""
    
    # Let's adjust colspan in footer if needed.
    content = content.replace('colspan="3"', 'colspan="3"') # Wait, colspan is 3: Sr, Main Agent, Sub Agent. So the 4th column is Tickets. This remains 3.

    with open(filename, 'w', encoding='utf-8') as f:
        f.write(content)
    print("Success")

modify_file('admin/src/pages/Fieldmaster/FieldMasterBlankPrint.tsx')
