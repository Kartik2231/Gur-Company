<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

$configPath = __DIR__ . '/config.local.php';
if (is_file($configPath)) {
    fwrite(STDERR, "Local API configuration already exists; refusing to replace it.\n");
    exit(1);
}

$host = getenv('GUR_DB_HOST') ?: '127.0.0.1';
$port = (int) (getenv('GUR_DB_PORT') ?: 3306);
$database = getenv('GUR_DB_NAME') ?: 'gur-company';
$adminUser = getenv('GUR_DB_ADMIN_USER') ?: 'root';
$adminPassword = getenv('GUR_DB_ADMIN_PASSWORD') ?: '';
$dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4', $host, $port, $database);

try {
    $pdo = new PDO($dsn, $adminUser, $adminPassword, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
} catch (PDOException $exception) {
    fwrite(STDERR, "Could not connect to the local database. Check GUR_DB_* admin settings.\n");
    error_log('Local database setup connection failed: ' . $exception->getMessage());
    exit(1);
}

$schema = file_get_contents(__DIR__ . '/schema.sql');
if ($schema === false) {
    fwrite(STDERR, "Could not read backend/schema.sql.\n");
    exit(1);
}

foreach (array_filter(array_map('trim', explode(';', $schema))) as $statement) {
    $pdo->exec($statement);
}

$appUser = 'gcf_api_' . bin2hex(random_bytes(5));
$appPassword = bin2hex(random_bytes(32));
$pdo->exec(
    "CREATE USER '{$appUser}'@'127.0.0.1' IDENTIFIED BY " . $pdo->quote($appPassword)
);

foreach (['users', 'orders', 'order_items', 'products', 'product_visibility'] as $table) {
    $pdo->exec(
        "GRANT SELECT, INSERT, UPDATE ON `{$database}`.`{$table}` TO '{$appUser}'@'127.0.0.1'"
    );
}

$localConfig = [
    'db_host' => $host,
    'db_port' => $port,
    'db_name' => $database,
    'db_user' => $appUser,
    'db_password' => $appPassword,
    'demo_upi_id' => getenv('GUR_DEMO_UPI_ID') ?: 'thegurcompany@upi',
];
$contents = "<?php\ndeclare(strict_types=1);\n\nreturn " . var_export($localConfig, true) . ";\n";

if (file_put_contents($configPath, $contents, LOCK_EX) === false) {
    $pdo->exec("DROP USER '{$appUser}'@'127.0.0.1'");
    fwrite(STDERR, "Could not write backend/config.local.php; no API user was kept.\n");
    exit(1);
}

fwrite(STDOUT, "Database tables created and a restricted local API user was configured.\n");
