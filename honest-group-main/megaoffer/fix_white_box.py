import re

def modify_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    target = """                        if ((item as any).isBlank) {
                            content += `<td style="background:#ffffff;color:#ffffff;">&nbsp;</td>`;
                        } else {"""
                        
    insert = """                        if ((item as any).isBlank) {
                            content += `<td style="background:#ffffff;color:#000000;">${item.series} ${item.num}</td>`;
                        } else {"""

    if target in content:
        content = content.replace(target, insert)
        with open(filename, 'w', encoding='utf-8') as f:
            f.write(content)
        print("Success")
    else:
        print("Target not found")

modify_file('admin/src/pages/Schemes/SchemeList.tsx')
