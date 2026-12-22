<?php
$content = file_get_contents("src/pages/Subagent/GiftDispatchReport.tsx");

// Fix thead
$content = str_replace(
    "style={{ zIndex: 1, backgroundColor: '#e2e8f0', borderBottom: '2px solid #000' }}",
    "style={{ zIndex: 1, borderBottom: '2px solid var(--bs-border-color)' }} className=\"bg-body-tertiary\"",
    $content
);

// Fix text-dark and border-dark in th
$content = str_replace("text-dark fw-bold border-dark", "text-body fw-bold border-secondary", $content);

// Fix Sr. col style
$content = str_replace(
    "style={{ backgroundColor: '#fdf6e3' }}",
    "className=\"bg-warning-subtle\"",
    $content
);

// Fix text-dark in td
$content = str_replace("text-dark fs-6 border-dark-subtle", "text-body fs-6 border-dark-subtle", $content);
$content = str_replace("text-dark border-dark-subtle", "text-body border-dark-subtle", $content);
$content = str_replace("text-dark border-dark", "text-body border-secondary", $content);

file_put_contents("src/pages/Subagent/GiftDispatchReport.tsx", $content);
