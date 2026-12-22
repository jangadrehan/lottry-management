<?php
$content = file_get_contents("app/Http/Controllers/Api/CustomerController.php");
$method = "
    public function updateNote(Request \$request, string \$id)
    {
        \$customer = Customer::findOrFail(\$id);
        \$validated = \$request->validate([
            'note' => 'nullable|string'
        ]);
        \$customer->note = \$validated['note'] ?? null;
        \$customer->save();
        return response()->json(['message' => 'Note updated successfully.', 'note' => \$customer->note]);
    }
";
$content = str_replace("public function destroy(string \$id)", $method . "\n    public function destroy(string \$id)", $content);
file_put_contents("app/Http/Controllers/Api/CustomerController.php", $content);
