<?php
declare(strict_types=1);

$localConfigPath = __DIR__ . '/config.local.php';
$localConfig = is_file($localConfigPath) ? require $localConfigPath : [];

if (!is_array($localConfig)) {
    throw new RuntimeException('The local API configuration must return an array.');
}

return array_replace([
    'db_host' => getenv('GUR_DB_HOST') ?: '127.0.0.1',
    'db_port' => (int) (getenv('GUR_DB_PORT') ?: 3306),
    'db_name' => getenv('GUR_DB_NAME') ?: 'gur-company',
    'db_user' => getenv('GUR_DB_USER') ?: '',
    'db_password' => getenv('GUR_DB_PASSWORD') ?: '',
    'demo_upi_id' => getenv('GUR_DEMO_UPI_ID') ?: 'thegurcompany@upi',
], $localConfig);
