<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

$config = require __DIR__ . '/config.php';
$adminUser = getenv('GUR_DB_ADMIN_USER') ?: 'root';
$adminPassword = getenv('GUR_DB_ADMIN_PASSWORD') ?: '';
$dsn = sprintf(
    'mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4',
    $config['db_host'],
    $config['db_port'],
    $config['db_name']
);

try {
    $pdo = new PDO($dsn, $adminUser, $adminPassword, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
} catch (PDOException $exception) {
    fwrite(STDERR, "Could not connect to MySQL with the configured admin account. Set GUR_DB_ADMIN_USER and GUR_DB_ADMIN_PASSWORD.\n");
    error_log('Admin role migration connection failed: ' . $exception->getMessage());
    exit(1);
}

$statement = $pdo->prepare(
    "SELECT COUNT(*) FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'role'"
);
$statement->execute();
if ((int) $statement->fetchColumn() === 0) {
    $pdo->exec("ALTER TABLE users ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'customer'");
}

fwrite(STDOUT, "User roles are ready. Existing and newly registered accounts default to customer.\n");
