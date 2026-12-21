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
    // Hostinger MySQL Database (hPanel -> Databases -> Management)
    'DB_HOST'              => 'localhost',
    'DB_PORT'              => '3306',
    'DB_NAME'              => 'u805906529_your_db',
    'DB_USER'              => 'u805906529_your_user',
    'DB_PASS'              => 'your_mysql_password_here',

    // Resend Email API (https://resend.com/api-keys)
    'RESEND_API_KEY'       => 're_your_resend_api_key_here',
    'RESEND_FROM'          => 'DJ Hershe Booking <onboarding@resend.dev>',
    'BOOKING_TO'           => 'hershemixes@gmail.com',

    // Admin session signing secret (64+ random hex chars)
    'ADMIN_SESSION_SECRET' => 'replace_with_a_long_random_64_hex_char_secret_string',

    // Optional fallback only if MySQL is not configured yet
    'ADMIN_USER'           => 'hershe',
    'ADMIN_PASS'           => '',
];
