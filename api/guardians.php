<?php
// /api/guardians.php
//   GET  [?id=] [&search=] [&pupil_id=] [&page=] [&per_page=] -> guard: all | guardian: own rows | teacher: 403
//   POST {pupil_id, first_name, last_name, contact_number, email?,
//         user_id  (link to an existing guardian login)   OR
//         username + password (create a new guardian login)}   -> guard only
//   PUT  ?id= {pupil_id, first_name, last_name, contact_number, email} -> guard only
//   DELETE ?id=                                                        -> guard only
require __DIR__ . '/_auth.php';
require __DIR__ . '/_rules.php';

$user   = require_login();
$method = $_SERVER['REQUEST_METHOD'];

function guardian_fields(array $in): array {
    $f = [
        'pupil_id'       => (int)($in['pupil_id'] ?? 0),
        'first_name'     => clean($in, 'first_name'),
        'last_name'      => clean($in, 'last_name'),
        'contact_number' => clean($in, 'contact_number', 20),
        'email'          => clean($in, 'email', 150),
    ];
    foreach (['first_name', 'last_name', 'contact_number'] as $k) {
        if ($f[$k] === '') json_out(['error' => "$k is required"], 422);
    }
    if ($f['email'] !== '' && !filter_var($f['email'], FILTER_VALIDATE_EMAIL)) json_out(['error' => 'email is not valid'], 422);
    if (!q('SELECT 1 FROM pupils WHERE id = ?', [$f['pupil_id']])->fetchColumn()) json_out(['error' => 'pupil_id does not exist'], 422);
    $f['email'] = $f['email'] === '' ? null : $f['email'];
    return $f;
}

switch ($method) {
    case 'GET':
        require_role('guard', 'guardian');        // teachers get 403
        $where = ['1 = 1']; $params = [];
        if ($user['role'] === 'guardian') { $where[] = 'g.user_id = ?'; $params[] = (int)$user['id']; }   // only my own rows
        if (isset($_GET['id'])) { $where[] = 'g.id = ?'; $params[] = need_id(); }
        if (!empty($_GET['pupil_id'])) { $where[] = 'g.pupil_id = ?'; $params[] = (int)$_GET['pupil_id']; }
        $search = trim((string)($_GET['search'] ?? ''));
        if ($search !== '') {
            $like = '%' . $search . '%';
            $where[] = '(g.first_name LIKE ? OR g.last_name LIKE ? OR g.contact_number LIKE ?)';
            array_push($params, $like, $like, $like);
        }
        $w = implode(' AND ', $where);
        [$page, $per, $offset] = page_params();
        $total = (int)q("SELECT COUNT(*) FROM guardians g WHERE $w", $params)->fetchColumn();
        $rows  = q("SELECT g.id, g.pupil_id, g.user_id, g.first_name, g.last_name, g.contact_number, g.email, g.created_at,
                           CONCAT(p.first_name, ' ', p.last_name) AS pupil_name
                    FROM guardians g JOIN pupils p ON p.id = g.pupil_id
                    WHERE $w ORDER BY g.last_name, g.first_name LIMIT ? OFFSET ?",
                   array_merge($params, [$per, $offset]))->fetchAll();
        if (isset($_GET['id']) && !$rows) json_out(['error' => 'Guardian not found'], 404);
        json_out(paged($rows, $total, $page, $per));

    case 'POST':
        require_role('guard');
        $in = json_in();
        $f  = guardian_fields($in);

        $pdo = db();
        $pdo->beginTransaction();
        try {
            $userId = null;
            if (!empty($in['user_id'])) {                       // link to an existing guardian login
                $userId = (int)$in['user_id'];
                if (!q("SELECT 1 FROM users WHERE id = ? AND role = 'guardian'", [$userId])->fetchColumn()) {
                    $pdo->rollBack();
                    json_out(['error' => 'user_id is not a guardian login'], 422);
                }
            } elseif (!empty($in['username'])) {                // create a new guardian login
                $username = clean($in, 'username', 50);
                $password = (string)($in['password'] ?? '');
                if (mb_strlen($password) < 8) { $pdo->rollBack(); json_out(['error' => 'password must be at least 8 characters'], 422); }
                q("INSERT INTO users (username, password_hash, full_name, role) VALUES (?, ?, ?, 'guardian')",
                  [$username, password_hash($password, PASSWORD_DEFAULT), $f['first_name'] . ' ' . $f['last_name']]);
                $userId = (int)$pdo->lastInsertId();
            }
            q('INSERT INTO guardians (user_id, pupil_id, first_name, last_name, contact_number, email) VALUES (?, ?, ?, ?, ?, ?)',
              [$userId, $f['pupil_id'], $f['first_name'], $f['last_name'], $f['contact_number'], $f['email']]);
            $id = (int)$pdo->lastInsertId();
            $pdo->commit();
        } catch (PDOException $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            if (is_duplicate($e)) json_out(['error' => 'That username is already taken'], 409);
            throw $e;
        }
        json_out(['id' => $id, 'user_id' => $userId] + $f, 201);

    case 'PUT':
        require_role('guard');
        $id  = need_id();
        $old = q('SELECT pupil_id, first_name, last_name, contact_number, email FROM guardians WHERE id = ?', [$id])->fetch();
        if (!$old) json_out(['error' => 'Guardian not found'], 404);
        $f = guardian_fields(array_merge($old, json_in()));
        q('UPDATE guardians SET pupil_id = ?, first_name = ?, last_name = ?, contact_number = ?, email = ? WHERE id = ?',
          [$f['pupil_id'], $f['first_name'], $f['last_name'], $f['contact_number'], $f['email'], $id]);
        json_out(['id' => $id] + $f);

    case 'DELETE':
        require_role('guard');
        $id  = need_id();
        $row = q('SELECT user_id FROM guardians WHERE id = ?', [$id])->fetch();
        if (!$row) json_out(['error' => 'Guardian not found'], 404);
        q('DELETE FROM guardians WHERE id = ?', [$id]);
        if ($row['user_id']) {   // remove the login too if it has no other children linked
            q("DELETE FROM users WHERE id = ? AND role = 'guardian'
               AND NOT EXISTS (SELECT 1 FROM guardians WHERE user_id = ?)", [(int)$row['user_id'], (int)$row['user_id']]);
        }
        json_out(['ok' => true]);

    default:
        json_out(['error' => 'Method not allowed'], 405);
}
