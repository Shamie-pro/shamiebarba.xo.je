<?php
// Helper (starts with _ so it is never called directly): database + JSON helpers.
//   require __DIR__ . '/_db.php';
//
// Database settings are loaded from ONE of these (first one found):
//   1. ../../config.php   -> created for you on the server. Never commit your own there.
//   2. config.local.php   -> YOUR laptop. Copy config.local.example.php to config.local.php.
//                            It is in .gitignore, so it never gets pushed.

declare(strict_types=1);

date_default_timezone_set('Asia/Manila');   // PHP and MySQL must agree on "now"

function load_config(): array {
    $server = __DIR__ . '/../../config.php';
    if (is_file($server)) return require $server;
    $local = __DIR__ . '/config.local.php';
    if (is_file($local)) return require $local;
    json_out(['error' => 'No database config. Copy api/config.local.example.php to api/config.local.php'], 500);
}

function db(): PDO {
    static $pdo = null;
    if ($pdo) return $pdo;
    $c = load_config();
    $pdo = new PDO(
        "mysql:host={$c['db_host']};dbname={$c['db_name']};charset=utf8mb4",
        $c['db_user'], $c['db_pass'],
        [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,   // real prepared statements
        ]
    );
    $pdo->exec("SET time_zone = '+08:00'");           // same clock as PHP (Asia/Manila)
    return $pdo;
}

// Run a prepared statement. Every value goes through a ? placeholder.
// PHP ints are bound as integers (needed for LIMIT / OFFSET).
function q(string $sql, array $params = []): PDOStatement {
    $stmt = db()->prepare($sql);
    foreach (array_values($params) as $i => $v) {
        $type = is_int($v) ? PDO::PARAM_INT : (is_null($v) ? PDO::PARAM_NULL : PDO::PARAM_STR);
        $stmt->bindValue($i + 1, $v, $type);
    }
    $stmt->execute();
    return $stmt;
}

function json_out($data, int $status = 200): void {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data);
    exit;
}

function json_in(): array {
    $data = json_decode(file_get_contents('php://input') ?: '', true);
    return is_array($data) ? $data : [];
}

// Turn any uncaught error into a JSON 500. Details go to the PHP error log, not the browser.
set_exception_handler(function (Throwable $e) {
    error_log($e->getMessage() . ' in ' . $e->getFile() . ':' . $e->getLine());
    json_out(['error' => 'Server error'], 500);
});
