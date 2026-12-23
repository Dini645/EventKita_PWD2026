<?php

return [
    'secret' => env('JWT_SECRET', 'ganti-dengan-secret-panjang-dan-acak'),
    'ttl' => (int) env('JWT_TTL', 3600), // detik
];
