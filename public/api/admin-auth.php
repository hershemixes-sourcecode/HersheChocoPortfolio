<?php
declare(strict_types=1);

require_once __DIR__ . '/_common.php';

$method = strtoupper((string)($_SERVER['REQUEST_METHOD'] ?? 'GET'));
$cfg = load_portal_config();

if ($method === 'GET') {
    $session = get_authenticated_admin();
    send_json(200, [
        'ok'            => true,
        'authenticated' => $session !== null,
        'user'          => $session['user'] ?? null,
    ]);
}

if (!is_origin_allowed()) {
    send_json(403, ['ok' => false, 'error' => 'Forbidden origin.']);
}

if ($method === 'DELETE') {
    set_session_cookie('', 0);
    send_json(200, ['ok' => true, 'authenticated' => false]);
}

if ($method !== 'POST') {
    header('Allow: GET, POST, DELETE');
    send_json(405, ['ok' => false, 'error' => 'Method not allowed.']);
}

if ($cfg['ADMIN_PASS'] === '' || $cfg['ADMIN_SESSION_SECRET'] === '') {
    send_json(503, [
        'ok'    => false,
        'error' => 'Admin credentials are not configured on this server (api/config.php).',
    ]);
}

if (is_rate_limited('login', get_client_ip(), 600, 8)) {
    send_json(429, [
        'ok'    => false,
        'error' => 'Too many login attempts. Please wait a few minutes.',
    ]);
}

$contentType = strtolower((string)($_SERVER['CONTENT_TYPE'] ?? ''));
if (!str_contains($contentType, 'application/json')) {
    send_json(415, ['ok' => false, 'error' => 'Content-Type must be application/json.']);
}

$body = read_json_body(16384);
$submittedUser = isset($body['username']) && is_string($body['username'])
    ? strtolower(trim($body['username']))
    : '';
$submittedPass = isset($body['password']) && is_string($body['password'])
    ? $body['password']
    : '';

$userMatches = timing_safe_equal_string($submittedUser, $cfg['ADMIN_USER'])
    || timing_safe_equal_string($submittedUser, 'hershemixes@gmail.com');
$passMatches = timing_safe_equal_string($submittedPass, $cfg['ADMIN_PASS']);

if (!$userMatches || !$passMatches) {
    send_json(401, ['ok' => false, 'error' => 'Incorrect username or password.']);
}

$exp = time() + SESSION_TTL_SECONDS;
$token = sign_session_token(['sub' => $cfg['ADMIN_USER'], 'exp' => $exp], $cfg['ADMIN_SESSION_SECRET']);
set_session_cookie($token, SESSION_TTL_SECONDS);

send_json(200, [
    'ok'            => true,
    'authenticated' => true,
    'user'          => $cfg['ADMIN_USER'],
]);
