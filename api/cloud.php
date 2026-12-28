<?php
// Lettersphere cloud save.
//
// Keeps a copy of a player's progress (the same data as a backup file) under a
// private 12-character code, so they can carry on on another device by typing
// the code in there. One small PHP file + one SQLite database (cloud.sqlite,
// next to the leaderboard's). Each copy of the site (lettersphere.net and its
// beta) has its own copy of this file, sharing the database; the apps call the
// lettersphere.net one.
//
// Requests are POST with a JSON body, sent as text/plain (no CORS preflight):
//   { "action": "put", "code": "7K2QX9MBRT4H", "data": "<base64>", "enc": "gzip",
//     "progress": 140, "summary": { "name": "Danny", "level": 131, ... },
//     "force": false }
//     -> { "ok": true, "saved": "2026-12-14T19:02:11+00:00" }
//     -> 409 { "error": "behind", "cloud": { "summary": {...}, "saved": "..." } }
//        when the online copy has more progress (levels + daily puzzles done)
//        than this one, e.g. an old phone opened after moving to a new one.
//        "force": true saves anyway.
//   { "action": "get", "code": "7K2QX9MBRT4H" }
//     -> { "data": "...", "enc": "gzip", "summary": {...}, "saved": "..." }
//     -> 404 when there's no save for that code
//   { "action": "delete", "code": "7K2QX9MBRT4H" } -> { "ok": true, "kept": true }
//     Cloud save switched off: the save is taken out of the database, and a
//     copy is put away as a backup file for 30 days in case the player wants
//     it back (api/cloud-saves.php: keepSave). "kept" is false if there was
//     no save, or the copy couldn't be written.
//
// Saves nobody has updated for KEEP_DAYS are deleted (on the next save by anyone).
// The code is made at random by the game (60 bits), and the database keeps
// only a keyed hash of it: a copy of the database can't be used to find or
// load anyone's save. Looking codes up is limited per address, so they can't
// be guessed.

declare(strict_types=1);
ini_set('display_errors', '0');
require __DIR__ . '/cloud-saves.php'; // cloudDb(), keepSave(), pruneKept()

// ---------- settings ----------
// Same folder (and secret key) as api/leaderboard.php.
$DATA_DIR = getenv('LETTERSPHERE_DATA') ?: '/var/lib/lettersphere';
$ALLOWED_ORIGINS = [
    'https://dannyhand.us',
    'https://lettersphere.net',
    'https://www.lettersphere.net',
    'https://localhost',
    'capacitor://localhost',
    // the desktop app (Tauri): macOS and Linux, then Windows
    'tauri://localhost',
    'http://tauri.localhost',
    'https://tauri.localhost',
];
const MAX_DATA = 2000000; // characters of (base64) save data
const PUT_LIMIT = 60; // saves per address per 10 minutes
const GET_LIMIT = 20; // loads and deletes per address per 10 minutes (no guessing codes)
const NEW_LIMIT = 10; // new saves (codes not seen before) per address per day
// below this much free disk space no new data is taken (the leaderboard shares the disk)
const MIN_FREE_DISK = 300 * 1024 * 1024;
const CODE = '/^[0-9A-HJKMNP-TV-Z]{12}$/'; // Crockford base32: no I, L, O or U
const KEEP_DAYS = 730; // a save nobody has updated for 2 years is deleted (see privacy/)

// ---------- helpers ----------
/** Send $body as JSON with this HTTP status, and stop. */
function reply(int $status, array $body): void
{
    http_response_code($status);
    echo json_encode($body);
    exit;
}

/** Stop with an error: { "error": message } (plus $extra), which the game shows. */
function fail(int $status, string $message, array $extra = []): void
{
    reply($status, ['error' => $message] + $extra);
}

/**
 * The address requests are counted by: an IPv4 address as it is, an IPv6
 * address as its network (the first 64 bits), since one home or phone line has
 * a whole IPv6 network to pick addresses from. (The same as api/leaderboard.php's.)
 */
function clientAddress(): string
{
    $ip = (string) ($_SERVER['REMOTE_ADDR'] ?? '');
    $bin = @inet_pton($ip);
    if ($bin === false || strlen($bin) !== 16) return $ip;
    if (substr($bin, 0, 12) === str_repeat("\0", 10) . "\xff\xff") return (string) inet_ntop(substr($bin, 12));
    return inet_ntop(substr($bin, 0, 8) . str_repeat("\0", 8)) . '/64';
}

/** The leaderboard's secret key (made by whichever script runs first). */
function secret(string $dir): string
{
    $file = "$dir/secret";
    if (!is_file($file)) {
        if (!is_dir($dir) || !is_writable($dir)) {
            fail(500, "Cloud save storage isn't set up on the server ($dir must exist and be writable by the web server).");
        }
        $tmp = "$file." . bin2hex(random_bytes(6));
        file_put_contents($tmp, bin2hex(random_bytes(32)));
        chmod($tmp, 0640);
        @link($tmp, $file);
        @unlink($tmp);
    }
    $key = trim((string) @file_get_contents($file));
    if (strlen($key) < 32) fail(500, "Cloud save key can't be read ($file).");
    return $key;
}

/**
 * The guard against floods and guessing: counts this request, of a `$kind` ("put", "get" or "new"),
 * against its address, and stops with an error if there have been $max of them already in the last
 * 10 minutes ("new": in the last day). Call inside a transaction.
 */
function limit(PDO $pdo, string $ip, string $kind, int $max): void
{
    $now = time();
    $pdo->prepare("DELETE FROM hits WHERE t < ? AND kind <> 'new'")->execute([$now - 600]);
    $pdo->prepare("DELETE FROM hits WHERE t < ? AND kind = 'new'")->execute([$now - 86400]);
    $q = $pdo->prepare('SELECT COUNT(*) FROM hits WHERE ip = ? AND kind = ?');
    $q->execute([$ip, $kind]);
    if ((int) $q->fetchColumn() >= $max) {
        $pdo->exec('ROLLBACK');
        fail(429, $kind === 'new' ? 'Too many new saves from here today.' : 'Too many requests — try again in a few minutes.');
    }
    $pdo->prepare('INSERT INTO hits (ip, kind, t) VALUES (?, ?, ?)')->execute([$ip, $kind, $now]);
}

/** The summary the game sent, kept small and plain. */
function summary($s): array
{
    if (!is_array($s)) return [];
    $out = [];
    foreach (['name' => 'string', 'level' => 'int', 'stars' => 'int', 'levels' => 'int', 'dailies' => 'int', 'device' => 'string'] as $k => $type) {
        $v = $s[$k] ?? null;
        if ($type === 'int' && is_int($v) && $v >= 0 && $v < 1000000) $out[$k] = $v;
        if ($type === 'string' && is_string($v) && preg_match('/^.{0,40}/us', $v, $m)) $out[$k] = $m[0];
    }
    return $out;
}

// ---------- request ----------
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && in_array($origin, $ALLOWED_ORIGINS, true)) {
    header("Access-Control-Allow-Origin: $origin");
    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    header('Vary: Origin');
}
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') reply(204, []);
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') fail(405, 'Use POST.');
$raw = (string) file_get_contents('php://input', false, null, 0, MAX_DATA + 10000);
if (strlen($raw) > MAX_DATA + 5000) fail(413, 'That save is too big.');
$in = json_decode($raw, true);
if (!is_array($in)) fail(400, 'Bad request.');
$code = is_string($in['code'] ?? null) ? strtoupper($in['code']) : '';
if (!preg_match(CODE, $code)) fail(400, 'Bad code.');
$action = $in['action'] ?? '';
try {
    $secret = secret($DATA_DIR);
    $pdo = cloudDb($DATA_DIR);
    $key = hash_hmac('sha256', "cloud:$code", $secret);
    $ip = hash_hmac('sha256', 'ip:' . clientAddress(), $secret);
    $saved = fn(int $t) => gmdate('c', $t); // a time as the game gets it

    // Save: store the game's backup under this code (only if it has at least as much progress, unless forced).
    if ($action === 'put') {
        $data = $in['data'] ?? null;
        $enc = $in['enc'] ?? '';
        $progress = $in['progress'] ?? null;
        if (!is_string($data) || $data === '' || strlen($data) > MAX_DATA) fail(400, 'Bad save.');
        if (!in_array($enc, ['gzip', 'json'], true) || !is_int($progress) || $progress < 0) fail(400, 'Bad save.');
        if ($enc === 'gzip' && !preg_match('/^[A-Za-z0-9+\/]+={0,2}$/', $data)) fail(400, 'Bad save.');
        $now = time();
        $free = @disk_free_space($DATA_DIR);
        if ($free !== false && $free < MIN_FREE_DISK) {
            error_log("Lettersphere cloud: disk nearly full ($free bytes free), save refused");
            fail(507, 'Cloud save is full right now — try again later.');
        }
        // Counted first, and kept whatever happens next: if this were part of
        // the save's own transaction, a save that's turned away (a new code
        // over the day's limit, or "behind") would take its count back with
        // it, and codes could be tried without end.
        $pdo->exec('BEGIN IMMEDIATE');
        limit($pdo, $ip, 'put', PUT_LIMIT);
        $pdo->exec('COMMIT');
        $pdo->exec('BEGIN IMMEDIATE');
        $pdo->prepare('DELETE FROM saves WHERE updated < ?')->execute([$now - KEEP_DAYS * 86400]);
        pruneKept($pdo, $DATA_DIR, $now); // (switched-off saves whose 30 days are up)
        $q = $pdo->prepare('SELECT summary, progress, updated FROM saves WHERE code = ?');
        $q->execute([$key]);
        $old = $q->fetch();
        $q->closeCursor();
        if (!$old) limit($pdo, $ip, 'new', NEW_LIMIT); // a new code: only so many a day
        // Don't let a device that's behind overwrite more progress, unless asked to.
        if ($old && $progress < (int) $old['progress'] && empty($in['force'])) {
            $pdo->exec('ROLLBACK');
            fail(409, 'behind', ['cloud' => ['summary' => json_decode($old['summary'], true), 'saved' => $saved((int) $old['updated'])]]);
        }
        $pdo->prepare('INSERT INTO saves (code, data, enc, summary, progress, updated) VALUES (?, ?, ?, ?, ?, ?)
                       ON CONFLICT(code) DO UPDATE SET data = excluded.data, enc = excluded.enc,
                         summary = excluded.summary, progress = excluded.progress, updated = excluded.updated')
            ->execute([$key, $data, $enc, json_encode(summary($in['summary'] ?? null)), $progress, $now]);
        $pdo->exec('COMMIT');
        reply(200, ['ok' => true, 'saved' => $saved($now)]);
    }

    // Load the save for this code, or take it away (cloud save turned off).
    if ($action === 'get' || $action === 'delete') {
        $pdo->exec('BEGIN IMMEDIATE');
        limit($pdo, $ip, 'get', GET_LIMIT);
        $pdo->exec('COMMIT');
        if ($action === 'delete') {
            // Out of the database, so the code loads nothing any more, but a
            // copy is put away as a file for 30 days first (keepSave). If the
            // copy can't be made (a full disk, say) the save still goes: the
            // player asked for it to.
            $now = time();
            $pdo->exec('BEGIN IMMEDIATE');
            pruneKept($pdo, $DATA_DIR, $now);
            $q = $pdo->prepare('SELECT data, enc, summary, updated FROM saves WHERE code = ?');
            $q->execute([$key]);
            $row = $q->fetch();
            $q->closeCursor();
            $kept = false;
            if ($row) {
                $free = @disk_free_space($DATA_DIR);
                if ($free !== false && $free < MIN_FREE_DISK) {
                    error_log("Lettersphere cloud: disk nearly full ($free bytes free), a switched-off save was not kept");
                } else {
                    $kept = keepSave($pdo, $DATA_DIR, $key, $row, $now) !== null;
                }
                $pdo->prepare('DELETE FROM saves WHERE code = ?')->execute([$key]);
            }
            $pdo->exec('COMMIT');
            reply(200, ['ok' => true, 'kept' => $kept]);
        }
        $q = $pdo->prepare('SELECT data, enc, summary, updated FROM saves WHERE code = ?');
        $q->execute([$key]);
        $row = $q->fetch();
        if (!$row) fail(404, 'No save with that code.');
        reply(200, ['data' => $row['data'], 'enc' => $row['enc'], 'summary' => json_decode($row['summary'], true),
                    'saved' => $saved((int) $row['updated'])]);
    }

    fail(400, 'Unknown action.');
} catch (Throwable $e) {
    if (isset($pdo)) {
        try {
            $pdo->exec('ROLLBACK'); // (does nothing if no transaction is open)
        } catch (Throwable $ignored) {
        }
    }
    error_log('Lettersphere cloud: ' . $e->getMessage());
    fail(500, 'Cloud save error.');
}
