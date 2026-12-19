<?php
// Helper: login session + role checks. Every endpoint calls require_login() / require_role().
require_once __DIR__ . '/_db.php';

function start_session(): void {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    session_set_cookie_params([
        'path'     => '/',
        'httponly' => true,                       // JavaScript cannot read the cookie
        'samesite' => 'Lax',
        'secure'   => !empty($_SERVER['HTTPS']),
    ]);
    session_start();
}

// The logged-in user, read fresh from the database on every request (or null).
function current_user(): ?array {
    start_session();
    if (empty($_SESSION['uid'])) return null;
    $u = q('SELECT id, username, full_name, role, section FROM users WHERE id = ?', [(int)$_SESSION['uid']])->fetch();
    return $u ?: null;
}

// 401 = not logged in
function require_login(): array {
    $u = current_user();
    if (!$u) json_out(['error' => 'Please log in first'], 401);
    return $u;
}

// 403 = logged in, but this role is not allowed here
function require_role(string ...$roles): array {
    $u = require_login();
    if (!in_array($u['role'], $roles, true)) {
        json_out(['error' => 'Your role (' . $u['role'] . ') is not allowed to do this'], 403);
    }
    return $u;
}
