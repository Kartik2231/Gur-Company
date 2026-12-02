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
    error_log('Order cancellation migration connection failed: ' . $exception->getMessage());
    exit(1);
}

$columns = [
    'issue_type' => 'VARCHAR(32) NULL',
    'cancellation_reason' => 'VARCHAR(80) NULL',
    'custom_cancellation_reason' => 'VARCHAR(500) NULL',
    'evidence_path' => 'VARCHAR(255) NULL',
    'evidence_status' => 'VARCHAR(24) NULL',
    'resolution' => 'VARCHAR(20) NULL',
    'refund_status' => 'VARCHAR(20) NULL',
    'refund_due_at' => 'DATETIME NULL',
    'request_submitted_at' => 'DATETIME NULL',
    'cancelled_at' => 'DATETIME NULL',
];

$existing = $pdo->query(
    "SELECT COLUMN_NAME FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'orders'"
)->fetchAll(PDO::FETCH_COLUMN);

foreach ($columns as $name => $definition) {
    if (!in_array($name, $existing, true)) {
        $pdo->exec("ALTER TABLE orders ADD COLUMN `{$name}` {$definition}");
    }
}

fwrite(STDOUT, "Order cancellation and refund-simulation columns are ready.\n");
