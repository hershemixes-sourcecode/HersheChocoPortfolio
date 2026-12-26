<?php
declare(strict_types=1);

require_once __DIR__ . '/_common.php';

$method = strtoupper((string)($_SERVER['REQUEST_METHOD'] ?? 'GET'));
$configFile = ensure_data_dir() . '/site-media.json';
$uploadsDir = dirname(__DIR__) . '/uploads';

const ALLOWED_GALLERY_CATEGORIES = [
    'BAR & CLUB SCENE',
    'PRIVATE PARTY',
    'CORPORATE EVENTS',
    'SEASONAL EVENTS',
];

function is_safe_url(mixed $url): bool {
    if (!is_string($url)) return false;
    $t = trim($url);
    if ($t === '' || strlen($t) > 2048) return false;
    return str_starts_with($t, 'https://') || str_starts_with($t, 'http://') || str_starts_with($t, '/');
}

function clean_text(mixed $value, string $fallback, int $maxLen = 400): string {
    if (!is_string($value)) return $fallback;
    $cleaned = trim(str_replace("\0", '', $value));
    if (function_exists('mb_substr')) {
        $cleaned = mb_substr($cleaned, 0, $maxLen, 'UTF-8');
    } else {
        $cleaned = substr($cleaned, 0, $maxLen);
    }
    return $cleaned !== '' ? $cleaned : $fallback;
}

function clean_id(mixed $value, string $fallback): string {
    if (!is_string($value)) return $fallback;
    $cleaned = strtolower(trim($value));
    $cleaned = (string)preg_replace('/[^a-z0-9\-_]/', '-', $cleaned);
    $cleaned = substr($cleaned, 0, 80);
    return $cleaned !== '' ? $cleaned : $fallback;
}

function sanitize_site_media_config(array $raw): array {
    $heroIn = is_array($raw['hero'] ?? null) ? $raw['hero'] : [];
    $aboutIn = is_array($raw['about'] ?? null) ? $raw['about'] : [];
    $ytIn = is_array($raw['youtube'] ?? null) ? $raw['youtube'] : [];
    $bkIn = is_array($raw['booking'] ?? null) ? $raw['booking'] : [];

    $workIn = is_array($raw['workItems'] ?? null) ? array_slice($raw['workItems'], 0, 24) : [];
    $setsIn = is_array($raw['liveSets'] ?? null) ? array_slice($raw['liveSets'], 0, 24) : [];
    $galIn = is_array($raw['galleryItems'] ?? null) ? array_slice($raw['galleryItems'], 0, 120) : [];
    $mixIn = is_array($raw['mixes'] ?? null) ? array_slice($raw['mixes'], 0, 40) : [];

    $workItems = [];
    foreach ($workIn as $idx => $item) {
        if (!is_array($item) || !is_safe_url($item['imageSrc'] ?? null)) continue;
        $workItems[] = [
            'id'          => clean_id($item['id'] ?? null, 'work-' . ($idx + 1)),
            'title'       => clean_text($item['title'] ?? null, 'DJ SERVICE', 120),
            'description' => clean_text($item['description'] ?? null, '', 600),
            'imageSrc'    => trim((string)$item['imageSrc']),
            'imageAlt'    => clean_text($item['imageAlt'] ?? null, 'DJ Hershe event photo', 200),
        ];
    }

    $liveSets = [];
    foreach ($setsIn as $idx => $item) {
        if (!is_array($item) || !is_safe_url($item['videoSrc'] ?? null)) continue;
        $liveSets[] = [
            'id'         => clean_id($item['id'] ?? null, 'set-' . ($idx + 1)),
            'clientName' => clean_text($item['clientName'] ?? null, 'Live DJ Set', 120),
            'details'    => clean_text($item['details'] ?? null, '', 600),
            'videoSrc'   => trim((string)$item['videoSrc']),
            'posterSrc'  => is_safe_url($item['posterSrc'] ?? null) ? trim((string)$item['posterSrc']) : '',
        ];
    }

    $galleryItems = [];
    foreach ($galIn as $idx => $item) {
        if (!is_array($item) || !is_safe_url($item['imageSrc'] ?? null)) continue;
        $cat = is_string($item['category'] ?? null) && in_array($item['category'], ALLOWED_GALLERY_CATEGORIES, true)
            ? $item['category']
            : 'BAR & CLUB SCENE';
        $galleryItems[] = [
            'id'            => clean_id($item['id'] ?? null, 'gal-' . ($idx + 1)),
            'category'      => $cat,
            'label'         => clean_text($item['label'] ?? null, 'Gallery Photo ' . ($idx + 1), 160),
            'imageSrc'      => trim((string)$item['imageSrc']),
            'featuredInAll' => !empty($item['featuredInAll']),
            'wide'          => !empty($item['wide']),
        ];
    }

    $mixes = [];
    foreach ($mixIn as $idx => $item) {
        if (!is_array($item)) continue;
        $coverSrc = is_safe_url($item['coverSrc'] ?? null) ? trim((string)$item['coverSrc']) : '';
        $mixcloudKey = clean_text($item['mixcloudKey'] ?? null, '', 240);
        if ($coverSrc === '' || $mixcloudKey === '') continue;

        $filterGenres = ['OPEN FORMAT'];
        if (is_array($item['filterGenres'] ?? null)) {
            $filtered = array_values(array_filter(
                $item['filterGenres'],
                static fn($g): bool => is_string($g) && trim($g) !== ''
            ));
            if (count($filtered) > 0) {
                $filterGenres = array_slice($filtered, 0, 8);
            }
        }

        $durSec = isset($item['durationSeconds']) && is_numeric($item['durationSeconds'])
            ? max(0, (int)round((float)$item['durationSeconds']))
            : 0;

        $mixes[] = [
            'id'              => clean_id($item['id'] ?? null, 'mix-' . ($idx + 1)),
            'genres'          => clean_text($item['genres'] ?? null, 'OPEN FORMAT', 120),
            'filterGenres'    => $filterGenres,
            'headline'        => clean_text($item['headline'] ?? null, 'HERSHE MIX', 120),
            'listTitle'       => clean_text($item['listTitle'] ?? null, 'Hershe Mix', 120),
            'title'           => clean_text($item['title'] ?? null, 'Hershe Edit', 180),
            'duration'        => clean_text($item['duration'] ?? null, '00:00', 20),
            'durationSeconds' => $durSec,
            'coverSrc'        => $coverSrc,
            'mixcloudKey'     => $mixcloudKey,
            'mixcloudUrl'     => is_safe_url($item['mixcloudUrl'] ?? null)
                ? trim((string)$item['mixcloudUrl'])
                : 'https://www.mixcloud.com/hershemusic/',
        ];
    }

    return [
        'hero' => [
            'modelSrc' => is_safe_url($heroIn['modelSrc'] ?? null)
                ? trim((string)$heroIn['modelSrc'])
                : '/images/hero-portrait-hershe.png',
            'modelAlt' => clean_text($heroIn['modelAlt'] ?? null, 'DJ Hershe Choco portrait', 180),
        ],
        'about' => [
            'portraitSrc' => is_safe_url($aboutIn['portraitSrc'] ?? null)
                ? trim((string)$aboutIn['portraitSrc'])
                : '/images/about-hershe.jpg',
            'portraitAlt' => clean_text(
                $aboutIn['portraitAlt'] ?? null,
                'Hershe Choco leaning against vinyl record shelves in leather jacket',
                200
            ),
            'boothSrc' => is_safe_url($aboutIn['boothSrc'] ?? null)
                ? trim((string)$aboutIn['boothSrc'])
                : '/images/hershe-music.jpg',
            'boothAlt' => clean_text(
                $aboutIn['boothAlt'] ?? null,
                'Hershe Choco portrait beside vinyl record crates',
                200
            ),
        ],
        'youtube' => [
            'clipVideoSrc' => is_safe_url($ytIn['clipVideoSrc'] ?? null)
                ? trim((string)$ytIn['clipVideoSrc'])
                : '/videos/live-hk-clip.mp4',
            'posterSrc' => is_safe_url($ytIn['posterSrc'] ?? null)
                ? trim((string)$ytIn['posterSrc'])
                : 'https://i.ytimg.com/vi/FMSy4EOaUGw/sddefault.jpg',
            'liveVideoUrl' => is_safe_url($ytIn['liveVideoUrl'] ?? null)
                ? trim((string)$ytIn['liveVideoUrl'])
                : 'https://www.youtube.com/@hershemix',
        ],
        'booking' => [
            'heroVideoSrc' => is_safe_url($bkIn['heroVideoSrc'] ?? null)
                ? trim((string)$bkIn['heroVideoSrc'])
                : '/videos/contact-hero-hershe.mp4?v=3',
            'heroPosterSrc' => is_safe_url($bkIn['heroPosterSrc'] ?? null)
                ? trim((string)$bkIn['heroPosterSrc'])
                : '',
            'youtubeVideoId' => clean_text($bkIn['youtubeVideoId'] ?? null, 'FMSy4EOaUGw', 40),
        ],
        'workItems'    => $workItems,
        'liveSets'     => $liveSets,
        'galleryItems' => $galleryItems,
        'mixes'        => $mixes,
        'updatedAt'    => gmdate('Y-m-d\TH:i:s.000\Z'),
    ];
}

if ($method === 'GET') {
    if (is_file($configFile)) {
        $parsed = json_decode((string)@file_get_contents($configFile), true);
        if (is_array($parsed)) {
            send_json(200, ['ok' => true, 'source' => 'local', 'config' => $parsed]);
        }
    }
    send_json(200, ['ok' => true, 'source' => 'default', 'config' => null]);
}

if (!is_origin_allowed()) {
    send_json(403, ['ok' => false, 'error' => 'Forbidden origin.']);
}

require_admin_session();

if ($method === 'PUT') {
    $contentType = strtolower((string)($_SERVER['CONTENT_TYPE'] ?? ''));
    if (!str_contains($contentType, 'application/json')) {
        send_json(415, ['ok' => false, 'error' => 'Content-Type must be application/json.']);
    }

    $rawBody = read_json_body(1048576);
    $sanitized = sanitize_site_media_config($rawBody);
    $serialized = json_encode($sanitized, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

    if (@file_put_contents($configFile, (string)$serialized, LOCK_EX) === false) {
        send_json(500, ['ok' => false, 'error' => 'Unable to persist media configuration.']);
    }

    send_json(200, ['ok' => true, 'source' => 'local', 'config' => $sanitized]);
}

if ($method === 'DELETE') {
    if (($_GET['reset'] ?? '') === '1') {
        if (is_file($configFile)) {
            @unlink($configFile);
        }
        send_json(200, ['ok' => true, 'reset' => true]);
    }

    $deleteBody = read_json_body(16384);
    $targetUrl = isset($deleteBody['url']) && is_string($deleteBody['url'])
        ? trim($deleteBody['url'])
        : '';
    if ($targetUrl === '') {
        send_json(400, ['ok' => false, 'error' => 'Invalid asset URL.']);
    }

    if (str_starts_with($targetUrl, '/uploads/')) {
        $filename = basename($targetUrl);
        if ($filename !== '' && $filename !== '.' && $filename !== '..') {
            $fullPath = $uploadsDir . '/' . $filename;
            if (is_file($fullPath)) {
                @unlink($fullPath);
            }
        }
    }

    send_json(200, ['ok' => true]);
}

header('Allow: GET, PUT, DELETE');
send_json(405, ['ok' => false, 'error' => 'Method not allowed.']);
