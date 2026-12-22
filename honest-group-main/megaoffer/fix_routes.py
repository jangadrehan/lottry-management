import re

def update_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    # Find the line: { path: "/customers", component: wrap(<CustomerList />) },
    target_str = '{ path: "/customers", component: wrap(<CustomerList />) },'
    insert_str = target_str + '\n  { path: "/customers/pending-winners", component: wrap(<CustomerList defaultFilter="loser" customTitle="Pending Winner Customer List" />) },'
    
    if target_str in content:
        content = content.replace(target_str, insert_str)
        with open(filename, 'w', encoding='utf-8') as f:
            f.write(content)
        print("Success")
    else:
        print("Could not find route to replace.")

update_file('admin/src/Routes/allRoutes.tsx')
