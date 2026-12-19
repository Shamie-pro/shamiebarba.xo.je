<?php
// /api/pupils.php
//   GET  [?id=] [&search=] [&section=] [&page=] [&per_page=]  -> guard: all | teacher: own section | guardian: own children
//   POST {pupil_number, first_name, last_name, section, grade_level}  -> guard only
//   PUT  ?id= {any of the fields above}                                -> guard only
//   DELETE ?id=                                                        -> guard only
require __DIR__ . '/_auth.php';
require __DIR__ . '/_rules.php';

$user   = require_login();                       // 401 if not logged in
$method = $_SERVER['REQUEST_METHOD'];

// Validate and return the 5 pupil fields (422 on a problem).
function pupil_fields(array $in): array {
    $f = [
        'pupil_number' => clean($in, 'pupil_number', 20),
        'first_name'   => clean($in, 'first_name'),
        'last_name'    => clean($in, 'last_name'),
        'section'      => clean($in, 'section', 50),
        'grade_level'  => (int)($in['grade_level'] ?? 0),
    ];
    foreach (['pupil_number', 'first_name', 'last_name', 'section'] as $k) {
        if ($f[$k] === '') json_out(['error' => "$k is required"], 422);
    }
    if ($f['grade_level'] < 1 || $f['grade_level'] > 6) json_out(['error' => 'grade_level must be 1 to 6'], 422);
    return $f;
}

switch ($method) {
    case 'GET':
        [$scope, $sp] = pupil_scope($user);       // the role rule is applied inside the SQL
        if (isset($_GET['id'])) {
            $id = need_id();
            if (!can_access_pupil($user, $id)) {
                $exists = q('SELECT 1 FROM pupils WHERE id = ?', [$id])->fetchColumn();
                json_out(['error' => $exists ? 'You cannot view this pupil' : 'Pupil not found'], $exists ? 403 : 404);
            }
            json_out(q('SELECT id, pupil_number, first_name, last_name, section, grade_level, created_at
                        FROM pupils WHERE id = ?', [$id])->fetch());
        }

        $where = [$scope]; $params = $sp;
        $search = trim((string)($_GET['search'] ?? ''));
        if ($search !== '') {
            $like = '%' . $search . '%';
            $where[] = '(p.first_name LIKE ? OR p.last_name LIKE ? OR p.pupil_number LIKE ?)';
            array_push($params, $like, $like, $like);
        }
        $section = trim((string)($_GET['section'] ?? ''));
        if ($section !== '') { $where[] = 'p.section = ?'; $params[] = $section; }
        $w = implode(' AND ', $where);

        [$page, $per, $offset] = page_params();
        $total = (int)q("SELECT COUNT(*) FROM pupils p WHERE $w", $params)->fetchColumn();
        $rows  = q("SELECT p.id, p.pupil_number, p.first_name, p.last_name, p.section, p.grade_level, p.created_at
                    FROM pupils p WHERE $w ORDER BY p.last_name, p.first_name LIMIT ? OFFSET ?",
                   array_merge($params, [$per, $offset]))->fetchAll();
        json_out(paged($rows, $total, $page, $per));

    case 'POST':
        require_role('guard');                    // 403 for teacher / guardian
        $f = pupil_fields(json_in());
        try {
            q('INSERT INTO pupils (pupil_number, first_name, last_name, section, grade_level) VALUES (?, ?, ?, ?, ?)', array_values($f));
        } catch (PDOException $e) {
            if (is_duplicate($e)) json_out(['error' => 'That pupil_number already exists'], 409);
            throw $e;
        }
        json_out(['id' => (int)db()->lastInsertId()] + $f, 201);

    case 'PUT':
        require_role('guard');
        $id  = need_id();
        $old = q('SELECT pupil_number, first_name, last_name, section, grade_level FROM pupils WHERE id = ?', [$id])->fetch();
        if (!$old) json_out(['error' => 'Pupil not found'], 404);
        $f = pupil_fields(array_merge($old, json_in()));   // only the fields you send are changed
        try {
            q('UPDATE pupils SET pupil_number = ?, first_name = ?, last_name = ?, section = ?, grade_level = ? WHERE id = ?',
              array_merge(array_values($f), [$id]));
        } catch (PDOException $e) {
            if (is_duplicate($e)) json_out(['error' => 'That pupil_number already exists'], 409);
            throw $e;
        }
        json_out(['id' => $id] + $f);

    case 'DELETE':
        require_role('guard');
        $id = need_id();
        $stmt = q('DELETE FROM pupils WHERE id = ?', [$id]);   // guardians and gate logs of this pupil are deleted too (ON DELETE CASCADE)
        if ($stmt->rowCount() === 0) json_out(['error' => 'Pupil not found'], 404);
        json_out(['ok' => true]);

    default:
        json_out(['error' => 'Method not allowed'], 405);
}
