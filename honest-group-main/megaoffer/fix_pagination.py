import re

def update_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    target_str = """                page: pageToFetch,
                per_page: perPage,
                ticket: debouncedTicketSearch || undefined,"""
                
    insert_str = """                page: pageToFetch,
                per_page: winnerFilter !== "all" ? 100000 : perPage,
                ticket: debouncedTicketSearch || undefined,"""
                
    if target_str in content:
        content = content.replace(target_str, insert_str)
        with open(filename, 'w', encoding='utf-8') as f:
            f.write(content)
        print("Success")
    else:
        print("Could not find per_page to replace")

update_file('admin/src/pages/Customer/CustomerList.tsx')
