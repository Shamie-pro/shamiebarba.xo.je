<?php
// Helper: the business rules from README.md. Endpoints call these so every rule lives in PHP.
require_once __DIR__ . '/_db.php';

const DISMISSAL_TIME = '16:00';   // default dismissal time (override with 'dismissal_time' in config)
const GRACE_MINUTES  = 30;        // teachers are told about pupils still inside this long after dismissal

// ---------- Rule: "Teachers see only their section / Guardians see only their own children" ----------
// Returns [sql_fragment, params] to put in a WHERE clause. The pupils table MUST be aliased as p.
function pupil_scope(array $user): array {
    switch ($user['role']) {
        case 'guard':    return ['1 = 1', []];
        case 'teacher':  return ['p.section = ?', [(string)$user['section']]];
        case 'guardian': return ['p.id IN (SELECT pupil_id FROM guardians WHERE user_id = ?)', [(int)$user['id']]];
    }
    return ['1 = 0', []];
}

function can_access_pupil(array $user, int $pupilId): bool {
    [$scope, $sp] = pupil_scope($user);
    return (bool)q("SELECT 1 FROM pupils p WHERE p.id = ? AND $scope", array_merge([$pupilId], $sp))->fetchColumn();
}

// ---------- Rule: "Search and pagination" (always 20 per page unless ?per_page= is given) ----------
function page_params(): array {
    $page = max(1, (int)($_GET['page'] ?? 1));
    $per  = min(100, max(1, (int)($_GET['per_page'] ?? 20)));
    return [$page, $per, ($page - 1) * $per];
}

function paged(array $rows, int $total, int $page, int $per): array {
    return ['data' => $rows, 'page' => $page, 'per_page' => $per,
            'total' => $total, 'total_pages' => max(1, (int)ceil($total / $per))];
}

// ---------- Rule: "Entry and exit must alternate" (IN, then OUT, then IN ...) ----------
// What is this pupil's latest log type TODAY? null = no log yet today.
function last_log_type_today(int $pupilId): ?string {
    $t = q('SELECT log_type FROM gate_logs WHERE pupil_id = ? AND DATE(log_time) = CURDATE()
            ORDER BY log_time DESC, id DESC LIMIT 1', [$pupilId])->fetchColumn();
    return $t === false ? null : (string)$t;
}

// Is a day's list of logs still in order (first IN, then OUT, IN, OUT ...)?
function day_is_consistent(int $pupilId, string $date): bool {
    $types = q('SELECT log_type FROM gate_logs WHERE pupil_id = ? AND DATE(log_time) = ?
                ORDER BY log_time, id', [$pupilId, $date])->fetchAll(PDO::FETCH_COLUMN);
    $expected = 'in';
    foreach ($types as $t) {
        if ($t !== $expected) return false;
        $expected = $expected === 'in' ? 'out' : 'in';
    }
    return true;
}

// ---------- Rule: "Teachers see pupils still inside 30 minutes after dismissal" ----------
function dismissal_time(): string {
    $c = load_config();
    $t = (string)($c['dismissal_time'] ?? DISMISSAL_TIME);
    return preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $t) ? $t : DISMISSAL_TIME;
}

function cutoff_reached(): array {
    $cutoff = new DateTime(date('Y-m-d') . ' ' . dismissal_time());   // server clock
    $cutoff->modify('+' . GRACE_MINUTES . ' minutes');
    return [new DateTime() >= $cutoff, $cutoff];
}

// ---------- Small validators ----------
function clean(array $in, string $key, int $max = 100): string {
    return mb_substr(trim((string)($in[$key] ?? '')), 0, $max);
}

function need_id(): int {
    $id = (int)($_GET['id'] ?? 0);
    if ($id <= 0) json_out(['error' => 'Missing id'], 400);
    return $id;
}

function is_duplicate(PDOException $e): bool {
    return ($e->errorInfo[1] ?? 0) === 1062;   // MySQL "duplicate entry"
}
