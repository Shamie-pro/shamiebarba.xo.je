<?php
// /api/gate_logs.php
//   GET  [?id=] [&pupil_id=] [&date=YYYY-MM-DD] [&log_type=in|out] [&search=] [&page=] [&per_page=]
//        -> guard: all | teacher: own section | guardian: own children
//   POST {pupil_id, log_type}      -> guard only. The TIME is set by the server (any log_time you send is ignored)
//   PUT  ?id= {pupil_id?, log_type?} -> guard only (corrections; the time cannot be changed)
//   DELETE ?id=                      -> guard only
require __DIR__ . '/_auth.php';
require __DIR__ . '/_rules.php';

$user   = require_login();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        [$scope, $sp] = pupil_scope($user);
        $where = [$scope]; $params = $sp;

        if (isset($_GET['id']))       { $where[] = 'g.id = ?'; $params[] = need_id(); }
        if (!empty($_GET['pupil_id'])) {
            $pid = (int)$_GET['pupil_id'];
            if (!can_access_pupil($user, $pid)) json_out(['error' => 'You cannot view this pupil'], 403);
            $where[] = 'g.pupil_id = ?'; $params[] = $pid;
        }
        if (!empty($_GET['date'])) {
            if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)$_GET['date'])) json_out(['error' => 'date must be YYYY-MM-DD'], 422);
            $where[] = 'DATE(g.log_time) = ?'; $params[] = (string)$_GET['date'];
        }
        if (!empty($_GET['log_type'])) {
            if (!in_array($_GET['log_type'], ['in', 'out'], true)) json_out(['error' => "log_type must be 'in' or 'out'"], 422);
            $where[] = 'g.log_type = ?'; $params[] = (string)$_GET['log_type'];
        }
        $search = trim((string)($_GET['search'] ?? ''));
        if ($search !== '') {
            $like = '%' . $search . '%';
            $where[] = '(p.first_name LIKE ? OR p.last_name LIKE ? OR p.pupil_number LIKE ?)';
            array_push($params, $like, $like, $like);
        }
        $w = implode(' AND ', $where);

        [$page, $per, $offset] = page_params();
        $from  = 'FROM gate_logs g JOIN pupils p ON p.id = g.pupil_id JOIN users u ON u.id = g.guard_id';
        $total = (int)q("SELECT COUNT(*) $from WHERE $w", $params)->fetchColumn();
        $rows  = q("SELECT g.id, g.pupil_id, g.guard_id, g.log_type, g.log_time, g.created_at,
                           p.pupil_number, p.first_name, p.last_name, p.section, u.full_name AS guard_name
                    $from WHERE $w ORDER BY g.log_time DESC, g.id DESC LIMIT ? OFFSET ?",
                   array_merge($params, [$per, $offset]))->fetchAll();
        if (isset($_GET['id']) && !$rows) json_out(['error' => 'Gate log not found'], 404);
        json_out(paged($rows, $total, $page, $per));

    case 'POST':
        $guard = require_role('guard');
        $in  = json_in();
        $pid = (int)($in['pupil_id'] ?? 0);
        $type = (string)($in['log_type'] ?? '');
        if ($pid <= 0 || !in_array($type, ['in', 'out'], true)) json_out(['error' => "pupil_id and log_type ('in' or 'out') are required"], 422);
        if (!q('SELECT 1 FROM pupils WHERE id = ?', [$pid])->fetchColumn()) json_out(['error' => 'Pupil not found'], 404);

        // RULE: entry and exit must alternate (no IN twice, no OUT before IN)
        $last = last_log_type_today($pid);
        if ($type === 'in' && $last === 'in')  json_out(['error' => 'This pupil is already inside. Record an exit first.'], 409);
        if ($type === 'out' && $last !== 'in') json_out(['error' => 'This pupil has not entered yet today, so there is no exit to record.'], 409);

        // RULE: the time comes from the SERVER (NOW()), never from the request body
        q('INSERT INTO gate_logs (pupil_id, guard_id, log_type, log_time) VALUES (?, ?, ?, NOW())', [$pid, (int)$guard['id'], $type]);
        $id = (int)db()->lastInsertId();
        json_out(q('SELECT id, pupil_id, guard_id, log_type, log_time FROM gate_logs WHERE id = ?', [$id])->fetch(), 201);

    case 'PUT':
        require_role('guard');
        $id  = need_id();
        $old = q('SELECT pupil_id, log_type, log_time FROM gate_logs WHERE id = ?', [$id])->fetch();
        if (!$old) json_out(['error' => 'Gate log not found'], 404);
        $in   = json_in();
        $pid  = (int)($in['pupil_id'] ?? $old['pupil_id']);
        $type = (string)($in['log_type'] ?? $old['log_type']);
        if (!in_array($type, ['in', 'out'], true)) json_out(['error' => "log_type must be 'in' or 'out'"], 422);
        if (!q('SELECT 1 FROM pupils WHERE id = ?', [$pid])->fetchColumn()) json_out(['error' => 'Pupil not found'], 404);

        $date = substr((string)$old['log_time'], 0, 10);
        $pdo = db();
        $pdo->beginTransaction();
        q('UPDATE gate_logs SET pupil_id = ?, log_type = ? WHERE id = ?', [$pid, $type, $id]);   // log_time is never updated
        // After the change, both affected pupils must still have in -> out -> in -> out for that day
        foreach (array_unique([(int)$old['pupil_id'], $pid]) as $check) {
            if (!day_is_consistent($check, $date)) {
                $pdo->roll();
                json_out(['error' => 'That change would break the in/out order for the day'], 409);
            }
        }
        $pdo->commit();
        json_out(q('SELECT id, pupil_id, guard_id, log_type, log_time FROM gate_logs WHERE id = ?', [$id])->fetch());

    case 'DELETE':
        require_role('guard');
        $id  = need_id();
        $old = q('SELECT pupil_id, log_time FROM gate_logs WHERE id = ?', [$id])->fetch();
        if (!$old) json_out(['error' => 'Gate log not found'], 404);
        $pdo = db();
        $pdo->beginTransaction();
        q('DELETE FROM gate_logs WHERE id = ?', [$id]);
        if (!day_is_consistent((int)$old['pupil_id'], substr((string)$old['log_time'], 0, 10))) {
            $pdo->rollBack();
            json_out(['error' => 'Deleting this log would break the in/out order for the day'], 409);
        }
        $pdo->commit();
        json_out(['ok' => true]);

    default:
        json_out(['error' => 'Method not allowed'], 405);
}
