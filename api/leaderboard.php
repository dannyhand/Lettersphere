<?php
// Lettersphere online leaderboard.
//
// One small PHP file + one SQLite database. Both websites (dannyhand.us/lettersphere
// and lettersphere.net) have their own copy of this file, and both copies use the
// same database, so there is one shared leaderboard. The Android app calls the
// lettersphere.net copy.
//
// Server setup (once): see README.md, "Online leaderboard".
//   sudo apt install php libapache2-mod-php php-sqlite3
//   sudo mkdir -p /var/lib/lettersphere && sudo chown www-data:www-data /var/lib/lettersphere
//
// Requests are POST with a JSON body (sent as text/plain, so browsers don't need a
// CORS preflight):
//   { "action": "submit", "id": "1234567890", "name": "Danny", "level": "12",
//     "stars": 11, "timeMs": 52340, "hints": 1, "bonus": 2, "theme": "10" }
//   (theme: the player's color theme as a two-digit code, kept with the score
//   but never sent back; see THEME_CODES in js/themes.js)
//   { "action": "top", "id": "1234567890", "level": "12" }
//     -> { "top": [10 rows], "mine": [this player's row, if any], "players": 57 }
//   (a submit also carries "totalStars", "levelsDone" and "highestLevel": the
//   player's stars, levels finished and highest level finished on the numbered
//   levels, counted by the game)
//   { "action": "stars", "id": "1234567890", "offset": 0 }
//     -> { "top": [25 rows], "mine": [...], "players": 57 }  most stars, 25 at a
//        time, up to 500 places
//
// One score per player per level: the first time a level is beaten it's added,
// and a later win replaces it only if it's better. Order: most stars, then
// fastest, then fewest hints (then whoever got there first).
//
// Player IDs never leave this script: the database keeps only a keyed hash of each
// ID, and answers mark the asking player's own rows with "me": true instead of
// sending IDs back. So "inspect element" on the scores page shows names only.

declare(strict_types=1);

// Warnings must not end up in the JSON replies (they go to Apache's error log).
ini_set('display_errors', '0');

// ---------- settings ----------
// Where the database and the secret key live: outside the website folders, so
// they can't be downloaded. Override with SetEnv LETTERSPHERE_DATA in Apache.
$DATA_DIR = getenv('LETTERSPHERE_DATA') ?: '/var/lib/lettersphere';
// Web pages on these addresses may call this from another site (the Android app
// runs at https://localhost). Same-site calls need no entry here.
$ALLOWED_ORIGINS = [
    'https://dannyhand.us',
    'https://lettersphere.net',
    'https://www.lettersphere.net',
    'https://localhost',
    'capacitor://localhost',
];
const MAX_LEVEL = 5000;
// Submits per IP address per 10 minutes. Generous, because a household, a
// workplace Wi-Fi or a phone carrier can put many players behind one address.
const RATE_LIMIT = 120;
const STARS_PAGE = 25; // star totals per page
const STARS_MAX = 500; // places listed in the star totals

// ---------- helpers ----------
function reply(int $status, array $body): void
{
    http_response_code($status);
    echo json_encode($body);
    exit;
}

function fail(int $status, string $message): void
{
    reply($status, ['error' => $message]);
}

/** A keyed hash: the same ID always gives the same value, but it can't be turned back into the ID. */
function hashOf(string $value, string $secret): string
{
    return hash_hmac('sha256', $value, $secret);
}

/** The secret key for hashing, made on first use. */
function secret(string $dir): string
{
    $file = "$dir/secret";
    if (!is_file($file)) {
        if (!is_dir($dir) || !is_writable($dir)) {
            fail(500, "Leaderboard storage isn't set up on the server ($dir must exist and be writable by the web server).");
        }
        // Written to a temporary file and then linked into place, so two first
        // requests at the same moment can't each make (or half-read) a key:
        // link() fails if the other one got there first, and theirs is used.
        $tmp = "$file." . bin2hex(random_bytes(6));
        file_put_contents($tmp, bin2hex(random_bytes(32)));
        chmod($tmp, 0640);
        @link($tmp, $file);
        @unlink($tmp);
    }
    $key = trim((string) @file_get_contents($file));
    // Never carry on with a missing or unreadable key: every player's scores
    // would silently stop matching them.
    if (strlen($key) < 32) fail(500, "Leaderboard key can't be read ($file).");
    return $key;
}

function db(string $dir): PDO
{
    $pdo = new PDO("sqlite:$dir/leaderboard.sqlite");
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    $pdo->exec('PRAGMA busy_timeout = 5000'); // first, so the next line waits too
    $pdo->exec('PRAGMA journal_mode = WAL');
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS players (
            player TEXT PRIMARY KEY,   -- keyed hash of the player ID
            name TEXT NOT NULL,        -- the name shown for all their scores
            updated INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS scores (
            level TEXT NOT NULL,       -- "12" or "daily-2026-12-13"
            player TEXT NOT NULL,
            stars INTEGER NOT NULL,
            time_ms INTEGER NOT NULL,
            hints INTEGER NOT NULL,
            bonus INTEGER NOT NULL,
            created INTEGER NOT NULL,
            theme TEXT,                -- color theme code ("10" = Midnight), not shown
            PRIMARY KEY (level, player) -- one score per player per level
        );
        CREATE TABLE IF NOT EXISTS hits (
            ip TEXT NOT NULL,          -- keyed hash of the IP address
            t INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS hits_ip ON hits (ip, t);'
    );
    // Star totals (added after the first release: older databases get the columns here)
    $cols = array_column($pdo->query('PRAGMA table_info(players)')->fetchAll(), 'name');
    foreach (['total_stars', 'levels_done', 'stars_at', 'highest_level'] as $col) {
        if (in_array($col, $cols, true)) continue;
        try {
            $pdo->exec("ALTER TABLE players ADD COLUMN $col INTEGER NOT NULL DEFAULT 0");
        } catch (PDOException $e) {
            // another request added it at the same moment
        }
    }
    // scores.theme was added after the first release too
    $cols = array_column($pdo->query('PRAGMA table_info(scores)')->fetchAll(), 'name');
    if (!in_array('theme', $cols, true)) {
        try {
            $pdo->exec('ALTER TABLE scores ADD COLUMN theme TEXT');
        } catch (PDOException $e) {
            // another request added it at the same moment
        }
    }
    return $pdo;
}

// Most stars, then fastest, then fewest hints, then whoever got there first.
const ORDER = 'stars DESC, time_ms ASC, hints ASC, created ASC';

// ---------- player names: same filter as js/name-filter.js ----------
// (Works without the mbstring and intl PHP extensions; uses them if installed.)
function lower(string $s): string
{
    return function_exists('mb_strtolower') ? mb_strtolower($s, 'UTF-8') : strtolower($s);
}

/** The first $n characters (not bytes) of a UTF-8 string. */
function firstChars(string $s, int $n): string
{
    return preg_match('/^.{0,' . $n . '}/us', $s, $m) ? $m[0] : '';
}

function normaliseName(string $s): string
{
    $s = lower($s);
    if (class_exists('Normalizer')) {
        $s = (string) Normalizer::normalize($s, Normalizer::FORM_KD);
        $s = (string) preg_replace('/\p{Mn}+/u', '', $s); // accents
    }
    $s = strtr($s, ['4' => 'a', '@' => 'a', '3' => 'e', '1' => 'i', '!' => 'i', '0' => 'o', '5' => 's', '$' => 's', '7' => 't', '8' => 'b', '9' => 'g']);
    return (string) preg_replace('/(.)\1+/u', '$1', $s); // squeeze repeats
}

/** Blocked words from the game's own list (js/name-filter-data.js), loaded once. */
function blockedTerms(): array
{
    static $terms = null;
    if ($terms !== null) return $terms;
    $terms = ['words' => [], 'long' => []];
    $js = @file_get_contents(__DIR__ . '/../js/name-filter-data.js');
    if ($js === false || !preg_match("/BLOCKED_B64\s*=\s*'([^']*)'/", $js, $m)) return $terms;
    foreach (explode("\n", (string) base64_decode($m[1])) as $raw) {
        if ($raw === '') continue;
        $t = normaliseName($raw);
        $squashed = (string) preg_replace('/[^a-z]/', '', $t);
        if ($squashed === '') continue;
        $terms['words'][strpos($t, ' ') !== false ? $squashed : $t] = true;
        if (strlen($squashed) >= 5) $terms['long'][] = $squashed;
    }
    return $terms;
}

function nameBlocked(string $name): bool
{
    $terms = blockedTerms();
    $n = normaliseName($name);
    $squashed = (string) preg_replace('/[^a-z]/', '', $n);
    if ($squashed === '') return false;
    if (isset($terms['words'][$squashed])) return true;
    foreach (preg_split('/[^a-z]+/', $n) ?: [] as $token) {
        if ($token !== '' && isset($terms['words'][$token])) return true;
    }
    foreach ($terms['long'] as $t) {
        if (strpos($squashed, $t) !== false) return true;
    }
    return false;
}

function cleanName($name): string
{
    $name = is_string($name) ? $name : '';
    // control and invisible characters, including right-to-left overrides
    // (the zero-width joiner stays: emoji like 👨‍👩‍👧 need it)
    $name = (string) preg_replace('/(?!\x{200D})[\p{Cc}\p{Cf}\p{Co}\p{Cn}]/u', '', $name);
    $name = trim((string) preg_replace('/\s+/u', ' ', $name));
    $name = trim(firstChars($name, 12));
    // nothing visible left (only spaces, joiners or accents)
    if (!preg_match('/[^\p{Z}\p{M}\x{200D}]/u', $name)) return 'Player';
    return nameBlocked($name) ? 'Player' : $name;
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

$raw = file_get_contents('php://input', false, null, 0, 4096);
$in = json_decode((string) $raw, true);
if (!is_array($in)) fail(400, 'Bad request.');

$id = (string) ($in['id'] ?? '');
if (!preg_match('/^\d{10}$/', $id)) fail(400, 'Bad player ID.');
$level = (string) ($in['level'] ?? '');
$isLevel = preg_match('/^[1-9]\d{0,3}$/', $level) && (int) $level <= MAX_LEVEL;
$isDaily = preg_match('/^daily-(\d{4})-(\d\d)-(\d\d)$/', $level, $d) && checkdate((int) $d[2], (int) $d[3], (int) $d[1]);
$action = $in['action'] ?? '';
if ($action !== 'stars' && !$isLevel && !$isDaily) fail(400, 'Bad level.');

try {
    $secret = secret($DATA_DIR);
    $pdo = db($DATA_DIR);
    $me = hashOf($id, $secret);

    // Renamed since their last win? Viewing scores shows the new name straight
    // away (only writes if it changed).
    if ($action !== 'submit' && isset($in['name'])) {
        $name = cleanName($in['name']);
        $pdo->prepare('UPDATE players SET name = ?, updated = ? WHERE player = ? AND name <> ?')
            ->execute([$name, time(), $me, $name]);
    }

    if ($action === 'submit') {
        // a simple guard against floods: so many submits per address per 10 minutes
        $ip = hashOf('ip:' . ($_SERVER['REMOTE_ADDR'] ?? ''), $secret);
        $now = time();
        $pdo->prepare('DELETE FROM hits WHERE t < ?')->execute([$now - 600]);
        $count = $pdo->prepare('SELECT COUNT(*) FROM hits WHERE ip = ?');
        $count->execute([$ip]);
        if ((int) $count->fetchColumn() >= RATE_LIMIT) fail(429, 'Too many scores at once — try again later.');
        $pdo->prepare('INSERT INTO hits (ip, t) VALUES (?, ?)')->execute([$ip, $now]);

        $int = fn($k, $min, $max) => is_int($in[$k] ?? null) && $in[$k] >= $min && $in[$k] <= $max ? $in[$k] : null;
        $stars = $int('stars', 0, 12);
        $timeMs = $int('timeMs', 0, 30 * 24 * 3600 * 1000); // the game caps it at 30 days
        $hints = $int('hints', 0, 500);
        $bonus = $int('bonus', 0, 2000);
        if ($stars === null || $timeMs === null || $hints === null || $bonus === null) fail(400, 'Bad score.');
        $total = $int('totalStars', 0, 12 * MAX_LEVEL);
        $done = $int('levelsDone', 0, MAX_LEVEL);
        if ($total === null || $done === null || $total > 12 * $done) $total = $done = null; // ignored
        $highest = $int('highestLevel', 0, MAX_LEVEL);
        $theme = is_string($in['theme'] ?? null) && preg_match('/^\d\d$/', $in['theme']) ? $in['theme'] : null;
        if ($isDaily) {
            // a daily puzzle from the future isn't possible (a day of slack for time zones)
            if (strtotime(substr($level, 6)) > $now + 86400) fail(400, 'Bad level.');
        }

        $pdo->beginTransaction();
        $pdo->prepare('INSERT INTO players (player, name, updated) VALUES (?, ?, ?)
                       ON CONFLICT(player) DO UPDATE SET name = excluded.name, updated = excluded.updated')
            ->execute([$me, cleanName($in['name'] ?? ''), $now]);
        // The player's star total: the highest one any of their devices has sent
        // (a second device with less progress doesn't lower it). stars_at is
        // when it last went up, for ties: whoever got there first.
        if ($total !== null) {
            $pdo->prepare('UPDATE players SET total_stars = ?, levels_done = ?, stars_at = ?
                           WHERE player = ? AND (total_stars < ? OR (total_stars = ? AND levels_done < ?))')
                ->execute([$total, $done, $now, $me, $total, $total, $done]);
        }
        if ($highest !== null) {
            $pdo->prepare('UPDATE players SET highest_level = ? WHERE player = ? AND highest_level < ?')
                ->execute([$highest, $me, $highest]);
        }
        // added the first time; replaced only by a better result
        $pdo->prepare('INSERT INTO scores (level, player, stars, time_ms, hints, bonus, created, theme)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                       ON CONFLICT(level, player) DO UPDATE SET
                         stars = excluded.stars, time_ms = excluded.time_ms, hints = excluded.hints,
                         bonus = excluded.bonus, created = excluded.created, theme = excluded.theme
                       WHERE excluded.stars > scores.stars
                          OR (excluded.stars = scores.stars AND (excluded.time_ms < scores.time_ms
                              OR (excluded.time_ms = scores.time_ms AND excluded.hints < scores.hints)))')
            ->execute([$level, $me, $stars, $timeMs, $hints, $bonus, $now, $theme]);
        $pdo->commit();
        reply(200, ['ok' => true]);
    }

    if ($action === 'top') {
        // Everyone's score on this level, ranked; the top 10 are shown.
        $all = $pdo->prepare(
            'SELECT s.player, p.name, s.stars, s.time_ms, s.hints, s.bonus, s.created,
                    ROW_NUMBER() OVER (ORDER BY ' . ORDER . ') AS rank
             FROM scores s JOIN players p ON p.player = s.player
             WHERE s.level = ? ORDER BY rank'
        );
        $all->execute([$level]);
        $rows = $all->fetchAll();
        $row = fn($r) => [
            'rank' => (int) $r['rank'],
            'name' => $r['name'],
            'stars' => (int) $r['stars'],
            'timeMs' => (int) $r['time_ms'],
            'hints' => (int) $r['hints'],
            'bonus' => (int) $r['bonus'],
            'date' => gmdate('c', (int) $r['created']),
            'me' => $r['player'] === $me,
        ];
        $top = array_map($row, array_slice($rows, 0, 10));
        // this player's own score and rank, shown even when it's not in the top 10
        $mine = [];
        foreach ($rows as $r) {
            if ($r['player'] === $me) {
                $mine[] = $row($r);
                break;
            }
        }
        reply(200, ['top' => $top, 'mine' => $mine, 'players' => count($rows)]);
    }

    if ($action === 'stars') {
        // Most stars first; a tie goes to whoever got there first.
        $offset = $in['offset'] ?? 0;
        if (!is_int($offset) || $offset < 0 || $offset >= STARS_MAX) fail(400, 'Bad offset.');
        $all = $pdo->query(
            'SELECT player, name, total_stars AS total, levels_done AS levels, highest_level AS highest,
                    ROW_NUMBER() OVER (ORDER BY total_stars DESC, stars_at ASC) AS rank
             FROM players WHERE total_stars > 0 ORDER BY rank'
        )->fetchAll();
        $row = fn($r) => [
            'rank' => (int) $r['rank'],
            'name' => $r['name'],
            'stars' => (int) $r['total'],
            'levels' => (int) $r['levels'],
            'highest' => (int) $r['highest'],
            'me' => $r['player'] === $me,
        ];
        $page = array_slice($all, $offset, min(STARS_PAGE, STARS_MAX - $offset));
        $mine = [];
        foreach ($all as $r) {
            if ($r['player'] === $me) {
                $mine[] = $row($r);
                break;
            }
        }
        reply(200, ['top' => array_map($row, $page), 'mine' => $mine, 'players' => count($all)]);
    }

    fail(400, 'Unknown action.');
} catch (Throwable $e) {
    error_log('Lettersphere leaderboard: ' . $e->getMessage());
    fail(500, 'Leaderboard error.');
}
