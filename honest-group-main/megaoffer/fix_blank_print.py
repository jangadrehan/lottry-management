import re

def modify_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    # Change component name
    content = content.replace("const FieldMasterPaymentCalculation: React.FC = () => {", "const FieldMasterBlankPrint: React.FC = () => {")
    content = content.replace("export default FieldMasterPaymentCalculation;", "export default FieldMasterBlankPrint;")

    # Remove regular Print/PDF and Pay Commission buttons
    content = re.sub(
        r'<Button color="success" onClick=\{.*?Pay Commission.*?<\/Button>',
        '',
        content,
        flags=re.DOTALL
    )
    content = re.sub(
        r'<Button outline color="danger".*?handlePrint\(\'pdf\', false\).*?<\/Button>',
        '',
        content,
        flags=re.DOTALL
    )
    content = re.sub(
        r'<Button outline color="primary".*?handlePrint\(\'print\', false\).*?<\/Button>',
        '',
        content,
        flags=re.DOTALL
    )
    
    # Change "Blank PDF" and "Blank Print" to just "PDF" and "Print"
    content = content.replace("> Blank PDF", "> PDF")
    content = content.replace("> Blank Print", "> Print")

    # Change table headers in handlePrint
    old_headers = """                <th>મેઈન એજન્ટ</th>
                <th>સબ એજન્ટ</th>
                <th>ટિકિટ</th>
                <th>રકમ (Amount)</th>
                <th>Running Ticket</th>
                <th style="width:120px;">રકમ (Amount)</th>"""
    new_headers = """                <th>મેઈન એજન્ટ</th>
                <th>સબ એજન્ટ</th>
                <th>ટિકિટ</th>
                <th>બાકી રકમ</th>
                <th>જમા ટિકિટ (New Draw)</th>
                <th style="width:120px;">જમા રકમ</th>"""
    content = content.replace(old_headers, new_headers)

    # Change page title
    content = content.replace('document.title = `Field Master Payment | ${documentTitle}`;', 'document.title = `Field Master Blank Print | ${documentTitle}`;')

    # Remove payment history card
    content = re.sub(
        r'\{\/\* ══════ PAYMENT HISTORY ══════ \*\/}.*?<\/CardBody>\s*<\/Card>',
        '',
        content,
        flags=re.DOTALL
    )

    with open(filename, 'w', encoding='utf-8') as f:
        f.write(content)
    print("Success")

modify_file('admin/src/pages/Fieldmaster/FieldMasterBlankPrint.tsx')
