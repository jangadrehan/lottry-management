import re

def modify_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    target = """                                                        let rowBgColor = undefined;
                                                        if (isDeleted) {
                                                            rowBgColor = "var(--bs-secondary-bg, #f3f4f6)";
                                                        } else if (isWinner) {
                                                            rowBgColor = "#bbf7d0"; // Vivid Winner Green
                                                        }"""
    insert = """                                                        let rowBgColor = undefined;
                                                        if (isDeleted) {
                                                            rowBgColor = "var(--bs-secondary-bg, #f3f4f6)";
                                                        }"""

    if target in content:
        content = content.replace(target, insert)
        with open(filename, 'w', encoding='utf-8') as f:
            f.write(content)
        print("Success")
    else:
        print("Target not found")

modify_file('admin/src/pages/Customer/CustomerList.tsx')
