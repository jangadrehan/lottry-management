<?php
$content = file_get_contents("src/pages/Winner/WinnerList.tsx");

// Fix .pending-slot-row
$content = str_replace(
    ".pending-slot-row { background: #fffbeb; }",
    ".pending-slot-row { background: var(--bs-warning-bg-subtle); }",
    $content
);

// Fix Saved Winners table row border
$content = str_replace(
    "style={{ borderBottom: '1px solid #f1f5f9' }}",
    "style={{ borderBottom: '1px solid var(--bs-border-color)' }}",
    $content
);

// Fix the Pending tags (Line 1431)
$searchTag = "style={{ cursor: 'pointer', fontSize: '11px', padding: '2px 8px', borderRadius: '12px', border: `1px solid \${slotKey(slot) === activeSlotKey ? '#f59e0b' : '#e5e7eb'}`, background: slotKey(slot) === activeSlotKey ? '#fef3c7' : '#fff', fontWeight: slotKey(slot) === activeSlotKey ? 700 : 400, color: slotKey(slot) === activeSlotKey ? '#92400e' : '#6b7280' }}";

$replaceTag = "className={slotKey(slot) === activeSlotKey ? 'bg-warning-subtle text-warning border border-warning' : 'bg-body text-body border border-secondary'} style={{ cursor: 'pointer', fontSize: '11px', padding: '2px 8px', borderRadius: '12px', fontWeight: slotKey(slot) === activeSlotKey ? 700 : 400 }}";

$content = str_replace($searchTag, $replaceTag, $content);

file_put_contents("src/pages/Winner/WinnerList.tsx", $content);
