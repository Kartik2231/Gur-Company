<?php
declare(strict_types=1);

error_reporting(E_ALL);
ini_set('display_errors', '0');

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function respond(array $payload, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function requestBody(): array
{
    try {
        $body = json_decode(file_get_contents('php://input') ?: '{}', true, 512, JSON_THROW_ON_ERROR);
    } catch (JsonException) {
        respond(['error' => 'Request body must be valid JSON.'], 400);
    }

    if (!is_array($body)) {
        respond(['error' => 'Request body must be a JSON object.'], 400);
    }

    return $body;
}

function requiredText(mixed $value, string $label, int $maxLength): string
{
    if (!is_string($value)) {
        respond(['error' => "{$label} is required."], 422);
    }

    $value = trim($value);
    if ($value === '' || mb_strlen($value) > $maxLength) {
        respond(['error' => "{$label} is required and must be no longer than {$maxLength} characters."], 422);
    }

    return $value;
}

function formatUtcDateTime(?string $value): ?string
{
    if ($value === null) {
        return null;
    }

    return (new DateTimeImmutable($value, new DateTimeZone('UTC')))->format('Y-m-d\TH:i:s\Z');
}

function validateEvidenceUpload(): ?array
{
    $upload = $_FILES['evidence'] ?? null;
    if (!is_array($upload) || ($upload['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) {
        return null;
    }

    if (($upload['error'] ?? UPLOAD_ERR_OK) !== UPLOAD_ERR_OK || !is_uploaded_file($upload['tmp_name'] ?? '')) {
        respond(['error' => 'The evidence image could not be uploaded. Please choose it again.'], 422);
    }
    if (($upload['size'] ?? 0) > 5 * 1024 * 1024) {
        respond(['error' => 'Evidence images must be 5 MB or smaller.'], 422);
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($upload['tmp_name']);
    $image = @getimagesize($upload['tmp_name']);
    $extensions = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
    ];
    if (!is_string($mime) || !isset($extensions[$mime]) || $image === false || $image['mime'] !== $mime) {
        respond(['error' => 'Choose a valid JPEG, PNG, or WebP image.'], 422);
    }

    return [
        'temporaryPath' => $upload['tmp_name'],
        'extension' => $extensions[$mime],
    ];
}

function validateProductImage(): array
{
    $upload = $_FILES['image'] ?? null;
    if (!is_array($upload) || ($upload['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) {
        respond(['error' => 'Choose a product image to upload.'], 422);
    }

    if (($upload['error'] ?? UPLOAD_ERR_OK) !== UPLOAD_ERR_OK || !is_uploaded_file($upload['tmp_name'] ?? '')) {
        respond(['error' => 'The product image could not be uploaded. Please choose it again.'], 422);
    }
    if (($upload['size'] ?? 0) > 5 * 1024 * 1024) {
        respond(['error' => 'Product images must be 5 MB or smaller.'], 422);
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($upload['tmp_name']);
    $image = @getimagesize($upload['tmp_name']);
    $extensions = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
    ];
    if (!is_string($mime) || !isset($extensions[$mime]) || $image === false || $image['mime'] !== $mime) {
        respond(['error' => 'Choose a valid JPEG, PNG, or WebP product image.'], 422);
    }

    return [
        'temporaryPath' => $upload['tmp_name'],
        'extension' => $extensions[$mime],
    ];
}

function productFromRow(array $row): array
{
    $imageUrl = '/api/products/images/' . $row['image_filename'];

    return [
        'id' => $row['public_id'],
        'name' => $row['name'],
        'category' => $row['category'],
        'description' => $row['description'],
        'tag' => $row['tag'] ?? '',
        'price' => (float) $row['price'],
        'image' => $imageUrl,
        'images' => [$imageUrl],
        'isAvailable' => (bool) $row['is_available'],
    ];
}

function currentUser(PDO $pdo): array
{
    $userId = $_SESSION['user_id'] ?? null;
    if (!is_int($userId) && !ctype_digit((string) $userId)) {
        respond(['error' => 'Please sign in to continue.'], 401);
    }

    $statement = $pdo->prepare(
        "SELECT id, name, email, role, DATE_FORMAT(last_login_at, '%Y-%m-%dT%H:%i:%sZ') AS last_login_at
         FROM users WHERE id = :id"
    );
    $statement->execute(['id' => (int) $userId]);
    $user = $statement->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        session_unset();
        session_destroy();
        respond(['error' => 'Your session has expired. Please sign in again.'], 401);
    }

    return [
        'id' => (int) $user['id'],
        'name' => $user['name'],
        'email' => $user['email'],
        'role' => $user['role'],
        'lastLoginAt' => $user['last_login_at'],
    ];
}

function requireAdmin(PDO $pdo): array
{
    $user = currentUser($pdo);
    if ($user['role'] !== 'admin') {
        respond(['error' => 'Administrator access is required.'], 403);
    }

    return $user;
}

function orderByPublicId(PDO $pdo, int $userId, string $publicId): ?array
{
    $completeRefund = $pdo->prepare(
        "UPDATE orders SET refund_status = 'complete'
         WHERE user_id = :user_id AND public_id = :public_id
           AND resolution = 'refund' AND refund_status = 'pending'
           AND refund_due_at <= UTC_TIMESTAMP()"
    );
    $completeRefund->execute(['user_id' => $userId, 'public_id' => $publicId]);

    $statement = $pdo->prepare(
        "SELECT o.id, o.public_id, o.payment_method, o.upi_id, o.payment_status, o.status,
                o.total, o.customer_name, o.customer_phone, o.delivery_address, o.placed_at, o.delivery_date,
                o.issue_type, o.cancellation_reason, o.custom_cancellation_reason, o.evidence_path,
                o.evidence_status, o.resolution, o.refund_status, o.refund_due_at,
                o.request_submitted_at, o.cancelled_at, o.delivered_at,
                i.id AS item_row_id, i.product_id, i.product_name, i.image_url, i.unit_price, i.quantity
         FROM orders o
         LEFT JOIN order_items i ON i.order_id = o.id
         WHERE o.user_id = :user_id AND o.public_id = :public_id
         ORDER BY i.id"
    );
    $statement->execute(['user_id' => $userId, 'public_id' => $publicId]);
    $rows = $statement->fetchAll(PDO::FETCH_ASSOC);

    if (!$rows) {
        return null;
    }

    $first = $rows[0];
    $order = [
        'id' => $first['public_id'],
        'status' => $first['status'],
        'paymentMethod' => $first['payment_method'],
        'upiId' => $first['upi_id'] ?? '',
        'paymentStatus' => $first['payment_status'],
        'total' => (float) $first['total'],
        'placedAt' => formatUtcDateTime($first['placed_at']),
        'deliveryDate' => $first['delivery_date'],
        'issueType' => $first['issue_type'],
        'cancellationReason' => $first['cancellation_reason'],
        'customCancellationReason' => $first['custom_cancellation_reason'],
        'hasEvidence' => $first['evidence_path'] !== null,
        'evidenceStatus' => $first['evidence_status'],
        'resolution' => $first['resolution'],
        'refundStatus' => $first['refund_status'],
        'refundDueAt' => formatUtcDateTime($first['refund_due_at']),
        'requestSubmittedAt' => formatUtcDateTime($first['request_submitted_at']),
        'cancelledAt' => formatUtcDateTime($first['cancelled_at']),
        'deliveredAt' => formatUtcDateTime($first['delivered_at']),
        'customer' => [
            'name' => $first['customer_name'],
            'phone' => $first['customer_phone'],
            'address' => $first['delivery_address'],
        ],
        'items' => [],
    ];

    foreach ($rows as $row) {
        if ($row['item_row_id'] === null) {
            continue;
        }

        $order['items'][] = [
            'id' => $row['product_id'],
            'name' => $row['product_name'],
            'image' => $row['image_url'],
            'price' => (float) $row['unit_price'],
            'qty' => (int) $row['quantity'],
        ];
    }

    return $order;
}

$config = require __DIR__ . '/../config.php';
$dsn = sprintf(
    'mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4',
    $config['db_host'],
    $config['db_port'],
    $config['db_name']
);

try {
    $pdo = new PDO($dsn, $config['db_user'], $config['db_password'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
} catch (PDOException $exception) {
    error_log('Gur Company API database connection failed: ' . $exception->getMessage());
    respond(['error' => 'The account service is temporarily unavailable. Please try again later.'], 503);
}

$secureCookie = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
session_name('gcf_session');
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'secure' => $secureCookie,
    'httponly' => true,
    'samesite' => 'Lax',
]);
ini_set('session.use_strict_mode', '1');
session_start();

$path = (string) (parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/');
$path = preg_replace('#^/api#', '', $path) ?: '/';
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

if (preg_match('#^/products/images/([a-f0-9]{32}\.(?:jpg|png|webp))$#i', $path, $matches) === 1 && $method === 'GET') {
    $imagePath = dirname(__DIR__) . '/storage/product-images/' . $matches[1];
    if (!is_file($imagePath)) {
        respond(['error' => 'Product image not found.'], 404);
    }

    $mimeTypes = ['jpg' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp'];
    $extension = strtolower(pathinfo($imagePath, PATHINFO_EXTENSION));
    header_remove('Content-Type');
    header('Content-Type: ' . $mimeTypes[$extension]);
    header('Cache-Control: public, max-age=31536000, immutable');
    header('Content-Length: ' . (string) filesize($imagePath));
    readfile($imagePath);
    exit;
}

if ($path === '/health' && $method === 'GET') {
    respond(['status' => 'ok']);
}

if ($path === '/products' && $method === 'GET') {
    $products = $pdo->query(
        'SELECT public_id, name, category, description, tag, price, image_filename, is_available
         FROM products WHERE is_available = 1 ORDER BY created_at DESC'
    )->fetchAll(PDO::FETCH_ASSOC);
    $hiddenProductIds = $pdo->query(
        'SELECT product_id FROM product_visibility WHERE is_available = 0'
    )->fetchAll(PDO::FETCH_COLUMN);

    respond([
        'products' => array_map('productFromRow', $products),
        'hiddenProductIds' => array_values(array_map('strval', $hiddenProductIds)),
    ]);
}

if ($path === '/auth/register' && $method === 'POST') {
    $body = requestBody();
    $name = requiredText($body['name'] ?? null, 'Name', 120);
    $email = strtolower(requiredText($body['email'] ?? null, 'Email', 254));
    $password = $body['password'] ?? null;

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        respond(['error' => 'Enter a valid email address.'], 422);
    }
    if (!is_string($password) || strlen($password) < 8 || strlen($password) > 200) {
        respond(['error' => 'Password must be between 8 and 200 characters.'], 422);
    }

    try {
        $statement = $pdo->prepare(
            "INSERT INTO users (name, email, password_hash, role, last_login_at)
             VALUES (:name, :email, :password_hash, 'customer', UTC_TIMESTAMP())"
        );
        $statement->execute([
            'name' => $name,
            'email' => $email,
            'password_hash' => password_hash($password, PASSWORD_DEFAULT),
        ]);
    } catch (PDOException $exception) {
        if ($exception->getCode() === '23000') {
            respond(['error' => 'An account with this email already exists.'], 409);
        }
        error_log('Gur Company API registration failed: ' . $exception->getMessage());
        respond(['error' => 'Account registration could not be completed. Please try again.'], 500);
    }

    session_regenerate_id(true);
    $_SESSION['user_id'] = (int) $pdo->lastInsertId();
    respond(['user' => currentUser($pdo)], 201);
}

if ($path === '/auth/login' && $method === 'POST') {
    $body = requestBody();
    $email = strtolower(requiredText($body['email'] ?? null, 'Email', 254));
    $password = $body['password'] ?? null;

    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || !is_string($password)) {
        respond(['error' => 'Invalid email or password.'], 401);
    }

    $statement = $pdo->prepare('SELECT id, password_hash FROM users WHERE email = :email');
    $statement->execute(['email' => $email]);
    $account = $statement->fetch(PDO::FETCH_ASSOC);
    if (!$account || !password_verify($password, $account['password_hash'])) {
        respond(['error' => 'Invalid email or password.'], 401);
    }

    $update = $pdo->prepare('UPDATE users SET last_login_at = UTC_TIMESTAMP() WHERE id = :id');
    $update->execute(['id' => (int) $account['id']]);
    session_regenerate_id(true);
    $_SESSION['user_id'] = (int) $account['id'];
    respond(['user' => currentUser($pdo)]);
}

if ($path === '/auth/me' && $method === 'GET') {
    respond(['user' => currentUser($pdo)]);
}

if ($path === '/auth/logout' && $method === 'POST') {
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $cookie = session_get_cookie_params();
        setcookie(session_name(), '', [
            'expires' => time() - 42000,
            'path' => $cookie['path'],
            'domain' => $cookie['domain'],
            'secure' => $cookie['secure'],
            'httponly' => $cookie['httponly'],
            'samesite' => $cookie['samesite'] ?? 'Lax',
        ]);
    }
    session_destroy();
    respond(['ok' => true]);
}

if ($path === '/orders' && $method === 'GET') {
    $user = currentUser($pdo);
    $statement = $pdo->prepare('SELECT public_id FROM orders WHERE user_id = :user_id ORDER BY placed_at DESC');
    $statement->execute(['user_id' => $user['id']]);
    $orders = [];
    foreach ($statement->fetchAll(PDO::FETCH_COLUMN) as $publicId) {
        $order = orderByPublicId($pdo, $user['id'], (string) $publicId);
        if ($order !== null) {
            $orders[] = $order;
        }
    }
    respond(['orders' => $orders]);
}

if ($path === '/admin/products' && $method === 'GET') {
    requireAdmin($pdo);
    $products = $pdo->query(
        'SELECT public_id, name, category, description, tag, price, image_filename, is_available
         FROM products ORDER BY created_at DESC'
    )->fetchAll(PDO::FETCH_ASSOC);
    $hiddenProductIds = $pdo->query(
        'SELECT product_id FROM product_visibility WHERE is_available = 0'
    )->fetchAll(PDO::FETCH_COLUMN);

    respond([
        'products' => array_map('productFromRow', $products),
        'hiddenProductIds' => array_values(array_map('strval', $hiddenProductIds)),
    ]);
}

if ($path === '/admin/products' && $method === 'POST') {
    requireAdmin($pdo);
    $name = requiredText($_POST['name'] ?? null, 'Product name', 180);
    $category = requiredText($_POST['category'] ?? null, 'Category', 100);
    $description = requiredText($_POST['description'] ?? null, 'Description', 1000);
    $tag = trim(is_string($_POST['tag'] ?? null) ? $_POST['tag'] : '');
    if ($tag !== '' && mb_strlen($tag) > 80) {
        respond(['error' => 'Product label must be no longer than 80 characters.'], 422);
    }

    $price = filter_var($_POST['price'] ?? null, FILTER_VALIDATE_FLOAT);
    if ($price === false || !is_finite((float) $price) || $price <= 0 || $price > 10000000) {
        respond(['error' => 'Enter a valid product price greater than zero.'], 422);
    }

    $image = validateProductImage();
    $storageDirectory = dirname(__DIR__) . '/storage/product-images';
    if (!is_dir($storageDirectory) && !mkdir($storageDirectory, 0750, true) && !is_dir($storageDirectory)) {
        error_log('Gur Company API could not create product image storage.');
        respond(['error' => 'Product image storage is unavailable. Please try again later.'], 500);
    }

    $imageFilename = bin2hex(random_bytes(16)) . '.' . $image['extension'];
    if (!move_uploaded_file($image['temporaryPath'], $storageDirectory . '/' . $imageFilename)) {
        error_log('Gur Company API could not save a product image.');
        respond(['error' => 'The product image could not be saved. Please try again.'], 500);
    }

    $slug = strtolower((string) preg_replace('/[^a-z0-9]+/', '-', $name));
    $slug = trim($slug, '-');
    $publicId = substr($slug !== '' ? $slug : 'product', 0, 100) . '-' . bin2hex(random_bytes(4));
    try {
        $statement = $pdo->prepare(
            'INSERT INTO products
             (public_id, name, category, description, tag, price, image_filename, is_available)
             VALUES (:public_id, :name, :category, :description, :tag, :price, :image_filename, 1)'
        );
        $statement->execute([
            'public_id' => $publicId,
            'name' => $name,
            'category' => $category,
            'description' => $description,
            'tag' => $tag !== '' ? $tag : null,
            'price' => number_format((float) $price, 2, '.', ''),
            'image_filename' => $imageFilename,
        ]);
    } catch (Throwable $exception) {
        $savedImage = $storageDirectory . '/' . $imageFilename;
        if (is_file($savedImage)) {
            unlink($savedImage);
        }
        error_log('Gur Company API product save failed: ' . $exception->getMessage());
        respond(['error' => 'The product could not be added. Please try again.'], 500);
    }

    $productStatement = $pdo->prepare(
        'SELECT public_id, name, category, description, tag, price, image_filename, is_available
         FROM products WHERE public_id = :public_id'
    );
    $productStatement->execute(['public_id' => $publicId]);
    respond(['product' => productFromRow($productStatement->fetch(PDO::FETCH_ASSOC))], 201);
}

if (preg_match('#^/admin/products/([A-Za-z0-9-]+)/availability$#', $path, $matches) === 1 && $method === 'POST') {
    requireAdmin($pdo);
    $body = requestBody();
    $isAvailable = $body['isAvailable'] ?? null;
    if (!is_bool($isAvailable)) {
        respond(['error' => 'Choose whether the product is available.'], 422);
    }

    $publicId = $matches[1];
    $productStatement = $pdo->prepare('SELECT id FROM products WHERE public_id = :public_id');
    $productStatement->execute(['public_id' => $publicId]);
    if ($productStatement->fetchColumn() !== false) {
        $update = $pdo->prepare('UPDATE products SET is_available = :is_available WHERE public_id = :public_id');
        $update->execute(['is_available' => $isAvailable ? 1 : 0, 'public_id' => $publicId]);
    } else {
        $visibility = $pdo->prepare(
            'INSERT INTO product_visibility (product_id, is_available)
             VALUES (:product_id, :is_available)
             ON DUPLICATE KEY UPDATE is_available = VALUES(is_available)'
        );
        $visibility->execute(['product_id' => $publicId, 'is_available' => $isAvailable ? 1 : 0]);
    }

    respond(['ok' => true]);
}

if ($path === '/admin/orders' && $method === 'GET') {
    requireAdmin($pdo);
    $statement = $pdo->query('SELECT user_id, public_id FROM orders ORDER BY placed_at DESC');
    $orders = [];
    foreach ($statement->fetchAll(PDO::FETCH_ASSOC) as $row) {
        $order = orderByPublicId($pdo, (int) $row['user_id'], (string) $row['public_id']);
        if ($order !== null) {
            $orders[] = $order;
        }
    }
    respond(['orders' => $orders]);
}

if (preg_match('#^/admin/orders/([A-Za-z0-9-]+)/delivery$#', $path, $matches) === 1 && $method === 'POST') {
    requireAdmin($pdo);
    $publicId = $matches[1];
    $statement = $pdo->prepare(
        'SELECT status, delivered_at FROM orders WHERE public_id = :public_id LIMIT 1'
    );
    $statement->execute(['public_id' => $publicId]);
    $order = $statement->fetch(PDO::FETCH_ASSOC);
    if (!$order) {
        respond(['error' => 'Order not found.'], 404);
    }

    if ($order['status'] === 'Delivered' && $order['delivered_at'] !== null) {
        respond(['ok' => true, 'deliveredAt' => formatUtcDateTime($order['delivered_at'])]);
    }
    if ($order['status'] !== 'Confirmed') {
        respond(['error' => 'Only confirmed orders can be marked as delivered.'], 409);
    }

    $update = $pdo->prepare(
        "UPDATE orders SET status = 'Delivered', delivered_at = UTC_TIMESTAMP()
         WHERE public_id = :public_id AND status = 'Confirmed' AND resolution IS NULL"
    );
    $update->execute(['public_id' => $publicId]);
    if ($update->rowCount() !== 1) {
        respond(['error' => 'The order status changed. Refresh the dashboard and try again.'], 409);
    }

    $statement->execute(['public_id' => $publicId]);
    $order = $statement->fetch(PDO::FETCH_ASSOC);
    respond(['ok' => true, 'deliveredAt' => formatUtcDateTime($order['delivered_at'])]);
}

if ($path === '/admin/password' && $method === 'POST') {
    $user = requireAdmin($pdo);
    $body = requestBody();
    $currentPassword = $body['currentPassword'] ?? null;
    $newPassword = $body['newPassword'] ?? null;
    if (!is_string($currentPassword) || !is_string($newPassword)
        || strlen($currentPassword) > 200 || strlen($newPassword) < 8 || strlen($newPassword) > 200) {
        respond(['error' => 'Enter your current password and a new password of 8 to 200 characters.'], 422);
    }

    $statement = $pdo->prepare('SELECT password_hash FROM users WHERE id = :id');
    $statement->execute(['id' => $user['id']]);
    $passwordHash = $statement->fetchColumn();
    if (!is_string($passwordHash) || !password_verify($currentPassword, $passwordHash)) {
        respond(['error' => 'Your current password is incorrect.'], 422);
    }
    if (password_verify($newPassword, $passwordHash)) {
        respond(['error' => 'Choose a new password that is different from your current password.'], 422);
    }

    $update = $pdo->prepare('UPDATE users SET password_hash = :password_hash WHERE id = :id');
    $update->execute([
        'password_hash' => password_hash($newPassword, PASSWORD_DEFAULT),
        'id' => $user['id'],
    ]);
    session_regenerate_id(true);
    respond(['ok' => true]);
}

if ($path === '/orders' && $method === 'POST') {
    $user = currentUser($pdo);
    $body = requestBody();
    $customer = $body['customer'] ?? null;
    $items = $body['items'] ?? null;
    if (!is_array($customer) || !is_array($items) || count($items) < 1 || count($items) > 50) {
        respond(['error' => 'Order details are incomplete. Add at least one item and provide delivery information.'], 422);
    }

    $customerName = requiredText($customer['name'] ?? null, 'Customer name', 120);
    $phone = requiredText($customer['phone'] ?? null, 'Phone number', 24);
    $phoneDigits = preg_replace('/\D+/', '', $phone);
    if (strlen($phoneDigits) < 10 || strlen($phoneDigits) > 15) {
        respond(['error' => 'Enter a valid phone number.'], 422);
    }
    $address = requiredText($customer['address'] ?? null, 'Delivery address', 1000);
    $paymentMethod = $body['paymentMethod'] ?? null;
    if (!in_array($paymentMethod, ['cod', 'upi'], true)) {
        respond(['error' => 'Choose a valid payment method.'], 422);
    }

    $upiId = '';
    $paymentStatus = 'Due on delivery';
    if ($paymentMethod === 'upi') {
        $upiId = strtolower(requiredText($body['upiId'] ?? null, 'UPI ID', 255));
        if (!hash_equals(strtolower($config['demo_upi_id']), $upiId)) {
            respond(['error' => 'We could not verify this UPI ID. Please check it and try again.'], 422);
        }
        $paymentStatus = 'Successful (demo)';
    }

    $normalizedItems = [];
    $total = 0.0;
    foreach ($items as $item) {
        if (!is_array($item)) {
            respond(['error' => 'One of the order items is invalid.'], 422);
        }
        $productId = requiredText($item['id'] ?? null, 'Product ID', 120);
        $productName = requiredText($item['name'] ?? null, 'Product name', 180);
        $quantity = filter_var($item['qty'] ?? null, FILTER_VALIDATE_INT);
        $price = filter_var($item['price'] ?? null, FILTER_VALIDATE_FLOAT);
        $image = $item['image'] ?? '';
        if ($quantity === false || $quantity < 1 || $quantity > 100 || $price === false || $price < 0 || !is_finite((float) $price)) {
            respond(['error' => 'One of the order items has an invalid quantity or price.'], 422);
        }
        if (!is_string($image) || strlen($image) > 2048) {
            respond(['error' => 'One of the order item images is invalid.'], 422);
        }

        $unitPrice = round((float) $price, 2);
        $total += $unitPrice * $quantity;
        $normalizedItems[] = [
            'id' => $productId,
            'name' => $productName,
            'image' => $image !== '' ? $image : null,
            'price' => $unitPrice,
            'qty' => $quantity,
        ];
    }

    if ($total <= 0 || $total > 10000000) {
        respond(['error' => 'The order total is invalid.'], 422);
    }

    $publicId = 'GUR-' . strtoupper(bin2hex(random_bytes(6)));
    $placedAt = new DateTimeImmutable('now', new DateTimeZone('UTC'));
    $deliveryDate = (new DateTimeImmutable('now', new DateTimeZone('Asia/Kolkata')))
        ->modify('+4 days')
        ->format('Y-m-d');

    try {
        $pdo->beginTransaction();
        $orderStatement = $pdo->prepare(
            'INSERT INTO orders
             (public_id, user_id, payment_method, upi_id, payment_status, status, total,
              customer_name, customer_phone, delivery_address, placed_at, delivery_date)
             VALUES
             (:public_id, :user_id, :payment_method, :upi_id, :payment_status, :status, :total,
              :customer_name, :customer_phone, :delivery_address, :placed_at, :delivery_date)'
        );
        $orderStatement->execute([
            'public_id' => $publicId,
            'user_id' => $user['id'],
            'payment_method' => $paymentMethod,
            'upi_id' => $upiId !== '' ? $upiId : null,
            'payment_status' => $paymentStatus,
            'status' => 'Confirmed',
            'total' => number_format($total, 2, '.', ''),
            'customer_name' => $customerName,
            'customer_phone' => $phone,
            'delivery_address' => $address,
            'placed_at' => $placedAt->format('Y-m-d H:i:s'),
            'delivery_date' => $deliveryDate,
        ]);

        $orderId = (int) $pdo->lastInsertId();
        $itemStatement = $pdo->prepare(
            'INSERT INTO order_items (order_id, product_id, product_name, image_url, unit_price, quantity)
             VALUES (:order_id, :product_id, :product_name, :image_url, :unit_price, :quantity)'
        );
        foreach ($normalizedItems as $item) {
            $itemStatement->execute([
                'order_id' => $orderId,
                'product_id' => $item['id'],
                'product_name' => $item['name'],
                'image_url' => $item['image'],
                'unit_price' => number_format($item['price'], 2, '.', ''),
                'quantity' => $item['qty'],
            ]);
        }
        $pdo->commit();
    } catch (PDOException $exception) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        error_log('Gur Company API order save failed: ' . $exception->getMessage());
        respond(['error' => 'Your order could not be saved. Please try again.'], 500);
    }

    respond(['order' => orderByPublicId($pdo, $user['id'], $publicId)], 201);
}

if (preg_match('#^/orders/([A-Za-z0-9-]+)/cancellation$#', $path, $matches) === 1 && $method === 'POST') {
    $user = currentUser($pdo);
    $publicId = $matches[1];
    $issueType = $_POST['issueType'] ?? null;
    $reason = $_POST['reason'] ?? null;
    $customReason = $_POST['customReason'] ?? '';
    $resolution = $_POST['resolution'] ?? null;
    $validIssues = ['defective', 'wrong_item', 'missing_item', 'other'];
    $validReasons = [
        'ordered_by_mistake',
        'delivery_taking_too_long',
        'found_better_price',
        'no_longer_needed',
        'payment_issue',
        'other',
    ];
    $validResolutions = ['refund', 'replacement', 'exchange'];

    if (!is_string($issueType) || !in_array($issueType, $validIssues, true)
        || !is_string($reason) || !in_array($reason, $validReasons, true)
        || !is_string($resolution) || !in_array($resolution, $validResolutions, true)) {
        respond(['error' => 'Choose a valid issue, cancellation reason, and resolution.'], 422);
    }

    if ($reason === 'other') {
        $customReason = requiredText($customReason, 'Your cancellation reason', 500);
    } else {
        $customReason = null;
    }

    $evidence = validateEvidenceUpload();
    if ($issueType !== 'other' && $evidence === null) {
        respond(['error' => 'Upload an evidence image for this product issue.'], 422);
    }

    $evidencePath = null;
    $pdo->beginTransaction();
    try {
        $orderStatement = $pdo->prepare(
            'SELECT id, status, resolution FROM orders
             WHERE user_id = :user_id AND public_id = :public_id
             FOR UPDATE'
        );
        $orderStatement->execute(['user_id' => $user['id'], 'public_id' => $publicId]);
        $existingOrder = $orderStatement->fetch(PDO::FETCH_ASSOC);
        if (!$existingOrder) {
            $pdo->rollBack();
            respond(['error' => 'We could not find this order.'], 404);
        }
        if ($existingOrder['resolution'] !== null
            || in_array($existingOrder['status'], ['Cancelled', 'Replacement requested', 'Exchange requested'], true)) {
            $pdo->rollBack();
            respond(['error' => 'A cancellation or resolution request already exists for this order.'], 409);
        }

        $currentStatus = strtolower((string) $existingOrder['status']);
        $activeIssueStatuses = ['confirmed', 'processing', 'shipped', 'delivered'];
        $regularCancelStatuses = ['confirmed', 'processing'];
        $eligibleStatuses = $issueType === 'other' ? $regularCancelStatuses : $activeIssueStatuses;
        if (!in_array($currentStatus, $eligibleStatuses, true)) {
            $pdo->rollBack();
            respond(['error' => 'This order can no longer be cancelled with the selected reason.'], 409);
        }

        if ($evidence !== null) {
            $storageRoot = dirname(__DIR__) . '/storage/order-evidence';
            $userDirectory = $storageRoot . '/user-' . $user['id'];
            if (!is_dir($userDirectory) && !mkdir($userDirectory, 0700, true) && !is_dir($userDirectory)) {
                throw new RuntimeException('Could not create private evidence storage.');
            }
            $filename = bin2hex(random_bytes(16)) . '.' . $evidence['extension'];
            $evidencePath = 'user-' . $user['id'] . '/' . $filename;
            if (!move_uploaded_file($evidence['temporaryPath'], $storageRoot . '/' . $evidencePath)) {
                throw new RuntimeException('Could not save uploaded evidence.');
            }
        }

        $newStatus = match ($resolution) {
            'refund' => 'Cancelled',
            'replacement' => 'Replacement requested',
            'exchange' => 'Exchange requested',
        };
        $refundStatus = $resolution === 'refund' ? 'pending' : null;
        $refundDueAt = $resolution === 'refund'
            ? (new DateTimeImmutable('now', new DateTimeZone('UTC')))->modify('+24 hours')->format('Y-m-d H:i:s')
            : null;
        $cancelledAt = $resolution === 'refund' ? gmdate('Y-m-d H:i:s') : null;
        $update = $pdo->prepare(
            'UPDATE orders SET status = :status, issue_type = :issue_type,
             cancellation_reason = :reason, custom_cancellation_reason = :custom_reason,
             evidence_path = :evidence_path, evidence_status = :evidence_status,
             resolution = :resolution, refund_status = :refund_status, refund_due_at = :refund_due_at,
             request_submitted_at = UTC_TIMESTAMP(), cancelled_at = :cancelled_at
             WHERE id = :id'
        );
        $update->execute([
            'status' => $newStatus,
            'issue_type' => $issueType,
            'reason' => $reason,
            'custom_reason' => $customReason,
            'evidence_path' => $evidencePath,
            'evidence_status' => $evidencePath !== null ? 'pending_review' : null,
            'resolution' => $resolution,
            'refund_status' => $refundStatus,
            'refund_due_at' => $refundDueAt,
            'cancelled_at' => $cancelledAt,
            'id' => (int) $existingOrder['id'],
        ]);
        $pdo->commit();
    } catch (Throwable $exception) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        if ($evidencePath !== null) {
            $savedEvidence = dirname(__DIR__) . '/storage/order-evidence/' . $evidencePath;
            if (is_file($savedEvidence)) {
                unlink($savedEvidence);
            }
        }
        error_log('Gur Company API cancellation request failed: ' . $exception->getMessage());
        respond(['error' => 'Your request could not be saved. Please try again.'], 500);
    }

    respond(['order' => orderByPublicId($pdo, $user['id'], $publicId)]);
}

if (preg_match('#^/orders/([A-Za-z0-9-]+)$#', $path, $matches) === 1 && $method === 'GET') {
    $user = currentUser($pdo);
    $order = orderByPublicId($pdo, $user['id'], $matches[1]);
    if ($order === null) {
        respond(['error' => 'We could not find this order.'], 404);
    }
    respond(['order' => $order]);
}

respond(['error' => 'The requested API endpoint was not found.'], 404);
