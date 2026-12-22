<?php

return [

    'paths' => [
        'api/*',
        'sanctum/csrf-cookie',
        'storage/*',
    ],

    'allowed_methods' => ['*'],

    'allowed_origins' => [
        'https://megaoffer.snhighwayfoodmall.in',
        'https://api.snhighwayfoodmall.in',
        // 'http://localhost:3000',
        // 'http://localhost:2000',
    ],

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,
    'supports_credentials' => true,
];