<?php
$content = file_get_contents("src/pages/Subscription/DrawLedgerReport.tsx");

// Replace table-success and table-danger with bg-*-subtle
$content = str_replace('table-success bg-opacity-25', 'bg-success-subtle', $content);
$content = str_replace('table-danger bg-opacity-25', 'bg-danger-subtle', $content);
$content = str_replace('table-success', 'bg-success-subtle', $content);
$content = str_replace('table-danger', 'bg-danger-subtle', $content);

file_put_contents("src/pages/Subscription/DrawLedgerReport.tsx", $content);
