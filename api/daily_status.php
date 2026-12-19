<?php
// /api/daily_status.php   (KEY FEATURE, part 1)
//   GET [?search=] [&page=] [&per_page=]
//   Today's time in / time out per pupil.
//   guardian -> only their own children | teacher -> only their section | guard -> everyone
require __DIR__ . '/_auth.php';
require __DIR__ . '/_rules.php';

$user = require_login();
if ($_SERVER['REQUEST_METHOD'] !== 'GET') json_out(['error' => 'Method not allowed'], 405);

[$scope, $sp] = pupil_scope($user);
$where = [$scope]; $params = $sp;
$search = trim((string)($_GET['search'] ?? ''));
if ($search !== '') {
    $like = '%' . $search . '%';
    $where[] = '(p.first_name LIKE ? OR p.last_name LIKE ? OR p.pupil_number LIKE ?)';
    array_push($params, $like, $like, $like);
}
$w = implode(' AND ', $where);

[$page, $per, $offset] = page_params();
$total = (int)q("SELECT COUNT(*) FROM pupils p WHERE $w", $params)->fetchColumn();
$rows  = q("SELECT p.id AS pupil_id, p.pupil_number, p.first_name, p.last_name, p.section,
                   (SELECT MIN(g.log_time) FROM gate_logs g WHERE g.pupil_id = p.id AND g.log_type = 'in'  AND DATE(g.log_time) = CURDATE()) AS time_in,
                   (SELECT MAX(g.log_time) FROM gate_logs g WHERE g.pupil_id = p.id AND g.log_type = 'out' AND DATE(g.log_time) = CURDATE()) AS time_out,
                   (SELECT g.log_type FROM gate_logs g WHERE g.pupil_id = p.id AND DATE(g.log_time) = CURDATE() ORDER BY g.log_time DESC, g.id DESC LIMIT 1) AS last_type
            FROM pupils p WHERE $w ORDER BY p.last_name, p.first_name LIMIT ? OFFSET ?",
           array_merge($params, [$per, $offset]))->fetchAll();

foreach ($rows as &$r) {
    $r['status'] = $r['last_type'] === 'in' ? 'inside' : ($r['last_type'] === 'out' ? 'left' : 'not_arrived');
    unset($r['last_type']);
}
unset($r);

json_out(['date' => date('Y-m-d')] + paged($rows, $total, $page, $per));
