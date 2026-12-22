import re

def insert_handleprint(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    idx = content.find('    return (')
    if idx == -1: idx = content.find('    return <')

    to_insert = """    const handlePrint = () => {
        const win = window.open("", "_blank");
        if (win) { win.document.write(buildPrintPdfHtml()); win.document.close(); }
    };

"""
    new_content = content[:idx] + to_insert + content[idx:]
    with open(filename, 'w', encoding='utf-8') as f:
        f.write(new_content)

insert_handleprint('admin/src/pages/Subscription/DrawLedgerReport.tsx')
insert_handleprint('admin/src/pages/Subscription/DrawDepositReport.tsx')
