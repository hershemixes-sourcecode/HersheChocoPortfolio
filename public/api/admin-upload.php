<?php
declare(strict_types=1);

require_once __DIR__ . '/_common.php';

$method = strtoupper((string)($_SERVER['REQUEST_METHOD'] ?? 'GET'));
if ($method !== 'POST') {
    header('Allow: POST');
    send_json(405, ['ok' => false, 'error' => 'Method not allowed.']);
}

if (!is_origin_allowed()) {
    send_json(403, ['ok' => false, 'error' => 'Forbidden origin.']);
}

require_admin_session();

$contentType = strtolower((string)($_SERVER['CONTENT_TYPE'] ?? ''));

// Mode 1: Tell the React AdminPortalPage to upload directly to this Hostinger endpoint
if (str_contains($contentType, 'application/json')) {
    read_json_body(16384);
    send_json(200, ['ok' => true, 'mode' => 'local-required']);
}

// Mode 2: Direct binary upload to public_html/uploads/
$allowedTypes = [
    'image/jpeg'      => 'jpg',
    'image/png'       => 'png',
    'image/webp'      => 'webp',
    'image/gif'       => 'gif',
    'image/avif'      => 'avif',
    'video/mp4'       => 'mp4',
    'video/webm'      => 'webm',
    'video/quicktime' => 'mov',
];

$mimeBase = trim(explode(';', $contentType)[0] ?? '');
if (!isset($allowedTypes[$mimeBase])) {
    send_json(415, [
        'ok'    => false,
        'error' => 'Unsupported file type. Upload JPG, PNG, WebP, GIF, AVIF, MP4, WebM, or MOV.',
    ]);
}

$maxBytes = 100 * 1024 * 1024; // 100 MB (subject to Hostinger PHP post_max_size)
$rawName = rawurldecode((string)($_SERVER['HTTP_X_UPLOAD_FILENAME'] ?? 'media'));
$base = strtolower(basename($rawName));
$safeName = (string)preg_replace('/[^a-z0-9._-]/', '-', $base);
$safeName = (string)preg_replace('/-+/', '-', $safeName);
$safeName = ltrim($safeName, '.');
if ($safeName === '') {
    $safeName = 'media.' . $allowedTypes[$mimeBase];
}
$finalName = (string)round(microtime(true) * 1000) . '-' . $safeName;

$uploadsDir = dirname(__DIR__) . '/uploads';
if (!is_dir($uploadsDir) && !@mkdir($uploadsDir, 0755, true)) {
    send_json(500, ['ok' => false, 'error' => 'Unable to create uploads directory.']);
}

$in = fopen('php://input', 'rb');
if ($in === false) {
    send_json(500, ['ok' => false, 'error' => 'Unable to read upload stream.']);
}

$destPath = $uploadsDir . '/' . $finalName;
$out = fopen($destPath, 'wb');
if ($out === false) {
    fclose($in);
    send_json(500, ['ok' => false, 'error' => 'Unable to save uploaded file.']);
}

$total = 0;
while (!feof($in)) {
    $chunk = fread($in, 65536);
    if ($chunk === false) {
        fclose($in);
        fclose($out);
        @unlink($destPath);
        send_json(500, ['ok' => false, 'error' => 'Upload read error.']);
    }
    $len = strlen($chunk);
    if ($len === 0) continue;
    $total += $len;
    if ($total > $maxBytes) {
        fclose($in);
        fclose($out);
        @unlink($destPath);
        send_json(413, ['ok' => false, 'error' => 'File exceeds 100 MB limit.']);
    }
    fwrite($out, $chunk);
}

fclose($in);
fclose($out);

send_json(200, [
    'ok'   => true,
    'mode' => 'local',
    'url'  => '/uploads/' . $finalName,
]);
