<?php
declare(strict_types=1);

/**
 * Hostinger Shared Hosting Configuration Template
 *
 * 1. Copy this file to `public_html/api/config.php` on Hostinger.
 * 2. Replace the placeholder values below with your real secrets.
 * 3. NEVER commit `api/config.php` to Git.
 */

return [
    'RESEND_API_KEY'       => 're_your_resend_api_key_here',
    'ADMIN_USER'           => 'hershe',
    'ADMIN_PASS'           => 'your_strong_admin_password_here',
    'ADMIN_SESSION_SECRET' => 'replace_with_a_long_random_64_hex_char_secret_string',
];
