<?php
declare(strict_types=1);

// RallyRank PHP API - owns the Book and Shop modules.
// The Node API proxies /api/book/* and /api/shop/* here, so the browser only talks to Node.

require __DIR__ . '/../src/Config.php';
require __DIR__ . '/../src/Db.php';
require __DIR__ . '/../src/Jwt.php';
require __DIR__ . '/../src/Http.php';

use RallyRank\Db;
use RallyRank\Http;

$method = $_SERVER['REQUEST_METHOD'];
$path = rtrim(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/', '/') ?: '/';

set_exception_handler(function (Throwable $e) {
    error_log($e->getMessage());
    Http::json(500, ['error' => 'Internal server error']);
});

// ---- health (public) --------------------------------------------------------
if ($method === 'GET' && $path === '/health') {
    Http::json(200, [
        'status' => 'ok',
        'service' => 'rallyrank-php-api',
        'db' => Db::isUp() ? 'up' : 'down',
        'php' => PHP_VERSION,
    ]);
}

// ---- auth interop check: proves PHP accepts tokens issued by Node -----------
if ($method === 'GET' && $path === '/book/whoami') {
    $user = Http::authenticate();
    Http::json(200, ['id' => $user['id'], 'role' => $user['role'], 'verifiedBy' => 'php']);
}

// ---- role-protected areas: the role check works now, the features come later ---
if ($method === 'GET' && $path === '/book/manage') {
    Http::requireRole(Http::authenticate(), 'venue_manager');
    Http::json(501, ['module' => 'book', 'area' => 'manage', 'status' => 'not_implemented']); // B1
}
if ($method === 'GET' && $path === '/shop/manage') {
    Http::requireRole(Http::authenticate(), 'seller');
    Http::json(501, ['module' => 'shop', 'area' => 'manage', 'status' => 'not_implemented']); // SH1
}

// ---- module placeholders (implement in Sprints 4-6) --------------------------
// TODO Book: venues, court slots, booking, cancellation, history (tasks B1-B4)
if ($method === 'GET' && $path === '/book') {
    Http::json(501, ['module' => 'book', 'status' => 'not_implemented']);
}
// TODO Shop: products, catalogue, cart, simulated checkout, orders (tasks SH1-SH4)
if ($method === 'GET' && $path === '/shop') {
    Http::json(501, ['module' => 'shop', 'status' => 'not_implemented']);
}

Http::json(404, ['error' => "Route not found: $method $path"]);
