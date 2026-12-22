<?php
$content = file_get_contents("src/pages/Subscription/DrawDepositReport.tsx");

$content = str_replace('table-info bg-opacity-25', 'bg-info-subtle', $content);
$content = str_replace('table-info', 'bg-info-subtle', $content);

file_put_contents("src/pages/Subscription/DrawDepositReport.tsx", $content);
