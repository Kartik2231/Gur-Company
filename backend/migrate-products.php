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
    error_log('Product catalog migration connection failed: ' . $exception->getMessage());
    exit(1);
}

$pdo->exec(
    "CREATE TABLE IF NOT EXISTS products (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      public_id VARCHAR(120) NOT NULL,
      name VARCHAR(180) NOT NULL,
      category VARCHAR(100) NOT NULL,
      description VARCHAR(1000) NOT NULL,
      tag VARCHAR(80) NULL,
      price DECIMAL(12,2) NOT NULL,
      image_filename VARCHAR(80) NOT NULL,
      is_available TINYINT(1) NOT NULL DEFAULT 1,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uq_products_public_id (public_id),
      KEY idx_products_available_created (is_available, created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci"
);
$pdo->exec(
    "CREATE TABLE IF NOT EXISTS product_visibility (
      product_id VARCHAR(120) NOT NULL,
      is_available TINYINT(1) NOT NULL DEFAULT 1,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (product_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci"
);

$appUser = (string) $config['db_user'];
if (!preg_match('/^[A-Za-z0-9_]+$/', $appUser)) {
    fwrite(STDERR, "The configured local API database username cannot be granted product-table access automatically.\n");
    exit(1);
}
$database = str_replace('`', '``', (string) $config['db_name']);
foreach (['products', 'product_visibility'] as $table) {
    $pdo->exec(
        "GRANT SELECT, INSERT, UPDATE ON `{$database}`.`{$table}` TO '{$appUser}'@'127.0.0.1'"
    );
}

fwrite(STDOUT, "Product catalog tables are ready and the local API user can access them.\n");
