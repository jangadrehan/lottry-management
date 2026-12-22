<?php
$content = file_get_contents("src/pages/Subagent/SubAgentGiftReport.tsx");
$content = preg_replace(
    '/className="text-center fw-bold text-danger border-danger-subtle shadow-none mx-auto"\s*style={{ width: \'65px\' }} className="bg-danger-subtle text-danger"/',
    'className="text-center fw-bold text-danger border-danger-subtle shadow-none mx-auto bg-danger-subtle" style={{ width: \'65px\' }}',
    $content
);
file_put_contents("src/pages/Subagent/SubAgentGiftReport.tsx", $content);
