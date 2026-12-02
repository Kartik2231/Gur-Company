<?php
declare(strict_types=1);

$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);

if ($path !== '/api' && !str_starts_with((string) $path, '/api/')) {
    http_response_code(404);
    exit;
}

require __DIR__ . '/public/index.php';
