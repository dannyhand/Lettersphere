<?php
// Lettersphere moderation: the server side of admin/ (the moderation page).
//
// Look up players (by name, or by the 10-digit player ID they read out from
// Options), see their scores and the cheat check's rejected scores, and:
//   rename  - their name becomes "Player"; sending the same name again keeps it
//             "Player" (a different, allowed name is fine)
//   hide    - left off every board and count (they still see their own scores);
//             "unhide" undoes it
//   delete scores - their leaderboard scores and star totals are removed
//             (Global Stats history stays)
//   delete player - everything the leaderboard has on them (a deletion request)
// Cloud saves (the Saves tab): find a player's save by their name and download
// it as a backup file, to send to a player who has lost their progress (they
// load it in Options, under Backup, with Import from file). Saves whose
// player switched cloud save off are listed too, for the 30 days they're kept
// (api/cloud-saves.php). Either kind can be deleted, for a deletion request.
// Feedback (the Feedback tab): what players wrote in Options, and the words and
// clues they reported. All the reports of one word are one thing on the list.
// What's done stays for a year (FEEDBACK_KEPT), and can be put back or deleted.
// Every action is written to the admin_log table and shown on the Log tab
// (of the Feedback tab's: only what's deleted).
//
// Sign-in: one password, stored as a hash in $DATA_DIR/admin-password. Set it
// (or change it, which signs everyone out) on the server with:
//   sudo -u www-data php /var/www/html/lettersphere/api/admin.php set-password
// Until it's set, the page says so and nothing can be done. Five wrong
// passwords from an address (or 20 from anywhere) in 15 minutes lock sign-in
// for the rest of those 15 minutes. A sign-in lasts until the browser closes
// (12 hours at most).
//
// Requests are POST with a JSON body, from the same site only:
//   { "action": "login", "password": "..." }   { "action": "logout" }
//   { "action": "status" }   -> { "signedIn": bool, "ready": bool, "feedback": 3 }
//        (feedback: how many things wait on the Feedback tab; only when signed in)
//   { "action": "players", "q": "name or ID", "offset": 0 }
//   { "action": "player", "ref": "<player>" }
//   { "action": "rename" | "hide" | "unhide" | "deleteScores" | "deletePlayer", "ref": "<player>" }
//   { "action": "rejected", "offset": 0 }   { "action": "log", "offset": 0 }
//   { "action": "events" }  -> every event, with how many players have had it,
//        and the server's date, time and time zone (events go by those)
//   { "action": "eventSave", "event": { "id"?: 1, "name", "starts", "ends",
//        "message", "icon", "freeHints", "rockets", "doubleHints", "doubleRockets",
//        "halfRockets", "halfRepairs", "theme" (an extra theme's id, or ""),
//        "themeChoice" } }  (no id: a new event)
//   { "action": "eventDelete", "id": 1 }
//   { "action": "words" }  -> the Words tab's changes: { "remove": [{ "word", "t" }], "add": [...] }
//   { "action": "wordsChange", "change": "remove" | "add", "words": ["..."] }
//        (one word, or an imported file's: added to that list, never replacing it)
//        -> what happened to each. A word can be on both lists: Removed wins.
//   { "action": "wordUndo", "change": "remove" | "add", "words": ["..."] }  take words off that list
//   { "action": "wordDefine", "words"?: ["..."] }  look added words up on Wiktionary, a few at a
//        time: the ones named, or else those not looked up yet
//        -> { "defined": [{ "word", "definition", "source", "title" }], "left", "error" }
//   { "action": "wordDefinition", "word": "...", "pos": "noun", "text": "..." }  a moderator's
//        own definition for an added word ("clear": true instead: back to Wiktionary's)
//   { "action": "saves", "q": "part of a name", "offset": 0 }  -> cloud saves, newest first:
//        { "saves": [{ "ref", "kind": "online" | "kept", "name", "level", "stars", "levels",
//          "dailies", "device", "saved", "removed"?, "until"? }], "more", "online", "kept" }
//   { "action": "saveExport", "ref": "<save>" }  -> { "file": "Danny 2026-12-23 16-41-07.json", "text": "<the backup file>" }
//   { "action": "saveDelete", "ref": "<save>" }
//   { "action": "feedback", "show": "open" | "done", "q": "", "offset": 0 }  -> what players sent,
//        newest first; q: a player ID, or part of a name, a word or a message
//        { "feedback": [{ "word", "answer": "level 12", "removed": bool, "sent": [{ "id", "t", "name",
//          "ref", "kind", "reason", "text", "level", "about": { "version", ... }, "done"? }] }],
//          "more", "waiting": 3, "all", "days" }
//        (all: how many are done, with "done"; a message from Options is a thing with an empty word)
//   { "action": "feedbackDone" | "feedbackOpen" | "feedbackDelete", "ids": [1, 2] }  -> { "waiting": 2 }
//        A save's "ref" is its kind, a colon, and the keyed hash of its cloud
//        code as the database keeps it (never the code itself).
// "ref" is the player's hashed ID as the database keeps it (never the ID itself).

declare(strict_types=1);

define('LETTERSPHERE_LIB', true);
require __DIR__ . '/leaderboard.php'; // $DATA_DIR, db(), secret(), hashOf(), cleanName(), sameName()
require __DIR__ . '/cloud-saves.php'; // cloudDb(), saveText(), saveFileName(), pruneKept(), KEPT_DAYS, KEPT_FOLDER

const ADMIN_HOURS = 12; // longest a sign-in lasts
const LOGIN_WINDOW = 900; // 15 minutes
const LOGIN_TRIES = 5; // wrong passwords per address per window
const LOGIN_TRIES_ALL = 20; // ... and from everywhere together
const PAGE = 30;
const IMPORT_MAX = 20000; // words in one import
const DEFINE_BATCH = 10; // added words looked up on Wiktionary per request (the page asks again for the rest)
// the parts of speech a moderator can give a definition
const DEF_POS = ['noun', 'proper noun', 'verb', 'adjective', 'adverb', 'interjection', 'pronoun', 'preposition',
                 'conjunction', 'phrase', 'word'];

// ---------- setting the password (on the server, from the command line) ----------
if (PHP_SAPI === 'cli') {
    if (($argv[1] ?? '') !== 'set-password') {
        fwrite(STDERR, "Usage: sudo -u www-data php admin.php set-password\n");
        exit(1);
    }
    // Ask for a line of text; in a terminal, what's typed isn't shown.
    $ask = function (string $prompt): string {
        fwrite(STDOUT, $prompt);
        $tty = stream_isatty(STDIN);
        if ($tty) shell_exec('stty -echo');
        $line = rtrim((string) fgets(STDIN), "\r\n");
        if ($tty) {
            shell_exec('stty echo');
            fwrite(STDOUT, "\n");
        }
        return $line;
    };
    $pw = $ask('New moderation password (12 characters or more): ');
    if (strlen($pw) < 12) {
        fwrite(STDERR, "Too short.\n");
        exit(1);
    }
    if ($ask('Again: ') !== $pw) {
        fwrite(STDERR, "They don't match.\n");
        exit(1);
    }
    $file = "$DATA_DIR/admin-password";
    if (@file_put_contents($file, password_hash($pw, PASSWORD_DEFAULT), LOCK_EX) === false) {
        fwrite(STDERR, "Can't write $file (run it as www-data: sudo -u www-data php admin.php set-password).\n");
        exit(1);
    }
    chmod($file, 0640);
    fwrite(STDOUT, "Saved. Anyone signed in has been signed out.\n");
    exit(0);
}

// ---------- requests ----------
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');
header('X-Frame-Options: DENY');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') fail(405, 'Use POST.');
// Only the moderation page on this same site: it sends this header, which
// another site's page can't send without permission (none is given here).
// With the SameSite=Strict cookie, a page elsewhere can't act as you.
if (($_SERVER['HTTP_X_LETTERSPHERE_ADMIN'] ?? '') !== '1') fail(403, 'Not allowed.');
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '') {
    $o = parse_url($origin);
    $host = ($o['host'] ?? '') . (isset($o['port']) ? ':' . $o['port'] : '');
    if (strcasecmp($host, $_SERVER['HTTP_HOST'] ?? '') !== 0) fail(403, 'Not allowed.');
}

$in = json_decode((string) file_get_contents('php://input', false, null, 0, 1 << 20), true);
if (!is_array($in)) fail(400, 'Bad request.');
$action = text($in['action'] ?? '');

/** The password hash, or '' if it hasn't been set yet. */
function passwordHash(string $dir): string
{
    return trim((string) @file_get_contents("$dir/admin-password"));
}

/**
 * The sign-in cookie's value for a time it runs out ($until), signed with the server's own $secret.
 * It changes if the password (its $hash) changes.
 */
function ticket(int $until, string $secret, string $hash): string
{
    return $until . '.' . hash_hmac('sha256', "admin|$until|$hash", $secret);
}

/** The folder the sign-in cookie belongs to (this script's: e.g. /lettersphere/api/), so each site keeps its own sign-in. */
function cookiePath(): string
{
    return rtrim(dirname($_SERVER['SCRIPT_NAME'] ?? '/'), '/') . '/';
}

/** Set the sign-in cookie to $value (a ticket), or delete it ('' signs out). */
function setTicket(string $value, int $until): void
{
    setcookie('lettersphere_admin', $value, [
        // until the browser closes (and $until on the server); signing out deletes it
        'expires' => $value === '' ? time() - 86400 : 0,
        'path' => cookiePath(),
        'secure' => ($_SERVER['HTTPS'] ?? '') !== '' && ($_SERVER['HTTPS'] ?? '') !== 'off',
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
}

/** Does this request carry a valid sign-in that hasn't run out (and was made with the current password)? */
function signedIn(string $secret, string $hash): bool
{
    if ($hash === '') return false;
    $c = (string) ($_COOKIE['lettersphere_admin'] ?? '');
    if (!preg_match('/^(\d{10})\.[0-9a-f]{64}$/', $c, $m) || (int) $m[1] < time()) return false;
    return hash_equals(ticket((int) $m[1], $secret, $hash), $c);
}

/** Write a moderation action to admin_log (the Log tab): what, which player (hashed ID, or null), their name then, and details. */
function logAction(PDO $pdo, string $action, ?string $player, ?string $name, string $detail = ''): void
{
    $pdo->prepare('INSERT INTO admin_log (t, action, player, name, detail) VALUES (?, ?, ?, ?, ?)')
        ->execute([time(), $action, $player, $name, $detail]);
}

/** A player as the list and the detail show them. */
function playerRow(array $r): array
{
    return [
        'ref' => $r['player'],
        'name' => $r['name'],
        'stars' => (int) $r['total_stars'],
        'levels' => (int) $r['levels_done'],
        'highest' => (int) $r['highest_level'],
        'scores' => (int) ($r['scores'] ?? 0),
        'rejected' => (int) ($r['rejected'] ?? 0),
        'seen' => gmdate('c', (int) ($r['seen'] ?? $r['updated'])),
        'hidden' => (bool) $r['hidden'],
        'removedNames' => removedNames($r['removed_name']),
        'device' => $r['device'], // the app or website they last played on ('' until they play again: v18)
    ];
}

const PLAYER_COLUMNS = "p.*,
    (SELECT COUNT(*) FROM scores s WHERE s.player = p.player) AS scores,
    (SELECT COUNT(*) FROM rejected r WHERE r.player = p.player) AS rejected,
    p.updated AS seen"; // (updated on every score sent, and on a new name)

/** The player row for a "ref" (the hashed ID the page was given); stops with 400/404 if it's bad or gone. */
function findPlayer(PDO $pdo, $ref): array
{
    if (!is_string($ref) || !preg_match('/^[0-9a-f]{64}$/', $ref)) fail(400, 'Bad player.');
    $q = $pdo->prepare('SELECT ' . PLAYER_COLUMNS . ' FROM players p WHERE p.player = ?');
    $q->execute([$ref]);
    $r = $q->fetch();
    if (!$r) fail(404, 'No such player (deleted?).');
    return $r;
}

/**
 * A cloud save as the Saves tab lists it. $kind: "online" (in use) or "kept"
 * (its player switched cloud save off; the copy goes KEPT_DAYS after
 * $removed). $summary: the small JSON the game sent with the save (the
 * player's name, level, stars...), which the page must treat as text from a
 * player.
 */
function saveRow(string $kind, string $code, string $summary, int $saved, ?int $removed): array
{
    $s = json_decode($summary, true);
    if (!is_array($s)) $s = [];
    $row = ['ref' => "$kind:$code", 'kind' => $kind, 'name' => (string) ($s['name'] ?? ''), 'device' => (string) ($s['device'] ?? ''),
            'saved' => gmdate('c', $saved)];
    foreach (['level', 'stars', 'levels', 'dailies'] as $k) $row[$k] = (int) ($s[$k] ?? 0);
    if ($removed !== null) {
        $row['removed'] = gmdate('c', $removed);
        $row['until'] = gmdate('c', $removed + KEPT_DAYS * 86400);
    }
    return $row;
}

/** A save's "ref" from the page, as [kind, keyed hash of its code]; stops with 400 if it isn't one. */
function saveRef($ref): array
{
    if (!is_string($ref) || !preg_match('/^(online|kept):([0-9a-f]{64})$/', $ref, $m)) fail(400, 'Bad save.');
    return [$m[1], $m[2]];
}

/** A list's paging offset from the request (0 if missing or silly). */
function offset($v): int
{
    return is_int($v) && $v >= 0 && $v <= 100000 ? $v : 0;
}

try {
    $secret = secret($DATA_DIR);
    $pdo = db($DATA_DIR);
    $hash = passwordHash($DATA_DIR);
    $now = time();

    if ($action === 'status') {
        $yes = signedIn($secret, $hash);
        reply(200, ['signedIn' => $yes, 'ready' => $hash !== ''] + ($yes ? ['feedback' => feedbackWaiting($pdo)] : []));
    }

    // Sign in: check the password (with the lockout for wrong ones) and set the cookie.
    if ($action === 'login') {
        if ($hash === '') fail(503, 'No password set yet: see the top of api/admin.php.');
        $ip = hashOf('admin-ip:' . clientAddress(), $secret);
        // The try is counted first, in one write transaction, and only then
        // is the password checked (which takes a while): tries sent at the
        // same moment queue up here, so they can't all slip under the limit,
        // and none fails with "database is locked". A right password takes
        // its own try off again.
        $pdo->exec('BEGIN IMMEDIATE');
        $pdo->prepare('DELETE FROM admin_hits WHERE t < ?')->execute([$now - LOGIN_WINDOW]);
        $mine = $pdo->prepare('SELECT COUNT(*) FROM admin_hits WHERE ip = ?');
        $mine->execute([$ip]);
        $tries = (int) $mine->fetchColumn();
        $mine->closeCursor();
        $q = $pdo->query('SELECT COUNT(*) FROM admin_hits');
        $all = (int) $q->fetchColumn();
        $q->closeCursor();
        if ($tries >= LOGIN_TRIES || $all >= LOGIN_TRIES_ALL) {
            $pdo->exec('ROLLBACK');
            fail(429, 'Too many wrong passwords. Try again in 15 minutes.');
        }
        $pdo->prepare('INSERT INTO admin_hits (ip, t) VALUES (?, ?)')->execute([$ip, $now]);
        $try = (int) $pdo->lastInsertId();
        $pdo->exec('COMMIT');
        $pw = $in['password'] ?? '';
        if (!is_string($pw) || !password_verify($pw, $hash)) {
            usleep(500000); // a little slower to guess
            fail(401, 'Wrong password.');
        }
        $pdo->prepare('DELETE FROM admin_hits WHERE rowid = ?')->execute([$try]);
        $until = $now + ADMIN_HOURS * 3600;
        setTicket(ticket($until, $secret, $hash), $until);
        logAction($pdo, 'sign in', null, null);
        reply(200, ['ok' => true]);
    }

    // Sign out: the cookie is deleted.
    if ($action === 'logout') {
        setTicket('', 0);
        reply(200, ['ok' => true]);
    }

    // everything else needs a sign-in
    if (!signedIn($secret, $hash)) fail(401, 'Signed out.');

    // The Players tab: a page of players, newest activity first, or a search by name or 10-digit ID.
    if ($action === 'players') {
        // a name (part of it), a 10-digit player ID, or nothing: most recent first
        $q = trim(text($in['q'] ?? ''));
        $off = offset($in['offset'] ?? 0);
        $sql = 'SELECT ' . PLAYER_COLUMNS . ' FROM players p';
        $args = [];
        if (preg_match('/^\d{10}$/', $q)) {
            $sql .= ' WHERE p.player = ?';
            $args[] = hashOf($q, $secret);
        } elseif ($q !== '') {
            // case-insensitive for ASCII; LIKE's own wildcards are taken literally
            $sql .= " WHERE p.name LIKE ? ESCAPE '\\' OR p.removed_name LIKE ? ESCAPE '\\'";
            $like = '%' . addcslashes($q, '%_\\') . '%';
            $args = [$like, $like];
        }
        $sql .= ' ORDER BY seen DESC LIMIT ' . (PAGE + 1) . " OFFSET $off";
        $st = $pdo->prepare($sql);
        $st->execute($args);
        $rows = $st->fetchAll();
        reply(200, ['players' => array_map('playerRow', array_slice($rows, 0, PAGE)), 'more' => count($rows) > PAGE,
                    'total' => (int) $pdo->query('SELECT COUNT(*) FROM players')->fetchColumn()]);
    }

    // One player's page: their scores, recent plays, rejected scores and what's been done to them.
    if ($action === 'player') {
        $p = findPlayer($pdo, $in['ref'] ?? null);
        $q = $pdo->prepare('SELECT t, level, stars, hints, free_hints, first FROM plays WHERE player = ? ORDER BY t DESC LIMIT 40');
        $q->execute([$p['player']]);
        $plays = array_map(fn($r) => ['t' => gmdate('c', (int) $r['t']), 'level' => $r['level'], 'stars' => (int) $r['stars'],
            'hints' => (int) $r['hints'] + (int) $r['free_hints'], 'first' => (bool) $r['first']], $q->fetchAll());
        // their scores on the board, with times (plays doesn't keep times), newest first
        $q = $pdo->prepare('SELECT level, stars, time_ms, hints, created FROM scores WHERE player = ?
                            ORDER BY created DESC LIMIT 40');
        $q->execute([$p['player']]);
        $best = array_map(fn($r) => ['level' => $r['level'], 'stars' => (int) $r['stars'], 'timeMs' => (int) $r['time_ms'],
            'hints' => (int) $r['hints'], 't' => gmdate('c', (int) $r['created'])], $q->fetchAll());
        $q = $pdo->prepare('SELECT t, level, name, stars, time_ms, hints, reason FROM rejected WHERE player = ? ORDER BY t DESC LIMIT 40');
        $q->execute([$p['player']]);
        $rejected = array_map(fn($r) => ['t' => gmdate('c', (int) $r['t']), 'level' => $r['level'], 'name' => $r['name'],
            'stars' => (int) $r['stars'], 'timeMs' => (int) $r['time_ms'], 'hints' => (int) $r['hints'], 'reason' => $r['reason']],
            $q->fetchAll());
        $q = $pdo->prepare('SELECT t, action, detail FROM admin_log WHERE player = ? ORDER BY t DESC LIMIT 20');
        $q->execute([$p['player']]);
        $log = array_map(fn($r) => ['t' => gmdate('c', (int) $r['t']), 'action' => $r['action'], 'detail' => $r['detail']],
            $q->fetchAll());
        reply(200, ['player' => playerRow($p), 'plays' => $plays, 'best' => $best, 'rejected' => $rejected, 'log' => $log]);
    }

    if (in_array($action, ['rename', 'hide', 'unhide', 'deleteScores', 'deletePlayer'], true)) {
        $p = findPlayer($pdo, $in['ref'] ?? null);
        $me = $p['player'];
        if ($action === 'rename' && sameName($p['name'], 'Player')) fail(400, 'Already called Player.');
        $pdo->exec('BEGIN IMMEDIATE');
        if ($action === 'rename') {
            // every name taken away is kept (one per line; names have no line breaks), the newest last
            $removed = array_slice(array_merge(removedNames($p['removed_name']), [$p['name']]), -20);
            $pdo->prepare("UPDATE players SET name = 'Player', removed_name = ? WHERE player = ?")
                ->execute([implode("\n", $removed), $me]);
            logAction($pdo, 'rename', $me, $p['name'], 'to Player');
        } elseif ($action === 'hide' || $action === 'unhide') {
            $pdo->prepare('UPDATE players SET hidden = ? WHERE player = ?')->execute([(int) ($action === 'hide'), $me]);
            logAction($pdo, $action, $me, $p['name']);
        } else {
            foreach (['scores', 'period_scores', 'period_stars'] as $t) {
                $pdo->prepare("DELETE FROM $t WHERE player = ?")->execute([$me]);
            }
            if ($action === 'deleteScores') {
                $pdo->prepare('UPDATE players SET total_stars = 0, levels_done = 0, highest_level = 0, stars_at = 0 WHERE player = ?')
                    ->execute([$me]);
                logAction($pdo, 'delete scores', $me, $p['name'], "{$p['scores']} scores, {$p['total_stars']} stars");
            } else {
                // their plays come out of Global Stats' day totals too
                $q = $pdo->prepare("SELECT t / 86400 * 86400 AS day, COALESCE(theme, '') AS theme, COUNT(*) AS n,
                                           SUM(first) AS b, SUM(hints) AS h, SUM(free_hints) AS f, SUM(token) AS k, SUM(free_hints_found) AS ff,
                                           SUM(rockets_found) AS rf, SUM(rockets_bought) AS rb, SUM(rockets_used) AS ru, SUM(mega_rockets_used) AS rm
                                    FROM plays WHERE player = ? GROUP BY 1, 2");
                $q->execute([$me]);
                $less = $pdo->prepare('UPDATE play_days SET scores = scores - ?, beaten = beaten - ?, hints = hints - ?,
                                         free_hints = free_hints - ?, tokens = tokens - ?, free_hints_found = free_hints_found - ?,
                                         rockets_found = rockets_found - ?,
                                         rockets_bought = rockets_bought - ?, rockets_used = rockets_used - ?, mega_rockets_used = mega_rockets_used - ?
                                         WHERE day = ? AND theme = ?');
                foreach ($q->fetchAll() as $d) {
                    $less->execute([$d['n'], $d['b'], $d['h'], $d['f'], $d['k'], $d['ff'], $d['rf'], $d['rb'], $d['ru'], $d['rm'],
                                    $d['day'], $d['theme']]);
                }
                $pdo->exec('DELETE FROM play_days WHERE scores <= 0');
                // and out of Theme Stats (the plays that say who chose the theme)
                $q = $pdo->prepare("SELECT t / 86400 * 86400 AS day, CASE WHEN shuffled = 1 THEN 'shuffle' ELSE theme END AS k,
                                           COUNT(*) AS n FROM plays
                                    WHERE player = ? AND (shuffled = 1 OR (shuffled = 0 AND theme IS NOT NULL)) GROUP BY 1, 2");
                $q->execute([$me]);
                $less = $pdo->prepare('UPDATE theme_days SET scores = scores - ? WHERE day = ? AND theme = ?');
                foreach ($q->fetchAll() as $d) $less->execute([$d['n'], $d['day'], $d['k']]);
                $pdo->exec('DELETE FROM theme_days WHERE scores <= 0');
                foreach (['plays', 'rejected', 'event_claims', 'feedback', 'players'] as $t) {
                    $pdo->prepare("DELETE FROM $t WHERE player = ?")->execute([$me]);
                }
                // the log keeps that it happened, not who it was
                $pdo->prepare('UPDATE admin_log SET player = NULL, name = NULL WHERE player = ?')->execute([$me]);
                logAction($pdo, 'delete player', null, null, "{$p['scores']} scores");
            }
            @unlink("$DATA_DIR/global-stats.json"); // Global Stats counts again on its next look
        }
        $pdo->exec('COMMIT');
        reply(200, ['ok' => true]);
    }

    // The Rejected tab: scores the cheat check turned away, newest first.
    if ($action === 'rejected') {
        $off = offset($in['offset'] ?? 0);
        $q = $pdo->query('SELECT r.t, r.level, r.name, r.stars, r.time_ms, r.hints, r.reason, r.player,
                                 p.name AS now_name, p.hidden FROM rejected r LEFT JOIN players p ON p.player = r.player
                          ORDER BY r.t DESC LIMIT ' . (PAGE + 1) . " OFFSET $off");
        $rows = $q->fetchAll();
        $out = array_map(fn($r) => ['t' => gmdate('c', (int) $r['t']), 'level' => $r['level'], 'name' => $r['name'],
            'stars' => (int) $r['stars'], 'timeMs' => (int) $r['time_ms'], 'hints' => (int) $r['hints'], 'reason' => $r['reason'],
            // the player, if they have scores on the board (a rejected score alone doesn't make a player)
            'ref' => $r['now_name'] !== null ? $r['player'] : null, 'nowName' => $r['now_name'], 'hidden' => (bool) $r['hidden']],
            array_slice($rows, 0, PAGE));
        reply(200, ['rejected' => $out, 'more' => count($rows) > PAGE]);
    }

    // The Events tab's list (every event not deleted), the icons and themes to pick from, and the server's clock.
    if ($action === 'events') {
        $rows = $pdo->query('SELECT e.*, (SELECT COUNT(*) FROM event_claims c WHERE c.event = e.id) AS claims
                             FROM events e WHERE e.deleted = 0 ORDER BY e.starts DESC, e.id DESC')->fetchAll();
        $today = eventToday();
        reply(200, [
            'events' => array_map(fn($e) => ['id' => (int) $e['id'], 'name' => $e['name'], 'starts' => $e['starts'],
                'ends' => $e['ends'], 'message' => $e['message'], 'icon' => $e['icon'],
                'freeHints' => (int) $e['free_hints'], 'rockets' => (int) $e['rockets'], 'claims' => (int) $e['claims'],
                'state' => $e['ends'] < $today ? 'ended' : ($e['starts'] > $today ? 'upcoming' : 'on')]
                + array_diff_key(gameEvent($e), ['id' => 0, 'message' => 0, 'icon' => 0, 'ends' => 0]), $rows),
            'icons' => EVENT_ICONS,
            'themes' => premiumThemes(),
            'server' => ['today' => $today, 'time' => date('H:i'), 'zone' => date_default_timezone_get()],
            'limits' => ['message' => EVENT_MESSAGE_MAX, 'freeHints' => EVENT_HINTS_MAX, 'rockets' => EVENT_ROCKETS_MAX],
        ]);
    }

    // Add an event, or change one (with its id). Checked here: the page's own checks can be got round.
    if ($action === 'eventSave') {
        $e = $in['event'] ?? null;
        if (!is_array($e)) fail(400, 'Bad event.');
        // a date from the form (YYYY-MM-DD), if it's a real one; else null
        $date = function ($v) {
            return is_string($v) && preg_match('/^(\d{4})-(\d\d)-(\d\d)$/', $v, $m) && checkdate((int) $m[2], (int) $m[3], (int) $m[1]) ? $v : null;
        };
        $name = trim(preg_replace('/\s+/u', ' ', text($e['name'] ?? '')));
        $message = trim(str_replace("\r", '', text($e['message'] ?? '')));
        $message = preg_replace("/\n{3,}/", "\n\n", $message); // at most one empty line in a row
        $starts = $date($e['starts'] ?? null);
        $ends = $date($e['ends'] ?? null);
        $icon = $e['icon'] ?? '';
        $hints = $e['freeHints'] ?? null;
        $rockets = $e['rockets'] ?? null;
        if ($name === '' || chars($name) > 60) fail(400, 'Give it a name (60 characters at most).');
        if (!$starts || !$ends) fail(400, 'Pick a start and an end date.');
        if ($ends < $starts) fail(400, 'The end date is before the start date.');
        if ($message === '' || chars($message) > EVENT_MESSAGE_MAX) fail(400, 'Write a message (' . EVENT_MESSAGE_MAX . ' characters at most).');
        if (!in_array($icon, EVENT_ICONS, true)) fail(400, 'Pick an icon.');
        if (!is_int($hints) || $hints < 0 || $hints > EVENT_HINTS_MAX) fail(400, 'Free hints: 0 to ' . EVENT_HINTS_MAX . '.');
        if (!is_int($rockets) || $rockets < 0 || $rockets > EVENT_ROCKETS_MAX) fail(400, 'Rockets: 0 to ' . EVENT_ROCKETS_MAX . '.');
        $flags = [];
        foreach (EVENT_BOOSTS as $key => $col) $flags[$col] = ($e[$key] ?? false) === true ? 1 : 0;
        $theme = $e['theme'] ?? '';
        if (!is_string($theme) || ($theme !== '' && !isset(premiumThemes()[$theme]))) fail(400, 'Pick a theme from the list.');
        $flags['theme_choice'] = ($e['themeChoice'] ?? false) === true ? 1 : 0;
        $what = "$starts to $ends: $hints free hints, $rockets rockets"
            . implode('', array_map(fn($k) => $flags[EVENT_BOOSTS[$k]] ? ", $k" : '', array_keys(EVENT_BOOSTS)))
            . ($theme !== '' ? ", theme $theme" : '') . ($flags['theme_choice'] ? ', a free theme of their choice' : '');
        $id = $e['id'] ?? null;
        if ($id === null) {
            $pdo->prepare('INSERT INTO events (name, starts, ends, message, icon, free_hints, rockets, created, double_hints,
                           double_rockets, half_rockets, half_repairs, theme, theme_choice) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
                ->execute([$name, $starts, $ends, $message, $icon, $hints, $rockets, $now, $flags['double_hints'],
                    $flags['double_rockets'], $flags['half_rockets'], $flags['half_repairs'], $theme, $flags['theme_choice']]);
            $id = (int) $pdo->lastInsertId();
            logAction($pdo, 'add event', null, $name, $what);
        } else {
            if (!is_int($id)) fail(400, 'Bad event.');
            $q = $pdo->prepare('UPDATE events SET name = ?, starts = ?, ends = ?, message = ?, icon = ?, free_hints = ?, rockets = ?,
                                double_hints = ?, double_rockets = ?, half_rockets = ?, half_repairs = ?, theme = ?, theme_choice = ?
                                WHERE id = ? AND deleted = 0');
            $q->execute([$name, $starts, $ends, $message, $icon, $hints, $rockets, $flags['double_hints'], $flags['double_rockets'],
                $flags['half_rockets'], $flags['half_repairs'], $theme, $flags['theme_choice'], $id]);
            if ($q->rowCount() === 0) fail(404, 'No such event (deleted?).');
            logAction($pdo, 'edit event', null, $name, $what);
        }
        reply(200, ['ok' => true, 'id' => $id]);
    }

    // Delete an event (kept, marked deleted).
    if ($action === 'eventDelete') {
        $id = $in['id'] ?? null;
        if (!is_int($id)) fail(400, 'Bad event.');
        $q = $pdo->prepare('SELECT name FROM events WHERE id = ? AND deleted = 0');
        $q->execute([$id]);
        $name = $q->fetchColumn();
        $q->closeCursor();
        if ($name === false) fail(404, 'No such event (deleted?).');
        // kept (marked deleted) with its claims, so the log and Christmas's "only into an empty list" hold
        $pdo->prepare('UPDATE events SET deleted = 1 WHERE id = ?')->execute([$id]);
        logAction($pdo, 'delete event', null, $name);
        reply(200, ['ok' => true]);
    }

    // The Words tab's two lists.
    if ($action === 'words') {
        $out = ['remove' => [], 'add' => []];
        foreach ($pdo->query('SELECT word, change, t, definition, def_source, def_title FROM word_changes ORDER BY word') as $r) {
            $row = ['word' => $r['word'], 't' => gmdate('c', (int) $r['t'])];
            // an added word's definition: the meanings, where they came from, and the Wiktionary page
            if ($r['change'] === 'add')
                $row += ['definition' => json_decode((string) $r['definition'], true) ?: [], 'source' => $r['def_source'],
                         'title' => $r['def_title']];
            $out[$r['change']][] = $row;
        }
        $out['localCopy'] = localDefinitionsInfo(); // the server's copy of Wiktionary (null: not installed)
        reply(200, $out);
    }

    if ($action === 'wordDefine') {
        // Look up added words on Wiktionary, DEFINE_BATCH at a time: the ones
        // not looked up yet, or the ones named (to look them up again). The
        // page asks again while `left` isn't 0. A moderator's own definition
        // isn't replaced.
        $named = $in['words'] ?? null;
        if ($named !== null && (!is_array($named) || count($named) > DEFINE_BATCH)) fail(400, 'Bad request.');
        if ($named) {
            $named = array_values(array_filter($named, fn($w) => is_string($w) && preg_match('/^[a-z]{1,20}$/', $w)));
            $q = $pdo->prepare("SELECT word FROM word_changes WHERE change = 'add' AND def_source != 'moderator' AND word IN ("
                . implode(',', array_fill(0, max(1, count($named)), '?')) . ')');
            $q->execute($named ?: ['']);
        } else {
            $q = $pdo->query("SELECT word FROM word_changes WHERE change = 'add' AND def_source = '' ORDER BY t, word LIMIT " . DEFINE_BATCH);
        }
        $save = $pdo->prepare("UPDATE word_changes SET definition = ?, def_source = ?, def_title = ? WHERE word = ? AND change = 'add'");
        $defined = [];
        $failed = [];
        $error = '';
        $offline = false; // Wiktionary's website unreachable: only the server's copy for the rest
        foreach ($q->fetchAll(PDO::FETCH_COLUMN) as $w) {
            $status = 0;
            $found = $offline ? localLookup($w) : wiktionaryLookup($w, $status);
            if ($found === null) { // (nothing saved: it's tried again next time)
                // the website unreachable, or asking us to slow down: no more website lookups this time
                if ($offline || $status === 0 || $status === 429) {
                    $offline = true;
                    $error = "Wiktionary's website can't be reached right now. Try again later.";
                    continue;
                }
                $failed[] = $w; // an error for this word only: on to the next
                continue;
            }
            $list = $found['definition'];
            $save->execute([$list ? json_encode($list, JSON_UNESCAPED_UNICODE) : '', $list ? 'wiktionary' : 'none', $found['title'], $w]);
            $defined[] = ['word' => $w, 'definition' => $list, 'source' => $list ? 'wiktionary' : 'none', 'title' => $found['title']];
        }
        if ($failed && !$error)
            $error = 'Wiktionary gave an error for: ' . implode(', ', $failed) . '. Try them again later.';
        $left = (int) $pdo->query("SELECT COUNT(*) FROM word_changes WHERE change = 'add' AND def_source = ''")->fetchColumn();
        reply(200, ['defined' => $defined, 'left' => $left, 'error' => $error]);
    }

    if ($action === 'wordDefinition') {
        // A moderator's own definition for an added word (when Wiktionary has
        // none, or a better one), or `clear` to go back to Wiktionary's.
        $w = $in['word'] ?? '';
        if (!is_string($w) || !preg_match('/^[a-z]{1,20}$/', $w)) fail(400, 'Bad word.');
        $have = $pdo->prepare("SELECT 1 FROM word_changes WHERE word = ? AND change = 'add'");
        $have->execute([$w]);
        if (!$have->fetchColumn()) fail(400, "“{$w}” isn't on the Added list.");
        $save = $pdo->prepare("UPDATE word_changes SET definition = ?, def_source = ?, def_title = ? WHERE word = ? AND change = 'add'");
        if (!empty($in['clear'])) {
            $save->execute(['', '', '', $w]); // looked up again by the next wordDefine
            logAction($pdo, 'clear definition', null, null, $w);
            reply(200, ['ok' => true]);
        }
        $pos = $in['pos'] ?? '';
        $text = plainText(is_string($in['text'] ?? null) ? $in['text'] : '');
        if (!in_array($pos, DEF_POS, true)) fail(400, 'Pick a part of speech.');
        if ($text === '') fail(400, 'Type the meaning.');
        if (chars($text) > DEF_LEN) fail(400, 'The meaning can be ' . DEF_LEN . ' characters at most.');
        $save->execute([json_encode(["$pos|$text"], JSON_UNESCAPED_UNICODE), 'moderator', '', $w]);
        logAction($pdo, 'define word', null, null, "$w: $text");
        reply(200, ['ok' => true]);
    }

    if ($action === 'wordsChange') {
        // Put words on the Removed or Added list: one typed in, or a whole
        // imported file (added to the list, never replacing it). The two lists
        // are separate; a word on both is removed (js/dictionary.js does the same).
        $change = $in['change'] ?? '';
        $words = $in['words'] ?? null;
        if (!in_array($change, ['remove', 'add'], true) || !is_array($words)) fail(400, 'Bad request.');
        if (count($words) > IMPORT_MAX) fail(400, 'Too many words at once (' . number_format(IMPORT_MAX) . ' at most).');
        $now = time();
        $done = $already = $stock = $putBack = $blocked = $invalid = $notListed = $answers = [];
        $pdo->exec('BEGIN IMMEDIATE');
        $have = ['remove' => [], 'add' => []];
        foreach ($pdo->query('SELECT word, change FROM word_changes') as $r) $have[$r['change']][$r['word']] = true;
        $put = $pdo->prepare('INSERT OR IGNORE INTO word_changes (word, change, t) VALUES (?, ?, ?)');
        foreach ($words as $w) {
            $w = is_string($w) ? strtolower(trim($w)) : '';
            if (!preg_match('/^[a-z]{' . WORD_MIN . ',' . WORD_MAX . '}$/', $w)) {
                if ($w !== '' && count($invalid) < 50 && !in_array($w, $invalid, true)) $invalid[] = firstChars($w, 20);
                continue;
            }
            if (isset($have[$change][$w])) { // (on the list already, or twice in one file)
                if (!isset($done[$w])) $already[$w] = true;
                continue;
            }
            if ($change === 'remove') {
                if (!stockWord($w) && !isset($have['add'][$w])) { $notListed[$w] = true; continue; }
                $where = answerAt($w);
                if ($where !== null) { $answers[$w] = "$w ($where)"; continue; }
            } else {
                if (stockWord($w)) { // (in the word list as released: it needs taking off Removed, if anything)
                    if (isset($have['remove'][$w])) $putBack[$w] = true;
                    else $stock[$w] = true;
                    continue;
                }
                if (isset($have['remove'][$w])) $blocked[] = $w; // on Removed too: stays out
            }
            $put->execute([$w, $change, $now]);
            $have[$change][$w] = true;
            $done[$w] = true;
        }
        if ($done) {
            $list = array_keys($done);
            $detail = count($list) . ' word' . (count($list) === 1 ? '' : 's') . ': ' . implode(', ', array_slice($list, 0, 20))
                . (count($list) > 20 ? ', …' : '');
            logAction($pdo, $change === 'remove' ? 'remove words' : 'add words', null, null, $detail);
        }
        $pdo->exec('COMMIT');
        reply(200, ['done' => array_keys($done), 'already' => array_keys($already), 'stock' => array_keys($stock), 'putBack' => array_keys($putBack),
            'blocked' => $blocked, 'invalid' => $invalid, 'notListed' => array_keys($notListed),
            'answers' => array_values($answers)]);
    }

    if ($action === 'wordUndo') {
        // Take words off the Removed or Added list: one, or several picked at once
        $change = $in['change'] ?? '';
        $words = $in['words'] ?? null;
        if (!in_array($change, ['remove', 'add'], true) || !is_array($words) || !$words || count($words) > IMPORT_MAX)
            fail(400, 'Bad request.');
        $pdo->exec('BEGIN IMMEDIATE');
        $drop = $pdo->prepare('DELETE FROM word_changes WHERE word = ? AND change = ?');
        $gone = [];
        foreach (array_unique($words) as $w) {
            if (!is_string($w) || !preg_match('/^[a-z]{1,20}$/', $w)) continue;
            $drop->execute([$w, $change]);
            if ($drop->rowCount()) $gone[] = $w; // (not there: taken off already)
        }
        if ($gone) logAction($pdo, $change === 'remove' ? 'put words back' : 'take added words out', null, null,
            count($gone) . ' word' . (count($gone) === 1 ? '' : 's') . ': ' . implode(', ', array_slice($gone, 0, 20))
            . (count($gone) > 20 ? ', …' : ''));
        $pdo->exec('COMMIT');
        reply(200, ['undone' => count($gone)]);
    }

    // The Saves tab: cloud saves, in use and kept after being switched off,
    // newest first; or only those whose player name has `q` in it.
    if ($action === 'saves') {
        $cloud = cloudDb($DATA_DIR);
        $cloud->exec('BEGIN IMMEDIATE');
        pruneKept($cloud, $DATA_DIR, $now); // (so nothing past its 30 days is listed)
        $cloud->exec('COMMIT');
        $rows = [];
        foreach ($cloud->query('SELECT code, summary, updated FROM saves') as $r) {
            $rows[] = saveRow('online', $r['code'], $r['summary'], (int) $r['updated'], null);
        }
        $online = count($rows);
        foreach ($cloud->query('SELECT code, summary, saved, removed FROM kept') as $r) {
            $rows[] = saveRow('kept', $r['code'], $r['summary'], (int) $r['saved'], (int) $r['removed']);
        }
        $kept = count($rows) - $online;
        // (names are looked through here, not by the database: they're inside each save's summary)
        $q = trim(text($in['q'] ?? ''));
        if ($q !== '') {
            // is what was asked for in this name?
            $has = fn(string $name) => function_exists('mb_stripos') ? mb_stripos($name, $q) !== false : stripos($name, $q) !== false;
            $rows = array_values(array_filter($rows, fn($r) => $has($r['name'])));
        }
        // newest first: by when it was switched off, or last saved
        usort($rows, fn($a, $b) => strcmp($b['removed'] ?? $b['saved'], $a['removed'] ?? $a['saved']));
        $off = offset($in['offset'] ?? 0);
        reply(200, ['saves' => array_slice($rows, $off, PAGE), 'more' => count($rows) > $off + PAGE,
                    'online' => $online, 'kept' => $kept, 'days' => KEPT_DAYS]);
    }

    // One save as a backup file (its name and its text), for the page to
    // download: an online save unpacked, or a kept copy's own file.
    if ($action === 'saveExport') {
        [$kind, $code] = saveRef($in['ref'] ?? null);
        $cloud = cloudDb($DATA_DIR);
        if ($kind === 'online') {
            $q = $cloud->prepare('SELECT data, enc, summary, updated FROM saves WHERE code = ?');
            $q->execute([$code]);
            $row = $q->fetch();
            if (!$row) fail(404, 'No such save (switched off, or deleted?).');
            $text = saveText((string) $row['data'], (string) $row['enc']);
            if ($text === null) fail(500, "That save can't be unpacked on the server.");
            $s = json_decode((string) $row['summary'], true);
            $name = is_array($s) ? (string) ($s['name'] ?? '') : '';
            $file = saveFileName($name, (int) $row['updated']);
        } else {
            $q = $cloud->prepare('SELECT file, summary FROM kept WHERE code = ?');
            $q->execute([$code]);
            $row = $q->fetch();
            if (!$row) fail(404, 'No such save (its 30 days are up, or deleted?).');
            $file = basename((string) $row['file']);
            $text = @file_get_contents("$DATA_DIR/" . KEPT_FOLDER . "/$file");
            if (!is_string($text) || $text === '') fail(404, "That save's file is gone from the server.");
            $s = json_decode((string) $row['summary'], true);
            $name = is_array($s) ? (string) ($s['name'] ?? '') : '';
        }
        logAction($pdo, 'export save', null, $name, $kind === 'kept' ? "kept copy, $file" : "online save, $file");
        reply(200, ['file' => $file, 'text' => $text]);
    }

    // Delete a save for good (a deletion request): an online one from the
    // database (no copy is kept), or a kept copy's file.
    if ($action === 'saveDelete') {
        [$kind, $code] = saveRef($in['ref'] ?? null);
        $cloud = cloudDb($DATA_DIR);
        $cloud->exec('BEGIN IMMEDIATE');
        $q = $cloud->prepare($kind === 'online' ? 'SELECT summary FROM saves WHERE code = ?' : 'SELECT summary, file FROM kept WHERE code = ?');
        $q->execute([$code]);
        $row = $q->fetch();
        $q->closeCursor();
        if (!$row) {
            $cloud->exec('ROLLBACK');
            fail(404, 'No such save (already gone?).');
        }
        if ($kind === 'kept') @unlink("$DATA_DIR/" . KEPT_FOLDER . '/' . basename((string) $row['file']));
        $cloud->prepare($kind === 'online' ? 'DELETE FROM saves WHERE code = ?' : 'DELETE FROM kept WHERE code = ?')->execute([$code]);
        $cloud->exec('COMMIT');
        $s = json_decode((string) $row['summary'], true);
        logAction($pdo, 'delete save', null, is_array($s) ? (string) ($s['name'] ?? '') : '', $kind === 'kept' ? 'kept copy' : 'online save');
        reply(200, ['ok' => true]);
    }

    // The Feedback tab: messages, and words with everybody's reports of them,
    // newest first (or the last ones done).
    if ($action === 'feedback') {
        $done = ($in['show'] ?? '') === 'done';
        $off = offset($in['offset'] ?? 0);
        $q = trim(text($in['q'] ?? ''));
        $pdo->exec('BEGIN IMMEDIATE');
        pruneFeedback($pdo, $now);
        $pdo->exec('COMMIT');
        // one thing on the list: a message (by its number), or all the reports of a word
        $thing = "CASE WHEN f.word = '' THEN CAST(f.id AS TEXT) ELSE f.word END";
        $where = $done ? 'f.done > 0' : 'f.done = 0';
        $args = [];
        if (preg_match('/^\d{10}$/', $q)) {
            $where .= ' AND f.player = ?';
            $args[] = hashOf($q, $secret);
        } elseif ($q !== '') {
            $where .= " AND (f.name LIKE ? ESCAPE '\\' OR f.word LIKE ? ESCAPE '\\' OR f.message LIKE ? ESCAPE '\\')";
            $like = '%' . addcslashes($q, '%_\\') . '%';
            $args = [$like, $like, $like];
        }
        $st = $pdo->prepare("SELECT $thing AS thing FROM feedback f WHERE $where GROUP BY thing
                             ORDER BY MAX(" . ($done ? 'f.done' : 'f.t') . ') DESC, MAX(f.id) DESC LIMIT ' . (PAGE + 1) . " OFFSET $off");
        $st->execute($args);
        $things = $st->fetchAll(PDO::FETCH_COLUMN);
        $removed = $pdo->prepare("SELECT 1 FROM word_changes WHERE word = ? AND change = 'remove'");
        $sent = $pdo->prepare('SELECT f.*, p.player AS known FROM feedback f LEFT JOIN players p ON p.player = f.player
                               WHERE ' . ($done ? 'f.done > 0' : 'f.done = 0') . ' AND ' . $thing . ' = ? ORDER BY f.t DESC, f.id DESC LIMIT 100');
        $out = [];
        foreach (array_slice($things, 0, PAGE) as $t) {
            $sent->execute([$t]);
            $rows = $sent->fetchAll();
            $word = $rows[0]['word'] ?? '';
            $one = ['word' => $word, 'sent' => array_map(fn($r) => ['id' => (int) $r['id'], 't' => gmdate('c', (int) $r['t']), 'name' => $r['name'],
                // the player, if the leaderboard knows them (someone who only wrote isn't a player there)
                'ref' => $r['known'], 'kind' => $r['kind'], 'reason' => $r['reason'], 'text' => $r['message'], 'level' => $r['level'],
                'about' => (object) (json_decode((string) $r['about'], true) ?: [])]
                + ($done ? ['done' => gmdate('c', (int) $r['done'])] : []), $rows)];
            if ($word !== '') {
                $removed->execute([$word]);
                $one += ['answer' => answerAt($word), 'removed' => $removed->fetchColumn() !== false];
                $removed->closeCursor();
            }
            $out[] = $one;
        }
        $all = $done ? (int) $pdo->query("SELECT COUNT(DISTINCT $thing) FROM feedback f WHERE f.done > 0")->fetchColumn() : 0;
        reply(200, ['feedback' => $out, 'more' => count($things) > PAGE, 'waiting' => feedbackWaiting($pdo), 'all' => $all, 'days' => FEEDBACK_KEPT]);
    }

    // Mark feedback as done, put it back on the list, or delete it for good.
    if (in_array($action, ['feedbackDone', 'feedbackOpen', 'feedbackDelete'], true)) {
        $ids = $in['ids'] ?? null;
        if (!is_array($ids) || !$ids || count($ids) > 500 || array_filter($ids, fn($id) => !is_int($id))) fail(400, 'Bad request.');
        $these = 'id IN (' . implode(',', $ids) . ')'; // (only whole numbers: see above)
        $pdo->exec('BEGIN IMMEDIATE');
        if ($action === 'feedbackDelete') {
            $gone = $pdo->exec("DELETE FROM feedback WHERE $these");
            // (the log keeps that it happened, not what it said)
            if ($gone) logAction($pdo, 'delete feedback', null, null, $gone . ($gone === 1 ? ' message' : ' messages'));
        } else {
            $pdo->prepare("UPDATE feedback SET done = ? WHERE $these")->execute([$action === 'feedbackDone' ? $now : 0]);
        }
        $pdo->exec('COMMIT');
        reply(200, ['waiting' => feedbackWaiting($pdo)]);
    }

    // The Log tab: every sign-in and action, newest first.
    if ($action === 'log') {
        $off = offset($in['offset'] ?? 0);
        $q = $pdo->query('SELECT l.t, l.action, l.name, l.detail, l.player, p.player AS still FROM admin_log l
                          LEFT JOIN players p ON p.player = l.player ORDER BY l.t DESC LIMIT ' . (PAGE + 1) . " OFFSET $off");
        $rows = $q->fetchAll();
        $out = array_map(fn($r) => ['t' => gmdate('c', (int) $r['t']), 'action' => $r['action'], 'name' => $r['name'],
            'detail' => $r['detail'], 'ref' => $r['still']], array_slice($rows, 0, PAGE));
        reply(200, ['log' => $out, 'more' => count($rows) > PAGE]);
    }

    fail(400, 'Unknown action.');
} catch (Throwable $e) {
    if (isset($pdo)) {
        try {
            $pdo->exec('ROLLBACK');
        } catch (Throwable $ignored) {
        }
    }
    error_log('Lettersphere admin: ' . $e->getMessage());
    fail(500, 'Server error.');
}
