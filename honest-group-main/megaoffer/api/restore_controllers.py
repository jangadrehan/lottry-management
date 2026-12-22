import os

files = [
    r"d:\REHAN\New Honest\honest-group\megaoffer\api\app\Http\Controllers\Api\SubAgentController.php",
    r"d:\REHAN\New Honest\honest-group\megaoffer\api\app\Http\Controllers\Api\AgentController.php",
    r"d:\REHAN\New Honest\honest-group\megaoffer\api\app\Http\Controllers\Api\FieldMasterController.php",
    r"d:\REHAN\New Honest\honest-group\megaoffer\api\app\Http\Controllers\Api\ManagementController.php"
]

for file in files:
    if os.path.exists(file):
        with open(file, 'r', encoding='utf-8') as f:
            content = f.read()

        # Restore loop and validation condition
        content = content.replace("if (false) {", "if (empty($commissionsInput)) {")
        content = content.replace("foreach ([] as $row) {", "foreach ($commissionsInput as $row) {")
        
        with open(file, 'w', encoding='utf-8') as f:
            f.write(content)

print("Done")
