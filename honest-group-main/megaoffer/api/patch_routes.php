<?php
$content = file_get_contents("routes/api.php");
$route = "Route::patch('admin/customers/{id}/note', [CustomerController::class, 'updateNote']);\n    Route::apiResource('admin/customers', CustomerController::class);";
$content = str_replace("Route::apiResource('admin/customers', CustomerController::class);", $route, $content);
file_put_contents("routes/api.php", $content);
