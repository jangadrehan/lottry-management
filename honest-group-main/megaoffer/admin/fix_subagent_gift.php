<?php
$content = file_get_contents("src/pages/Subagent/SubAgentGiftReport.tsx");

// Fix thead style and text-dark
$content = str_replace(
    "style={{ zIndex: 1, backgroundColor: '#e9ecef', borderBottom: '2px solid #000' }}",
    "style={{ zIndex: 1, borderBottom: '2px solid var(--bs-border-color)' }} className=\"bg-body-tertiary\"",
    $content
);
$content = str_replace("text-dark fw-bold border-dark", "text-body fw-bold border-secondary", $content);

// Fix table-success
$content = str_replace('"table-success"', '"bg-success-subtle"', $content);

file_put_contents("src/pages/Subagent/SubAgentGiftReport.tsx", $content);
