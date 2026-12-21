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

// Mode 2: Direct binary upload to public_html/uploads/ with magic-byte verification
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

$uploadsDir = dirname(__DIR__) . '/uploads';
if (!is_dir($uploadsDir) && !@mkdir($uploadsDir, 0755, true)) {
    send_json(500, ['ok' => false, 'error' => 'Unable to create uploads directory.']);
}

// Defense-in-depth: ensure uploads/.htaccess disables script execution
$uploadsHtaccess = $uploadsDir . '/.htaccess';
if (!is_file($uploadsHtaccess)) {
    $htRules = <<<HTACCESS
Options -Indexes -ExecCGI
<FilesMatch "\.(?i:php[0-9]?|phtml|phar|pl|py|cgi|sh|shtml|html?|svg|js)$">
  <IfModule mod_authz_core.c>
    Require all denied
  </IfModule>
  <IfModule !mod_authz_core.c>
    Order deny,allow
    Deny from all
  </IfModule>
</FilesMatch>
<IfModule mod_headers.c>
  Header set X-Content-Type-Options "nosniff"
</IfModule>
HTACCESS;
    @file_put_contents($uploadsHtaccess, $htRules . "\n", LOCK_EX);
}

$maxBytes = 100 * 1024 * 1024; // 100 MB (subject to Hostinger PHP post_max_size)
$rawName = rawurldecode((string)($_SERVER['HTTP_X_UPLOAD_FILENAME'] ?? 'media'));
$stem = pathinfo(strtolower(basename($rawName)), PATHINFO_FILENAME);
$safeStem = (string)preg_replace('/[^a-z0-9_-]/', '-', $stem);
$safeStem = (string)preg_replace('/-+/', '-', trim($safeStem, '-_.'));
$safeStem = substr($safeStem !== '' ? $safeStem : 'media', 0, 64);

$tmpPath = $uploadsDir . '/.tmp-' . bin2hex(random_bytes(8));
$in = fopen('php://input', 'rb');
if ($in === false) {
    send_json(500, ['ok' => false, 'error' => 'Unable to read upload stream.']);
}

$out = fopen($tmpPath, 'wb');
if ($out === false) {
    fclose($in);
    send_json(500, ['ok' => false, 'error' => 'Unable to prepare upload file.']);
}

$total = 0;
while (!feof($in)) {
    $chunk = fread($in, 65536);
    if ($chunk === false) {
        fclose($in);
        fclose($out);
        @unlink($tmpPath);
        send_json(500, ['ok' => false, 'error' => 'Upload read error.']);
    }
    $len = strlen($chunk);
    if ($len === 0) continue;
    $total += $len;
    if ($total > $maxBytes) {
        fclose($in);
        fclose($out);
        @unlink($tmpPath);
        send_json(413, ['ok' => false, 'error' => 'File exceeds 100 MB limit.']);
    }
    fwrite($out, $chunk);
}

fclose($in);
fclose($out);

if ($total === 0) {
    @unlink($tmpPath);
    send_json(400, ['ok' => false, 'error' => 'Uploaded file is empty.']);
}

// Inspect real file content (magic bytes), not just client Content-Type header
$detectedMime = '';
if (function_exists('finfo_open')) {
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    if ($finfo !== false) {
        $detected = finfo_file($finfo, $tmpPath);
        finfo_close($finfo);
        if (is_string($detected)) {
            $detectedMime = strtolower(trim($detected));
        }
    }
}

// Some MP4/MOV encoders report application/octet-stream or video/x-m4v in libmagic
$effectiveMime = $detectedMime;
if ($effectiveMime === 'video/x-m4v' || $effectiveMime === 'application/mp4') {
    $effectiveMime = 'video/mp4';
}

if ($effectiveMime === '' || !isset($allowedTypes[$effectiveMime])) {
    @unlink($tmpPath);
    send_json(415, [
        'ok'    => false,
        'error' => 'File content does not match an allowed image or video format.',
    ]);
}

// Always force extension from the server-verified MIME type
$verifiedExt = $allowedTypes[$effectiveMime];
$finalName = (string)round(microtime(true) * 1000) . '-' . bin2hex(random_bytes(4)) . '-' . $safeStem . '.' . $verifiedExt;
$destPath = $uploadsDir . '/' . $finalName;

if (!@rename($tmpPath, $destPath)) {
    @unlink($tmpPath);
    send_json(500, ['ok' => false, 'error' => 'Unable to finalize uploaded file.']);
}
@chmod($destPath, 0644);

send_json(200, [
    'ok'   => true,
    'mode' => 'local',
    'url'  => '/uploads/' . $finalName,
]);
