<?php

// CORS settings (needed when testing the app through Expo Web).
// Native Expo Go / APK builds do not use CORS, but this keeps the API usable everywhere.
return [
    'paths' => ['api/*', 'sanctum/csrf-cookie'],
    'allowed_methods' => ['*'],
    'allowed_origins' => ['*'],
    'allowed_origins_patterns' => [],
    'allowed_headers' => ['*'],
    'exposed_headers' => [],
    'max_age' => 0,
    // Bearer-token auth: cookies are not used by the mobile app.
    'supports_credentials' => false,
];
