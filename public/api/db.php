<?php
declare(strict_types=1);

require_once __DIR__ . '/_common.php';

function is_mysql_configured(): bool {
    $cfg = load_portal_config();
    return $cfg['DB_NAME'] !== '' && $cfg['DB_USER'] !== '' && $cfg['DB_PASS'] !== '';
}

function get_db_connection(): ?PDO {
    static $pdo = null;
    static $attempted = false;

    if ($attempted) {
        return $pdo;
    }
    $attempted = true;

    if (!is_mysql_configured()) {
        return null;
    }

    $cfg = load_portal_config();
    $host = $cfg['DB_HOST'] !== '' ? $cfg['DB_HOST'] : 'localhost';
    $port = $cfg['DB_PORT'] !== '' ? $cfg['DB_PORT'] : '3306';
    $dsn = sprintf(
        'mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4',
        $host,
        $port,
        $cfg['DB_NAME']
    );

    try {
        $pdo = new PDO($dsn, $cfg['DB_USER'], $cfg['DB_PASS'], [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
            PDO::ATTR_TIMEOUT            => 5,
        ]);
        ensure_admin_table($pdo);
        return $pdo;
    } catch (Throwable) {
        $pdo = null;
        return null;
    }
}

function ensure_admin_table(PDO $pdo): void {
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS admin_users (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(100) NOT NULL UNIQUE,
            email VARCHAR(255) DEFAULT NULL,
            password_hash VARCHAR(255) NOT NULL,
            is_active TINYINT(1) NOT NULL DEFAULT 1,
            last_login_at DATETIME DEFAULT NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
}

/**
 * Verifies admin credentials against the MySQL `admin_users` table.
 * Returns ['ok' => true, 'user' => string] on match,
 * ['ok' => false, 'reason' => 'invalid'|'db_error'|'not_configured'] otherwise.
 */
function verify_admin_in_db(string $identifier, string $password): array {
    if (!is_mysql_configured()) {
        return ['ok' => false, 'reason' => 'not_configured'];
    }

    $pdo = get_db_connection();
    if ($pdo === null) {
        return ['ok' => false, 'reason' => 'db_error'];
    }

    $normalized = strtolower(trim($identifier));
    if ($normalized === '' || $password === '') {
        return ['ok' => false, 'reason' => 'invalid'];
    }

    try {
        $stmt = $pdo->prepare(
            'SELECT id, username, email, password_hash, is_active
             FROM admin_users
             WHERE LOWER(username) = :u OR LOWER(email) = :e
             LIMIT 1'
        );
        $stmt->execute([':u' => $normalized, ':e' => $normalized]);
        $row = $stmt->fetch();

        if (!$row || (int)$row['is_active'] !== 1) {
            // Keep timing roughly similar on missing user
            password_verify($password, '$2y$10$usesomesillystringfore7hnbRJHxXVLeakoG8K30oukPsA.ztMG');
            return ['ok' => false, 'reason' => 'invalid'];
        }

        $storedHash = (string)$row['password_hash'];
        if (!password_verify($password, $storedHash)) {
            return ['ok' => false, 'reason' => 'invalid'];
        }

        if (password_needs_rehash($storedHash, PASSWORD_DEFAULT)) {
            $newHash = password_hash($password, PASSWORD_DEFAULT);
            $rehashStmt = $pdo->prepare('UPDATE admin_users SET password_hash = :h WHERE id = :id');
            $rehashStmt->execute([':h' => $newHash, ':id' => (int)$row['id']]);
        }

        $touchStmt = $pdo->prepare('UPDATE admin_users SET last_login_at = NOW() WHERE id = :id');
        $touchStmt->execute([':id' => (int)$row['id']]);

        return ['ok' => true, 'user' => (string)$row['username']];
    } catch (Throwable) {
        return ['ok' => false, 'reason' => 'db_error'];
    }
}
