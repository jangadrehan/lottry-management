<?php
$content = file_get_contents("src/pages/Subagent/SubAgentGiftReport.tsx");

// 1. Remove #f4fcf7 from Card
$content = str_replace(
    "style={{ backgroundColor: '#f4fcf7' }}",
    "className=\"bg-body-tertiary\"",
    $content
);

// 2. Change Button bg-white to bg-body
$content = str_replace(
    "shadow-sm bg-white",
    "shadow-sm bg-body",
    $content
);

// 3. Change td bg-white to bg-body
$content = str_replace(
    "p-1 bg-white",
    "p-1 bg-body",
    $content
);

// 4. Change Input backgroundColor: #fffbfb
$content = str_replace(
    "style={{ width: '65px', backgroundColor: '#fffbfb' }}",
    "style={{ width: '65px' }} className=\"bg-danger-subtle text-danger\"",
    $content
);

// 5. Change tfoot backgroundColor: #e9ecef and borderTop: 2px solid #000
$content = str_replace(
    "style={{ zIndex: 1, backgroundColor: '#e9ecef', borderTop: '2px solid #000' }}",
    "style={{ zIndex: 1, borderTop: '2px solid var(--bs-border-color)' }} className=\"bg-body-tertiary\"",
    $content
);

// 6. Fix any duplicate classNames that might have been created on Card or tfoot
$content = preg_replace('/className="([^"]+)"\s+className="([^"]+)"/', 'className="$1 $2"', $content);

file_put_contents("src/pages/Subagent/SubAgentGiftReport.tsx", $content);
