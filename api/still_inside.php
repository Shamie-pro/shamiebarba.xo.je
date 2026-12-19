<?php
// /api/still_inside.php   (KEY FEATURE, part 2)
//   GET  -> TEACHER ONLY: pupils of the teacher's own section who are still inside
//           30 minutes after dismissal. Before that time the list is empty.
require __DIR__ . '/_auth.php';
require __DIR__ . '/_rules.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') json_out(['error' => 'Method not allowed'], 405);
$teacher = require_role('teacher');   // guard and guardian get 403

[$reached, $cutoff] = cutoff_reached();
$out = [
    'section'        => $teacher['section'],
    'dismissal_time' => dismissal_time(),
    'cutoff_time'    => $cutoff->format('H:i'),
    'cutoff_reached' => $reached,
    'checked_at'     => date('Y-m-d H:i:s'),
    'count'          => 0,
    'pupils'         => [],
];

if ($reached) {
    $out['pupils'] = q("SELECT p.id AS pupil_id, p.pupil_number, p.first_name, p.last_name, p.section,
                               (SELECT MIN(g.log_time) FROM gate_logs g WHERE g.pupil_id = p.id AND g.log_type = 'in' AND DATE(g.log_time) = CURDATE()) AS time_in
                        FROM pupils p
                        WHERE p.section = ?
                          AND (SELECT g.log_type FROM gate_logs g WHERE g.pupil_id = p.id AND DATE(g.log_time) = CURDATE()
                               ORDER BY g.log_time DESC, g.id DESC LIMIT 1) = 'in'
                        ORDER BY p.last_name, p.first_name", [(string)$teacher['section']])->fetchAll();
    $out['count'] = count($out['pupils']);
}
json_out($out);
