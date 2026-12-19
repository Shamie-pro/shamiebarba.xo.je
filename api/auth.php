<?php
// /api/auth.php
//   POST   {username, password} -> log in (starts a session cookie)
//   GET                         -> who am I? (401 if not logged in)
//   DELETE                      -> log out
require __DIR__ . '/_auth.php';

switch ($_SERVER['REQUEST_METHOD']) {
    case 'POST':
        $in = json_in();
        $username = trim((string)($in['username'] ?? ''));
        $password = (string)($in['password'] ?? '');
        if ($username === '' || $password === '') json_out(['error' => 'Username and password are required'], 422);

        $u = q('SELECT id, username, password_hash, full_name, role, section FROM users WHERE username = ?', [$username])->fetch();
        // Same message for "no such user" and "wrong password" so nobody can guess usernames.
        if (!$u || !password_verify($password, $u['password_hash'])) {
            json_out(['error' => 'Invalid username or password'], 401);
        }
        start_session();
        session_regenerate_id(true);
        $_SESSION['uid'] = (int)$u['id'];
        unset($u['password_hash']);
        json_out($u);

    case 'GET':
        json_out(require_login());

    case 'DELETE':
        start_session();
        $_SESSION = [];
        session_destroy();
        json_out(['ok' => true]);

    default:
        json_out(['error' => 'Method not allowed'], 405);
}
