<?php
declare(strict_types=1);

require_once __DIR__ . '/_common.php';

const BOOKING_RECIPIENT = 'hershemixes@gmail.com';
const BOOKING_SENDER = 'DJ Hershe Booking <onboarding@resend.dev>';

$method = strtoupper((string)($_SERVER['REQUEST_METHOD'] ?? 'GET'));
if ($method !== 'POST') {
    header('Allow: POST');
    send_json(405, ['ok' => false, 'error' => 'Method not allowed.']);
}

if (!is_origin_allowed()) {
    send_json(403, ['ok' => false, 'error' => 'Forbidden origin.']);
}

$contentType = strtolower((string)($_SERVER['CONTENT_TYPE'] ?? ''));
if (!str_contains($contentType, 'application/json')) {
    send_json(415, ['ok' => false, 'error' => 'Content-Type must be application/json.']);
}

if (is_rate_limited('booking', get_client_ip(), 600, 5)) {
    send_json(429, [
        'ok'    => false,
        'error' => 'Too many booking requests. Please wait a few minutes or email directly.',
    ]);
}

$body = read_json_body(16384);

$cleanSingle = static function (mixed $value, int $maxLen): string {
    if (!is_string($value)) return '';
    $v = trim((string)preg_replace('/[\r\n\0]+/', ' ', $value));
    return function_exists('mb_substr') ? mb_substr($v, 0, $maxLen, 'UTF-8') : substr($v, 0, $maxLen);
};

$cleanMulti = static function (mixed $value, int $maxLen): string {
    if (!is_string($value)) return '';
    $v = trim(str_replace("\0", '', $value));
    return function_exists('mb_substr') ? mb_substr($v, 0, $maxLen, 'UTF-8') : substr($v, 0, $maxLen);
};

// Honeypot trap
if ($cleanSingle($body['website'] ?? '', 100) !== '') {
    send_json(200, ['ok' => true]);
}

$name      = $cleanSingle($body['name'] ?? '', 120);
$email     = $cleanSingle($body['email'] ?? '', 254);
$phone     = $cleanSingle($body['phone'] ?? '', 80);
$eventDate = $cleanSingle($body['eventDate'] ?? '', 80);
$city      = $cleanSingle($body['city'] ?? '', 120);
$venue     = $cleanSingle($body['venue'] ?? '', 160);
$budget    = $cleanSingle($body['budget'] ?? '', 120);
$message   = $cleanMulti($body['message'] ?? '', 4000);

if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || $message === '') {
    send_json(400, [
        'ok'    => false,
        'error' => 'Please provide your name, a valid email address, and message.',
    ]);
}

$cfg = load_portal_config();
$apiKey = $cfg['RESEND_API_KEY'];
$sender = $cfg['RESEND_FROM'] !== '' ? $cfg['RESEND_FROM'] : BOOKING_SENDER;
$recipient = $cfg['BOOKING_TO'] !== '' ? $cfg['BOOKING_TO'] : BOOKING_RECIPIENT;
if ($apiKey === '' || $apiKey === 're_your_resend_api_key_here') {
    send_json(503, [
        'ok'    => false,
        'error' => 'Booking email service is not configured yet. Please email hershemixes@gmail.com directly.',
    ]);
}

$esc = static fn(string $s): string => htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');

$rows = [
    ['Name', $name],
    ['Email', $email],
    ['Phone / WhatsApp', $phone !== '' ? $phone : 'Not provided'],
    ['Event Date', $eventDate !== '' ? $eventDate : 'Not provided'],
    ['City / Country', $city !== '' ? $city : 'Not provided'],
    ['Venue or Festival', $venue !== '' ? $venue : 'Not provided'],
    ['Budget & Currency', $budget !== '' ? $budget : 'Not provided'],
];

$detailRowsHtml = '';
foreach ($rows as [$label, $val]) {
    $detailRowsHtml .= '<tr>'
        . '<td style="padding:8px 12px;border-bottom:1px solid #e5e5e5;font-weight:600;color:#111;width:180px;">' . $esc($label) . '</td>'
        . '<td style="padding:8px 12px;border-bottom:1px solid #e5e5e5;color:#222;">' . $esc($val) . '</td>'
        . '</tr>';
}

$html = '<div style="font-family:Helvetica,Arial,sans-serif;max-width:640px;margin:0 auto;color:#111;">'
    . '<h2 style="margin:0 0 12px;font-size:20px;">New DJ Hershe Booking Inquiry</h2>'
    . '<p style="margin:0 0 16px;color:#444;">Submitted via hersheofficial.com booking form.</p>'
    . '<table style="width:100%;border-collapse:collapse;margin-bottom:20px;font-size:14px;">' . $detailRowsHtml . '</table>'
    . '<div style="padding:14px 16px;background:#f5f4ee;border-radius:6px;">'
    . '<p style="margin:0 0 6px;font-weight:700;font-size:13px;text-transform:uppercase;">Message &amp; Musical Vibe</p>'
    . '<p style="margin:0;white-space:pre-wrap;line-height:1.5;font-size:14px;">' . $esc($message) . '</p>'
    . '</div></div>';

$payload = json_encode([
    'from'     => $sender,
    'to'       => [$recipient],
    'reply_to' => $email,
    'subject'  => 'DJ Hershe Booking Inquiry — ' . $name . ($eventDate !== '' ? " ({$eventDate})" : ''),
    'html'     => $html,
], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

$ch = curl_init('https://api.resend.com/emails');
curl_setopt_array($ch, [
    CURLOPT_POST           => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT        => 15,
    CURLOPT_HTTPHEADER     => [
        'Authorization: Bearer ' . $apiKey,
        'Content-Type: application/json',
    ],
    CURLOPT_POSTFIELDS     => $payload,
]);

$responseBody = curl_exec($ch);
$httpStatus = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlErr = curl_error($ch);
curl_close($ch);

if ($responseBody === false || $curlErr !== '' || $httpStatus < 200 || $httpStatus >= 300) {
    send_json(502, [
        'ok'    => false,
        'error' => 'Unable to send your booking email right now. Please try emailing hershemixes@gmail.com directly.',
    ]);
}

send_json(200, ['ok' => true]);
