<?php
$content = file_get_contents("src/pages/Subagent/GiftDispatchReport.tsx");

// 1. Line 497 background: #fff
$content = preg_replace('/background:\s*#fff;/i', 'background: var(--bs-body-bg);', $content);

// 2. Line 660 backgroundColor: #fff9f9
$content = str_replace("style={{ backgroundColor: '#fff9f9' }}", "className=\"bg-body-tertiary\"", $content);

// 3. Line 764 bg-light
$content = str_replace('bg-light', 'bg-body-tertiary', $content);

// 4. Line 788 backgroundColor: #fff5f5
$content = str_replace("style={{ backgroundColor: '#fff5f5' }}", "className=\"bg-danger-subtle\"", $content);

file_put_contents("src/pages/Subagent/GiftDispatchReport.tsx", $content);
