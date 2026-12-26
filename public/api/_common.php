<?php
declare(strict_types=1);

const SESSION_COOKIE_NAME = 'hershe_studio_session';
const SESSION_TTL_SECONDS = 43200; // 12 hours

function load_portal_config(): array {
    static $cached = null;
    if ($cached !== null) {
        return $cached;
    }

    $fileConfig = [];
    $configPath = __DIR__ . '/config.php';
    if (is_file($configPath)) {
        $loaded = require $configPath;
        if (is_array($loaded)) {
            $fileConfig = $loaded;
        }
    }

    $get = static function (string $key, string $default = '') use ($fileConfig): string {
        if (isset($fileConfig[$key]) && is_string($fileConfig[$key]) && trim($fileConfig[$key]) !== '') {
            return trim($fileConfig[$key]);
        }
        $envVal = getenv($key);
        if (is_string($envVal) && trim($envVal) !== '') {
            return trim($envVal);
        }
        return $default;
    };

    $cached = [
        'DB_HOST'              => $get('DB_HOST', 'localhost'),
        'DB_PORT'              => $get('DB_PORT', '3306'),
        'DB_NAME'              => $get('DB_NAME'),
        'DB_USER'              => $get('DB_USER'),
        'DB_PASS'              => $get('DB_PASS'),
        'RESEND_API_KEY'       => $get('RESEND_API_KEY'),
        'RESEND_FROM'          => $get('RESEND_FROM', 'DJ Hershe Booking <onboarding@resend.dev>'),
        'BOOKING_TO'           => $get('BOOKING_TO', 'hershemixes@gmail.com'),
        'ADMIN_USER'           => strtolower($get('ADMIN_USER', 'hershe')),
        'ADMIN_PASS'           => $get('ADMIN_PASS'),
        'ADMIN_SESSION_SECRET' => $get('ADMIN_SESSION_SECRET'),
    ];
    return $cached;
}

function send_json(int $statusCode, array $body): never {
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($body, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function is_https_request(): bool {
    if (!empty($_SERVER['HTTP_X_FORWARDED_PROTO'])) {
        $proto = strtolower(trim(explode(',', (string)$_SERVER['HTTP_X_FORWARDED_PROTO'])[0]));
        if ($proto === 'https') {
            return true;
        }
    }
    return !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
}

function get_client_ip(): string {
    $remote = trim((string)($_SERVER['REMOTE_ADDR'] ?? ''));
    if ($remote !== '' && filter_var($remote, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE) !== false) {
        return $remote;
    }
    if (!empty($_SERVER['HTTP_X_FORWARDED_FOR'])) {
        $parts = array_reverse(explode(',', (string)$_SERVER['HTTP_X_FORWARDED_FOR']));
        foreach ($parts as $rawPart) {
            $candidate = trim($rawPart);
            if ($candidate !== '' && filter_var($candidate, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE) !== false) {
                return $candidate;
            }
        }
    }
    return $remote !== '' ? $remote : 'unknown';
}

function is_origin_allowed(): bool {
    $origin = (string)($_SERVER['HTTP_ORIGIN'] ?? '');
    $host = (string)($_SERVER['HTTP_HOST'] ?? '');
    if ($origin === '' || $host === '') {
        return true;
    }
    $parsed = parse_url($origin);
    if (!is_array($parsed) || empty($parsed['host'])) {
        return false;
    }
    $originHost = $parsed['host'] . (isset($parsed['port']) ? ':' . $parsed['port'] : '');
    return strcasecmp($originHost, $host) === 0;
}

function base64url_encode(string $data): string {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function base64url_decode(string $data): string|false {
    $remainder = strlen($data) % 4;
    if ($remainder > 0) {
        $data .= str_repeat('=', 4 - $remainder);
    }
    return base64_decode(strtr($data, '-_', '+/'), true);
}

function timing_safe_equal_string(string $a, string $b): bool {
    return hash_equals(hash('sha256', $a, true), hash('sha256', $b, true));
}

function sign_session_token(array $payload, string $secret): string {
    $encoded = base64url_encode((string)json_encode($payload));
    $sig = base64url_encode(hash_hmac('sha256', $encoded, $secret, true));
    return $encoded . '.' . $sig;
}

function verify_session_token(string $token, string $secret): ?array {
    if ($token === '' || $secret === '') {
        return null;
    }
    $parts = explode('.', $token);
    if (count($parts) !== 2) {
        return null;
    }
    [$encoded, $sig] = $parts;
    if ($encoded === '' || $sig === '') {
        return null;
    }
    $expectedSig = base64url_encode(hash_hmac('sha256', $encoded, $secret, true));
    if (!timing_safe_equal_string($sig, $expectedSig)) {
        return null;
    }
    $decodedRaw = base64url_decode($encoded);
    if ($decodedRaw === false) {
        return null;
    }
    $parsed = json_decode($decodedRaw, true);
    if (
        !is_array($parsed) ||
        !isset($parsed['sub'], $parsed['exp']) ||
        !is_string($parsed['sub']) ||
        !is_int($parsed['exp']) ||
        $parsed['exp'] < time()
    ) {
        return null;
    }
    return ['sub' => $parsed['sub'], 'exp' => $parsed['exp']];
}

function set_session_cookie(string $value, int $maxAge): void {
    setcookie(SESSION_COOKIE_NAME, $value, [
        'expires'  => $maxAge > 0 ? time() + $maxAge : time() - 3600,
        'path'     => '/',
        'secure'   => is_https_request(),
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
}

function get_authenticated_admin(): ?array {
    $cfg = load_portal_config();
    if ($cfg['ADMIN_SESSION_SECRET'] === '') {
        return null;
    }
    $rawToken = (string)($_COOKIE[SESSION_COOKIE_NAME] ?? '');
    if ($rawToken === '') {
        return null;
    }
    $verified = verify_session_token($rawToken, $cfg['ADMIN_SESSION_SECRET']);
    if ($verified === null) {
        return null;
    }
    return ['user' => $verified['sub']];
}

function require_admin_session(): array {
    $session = get_authenticated_admin();
    if ($session === null) {
        send_json(401, [
            'ok'    => false,
            'error' => 'Authentication required. Please log in again.',
        ]);
    }
    return $session;
}

function read_json_body(int $maxBytes = 524288): array {
    $raw = file_get_contents('php://input', false, null, 0, $maxBytes + 1);
    if ($raw === false) {
        send_json(400, ['ok' => false, 'error' => 'Unable to read request body.']);
    }
    if (strlen($raw) > $maxBytes) {
        send_json(413, ['ok' => false, 'error' => 'Request payload is too large.']);
    }
    $trimmed = ltrim($raw);
    if ($trimmed === '' || $trimmed[0] !== '{') {
        send_json(400, ['ok' => false, 'error' => 'Invalid JSON payload.']);
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        send_json(400, ['ok' => false, 'error' => 'Invalid JSON payload.']);
    }
    return $decoded;
}

function ensure_data_dir(): string {
    $dir = __DIR__ . '/data';
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
    return $dir;
}

function is_rate_limited(string $bucketName, string $ip, int $windowSeconds, int $maxAttempts): bool {
    $dir = ensure_data_dir();
    $file = $dir . '/ratelimit-' . preg_replace('/[^a-z0-9_-]/i', '', $bucketName) . '.json';
    $now = time();
    $buckets = [];

    if (is_file($file)) {
        $loaded = json_decode((string)@file_get_contents($file), true);
        if (is_array($loaded)) {
            $buckets = $loaded;
        }
    }

    $ipKey = hash('sha256', $ip);

    // Prune expired buckets to prevent unbounded growth
    foreach ($buckets as $k => $list) {
        if (!is_array($list)) {
            unset($buckets[$k]);
            continue;
        }
        $fresh = array_values(array_filter(
            $list,
            static fn($t): bool => is_int($t) && ($now - $t) < $windowSeconds
        ));
        if (count($fresh) === 0) {
            unset($buckets[$k]);
        } else {
            $buckets[$k] = $fresh;
        }
    }

    $timestamps = $buckets[$ipKey] ?? [];

    if (count($timestamps) >= $maxAttempts) {
        @file_put_contents($file, json_encode($buckets), LOCK_EX);
        return true;
    }

    $timestamps[] = $now;
    $buckets[$ipKey] = $timestamps;
    @file_put_contents($file, json_encode($buckets), LOCK_EX);
    return false;
}
