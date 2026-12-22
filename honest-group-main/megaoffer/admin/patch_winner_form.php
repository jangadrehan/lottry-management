<?php
$content = file_get_contents("src/pages/Winner/WinnerDeclarationForm.tsx");

// 1. Remove hardcoded white background and black text on the wrapper
$content = str_replace(
    'className="printable-form mt-4" style={{ backgroundColor: "#fff", color: "#000", padding: "20px" }}',
    'className="printable-form mt-4 bg-body text-body p-4 rounded-3 border shadow-sm"',
    $content
);

// 2. Fix the screen table border color
$content = str_replace(
    '.print-table td { border: 1px solid #000; padding: 8px; vertical-align: middle; }',
    '.print-table td { border: 1px solid var(--bs-border-color); padding: 8px; vertical-align: middle; color: inherit; }',
    $content
);

// 3. Fix the hardcoded #ccc and #999 logo placeholder
$content = str_replace(
    'style={{ border: "2px dashed #ccc", padding: "20px", display: "inline-block", color: "#999", fontSize: "11px" }}',
    'className="border border-2 border-secondary border-dashed p-3 d-inline-block text-muted" style={{ fontSize: "11px" }}',
    $content
);

// 4. Fix Scheme Name hardcoded black color
$content = str_replace(
    'style={{ fontWeight: "bold", fontSize: "15px", marginTop: "10px", color: "#000" }}',
    'style={{ fontWeight: "bold", fontSize: "15px", marginTop: "10px" }} className="text-body"',
    $content
);

// 5. Fix hardcoded #f0f0f0 background
$content = str_replace(
    'style={{ backgroundColor: "#f0f0f0" }}',
    'className="bg-body-tertiary"',
    $content
);

// 6. Fix signature black lines
$content = str_replace(
    'borderBottom: "1px solid black"',
    'borderBottom: "1px solid currentColor"',
    $content
);

// 7. Fix footer box border
$content = str_replace(
    'border border-2 border-dark text-center fw-bold p-3 fs-5 mt-4 footer-box',
    'border border-2 text-center fw-bold p-3 fs-5 mt-4 footer-box',
    $content
);

// 8. Add print-specific rules for signature lines and footer borders
$printCss = '
                        /* 5. Force the footer box to stay tight and avoid breaking */
                        .footer-box { margin-top: 10px !important; padding: 10px !important; font-size: 14px !important; page-break-inside: avoid; border-color: #000 !important; }
                        .signature-box div[style*="borderBottom"] { border-bottom: 1px solid #000 !important; }
';
$content = str_replace('/* 5. Force the footer box to stay tight and avoid breaking */
                        .footer-box { margin-top: 10px !important; padding: 10px !important; font-size: 14px !important; page-break-inside: avoid; }', $printCss, $content);

file_put_contents("src/pages/Winner/WinnerDeclarationForm.tsx", $content);
