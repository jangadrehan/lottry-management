<?php
$content = file_get_contents("src/pages/Winner/WinnerList.tsx");

// 1. LIVE EDIT badge
$content = str_replace(
    "style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '8px', padding: '4px 10px', fontSize: '0.76rem', color: '#166534' }}",
    "className=\"bg-success-subtle text-success border border-success\" style={{ display: 'flex', alignItems: 'center', gap: '6px', borderRadius: '8px', padding: '4px 10px', fontSize: '0.76rem' }}",
    $content
);

// 2. Select Prize Container (Left side)
$content = str_replace(
    "className=\"border rounded-3 p-3 h-100\" style={{ background: '#fafafa' }}",
    "className=\"border rounded-3 p-3 h-100 bg-body-tertiary\"",
    $content
);

// 3. Saved Winners Container (Right side)
$content = str_replace(
    "className=\"border rounded-3 p-3 h-100\" style={{ background: '#fff', maxHeight: '420px', overflowY: 'auto' }}",
    "className=\"border rounded-3 p-3 h-100 bg-body-tertiary\" style={{ maxHeight: '420px', overflowY: 'auto' }}",
    $content
);

// 4. Saved Winners Table Header
$content = preg_replace(
    "/<thead style={{ position: 'sticky', top: 0, background: '#f8fafc', zIndex: 1 }}>/",
    "<thead className=\"bg-body-secondary\" style={{ position: 'sticky', top: 0, zIndex: 1 }}>",
    $content
);

file_put_contents("src/pages/Winner/WinnerList.tsx", $content);
