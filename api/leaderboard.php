<?php
// Lettersphere online leaderboard.
//
// One small PHP file + one SQLite database. lettersphere.net, its beta
// (lettersphere.net/beta) and the game's first address (dannyhand.us/lettersphere,
// which redirects, apart from its api/) each have their own copy of this file, and
// all copies use the same database, so there is one shared leaderboard. The apps
// call the lettersphere.net copy.
//
// Server setup (once): see README.md, "Online leaderboard".
//   sudo apt install php libapache2-mod-php php-sqlite3
//   sudo mkdir -p /var/lib/lettersphere && sudo chown www-data:www-data /var/lib/lettersphere
//
// Requests are POST with a JSON body (sent as text/plain, so browsers don't need a
// CORS preflight):
//   { "action": "submit", "id": "1234567890", "name": "Danny", "level": "12",
//     "stars": 11, "timeMs": 52340, "hints": 1, "bonus": 2, "theme": "10" }
//   (theme: the player's theme as a code of two or three digits, kept with the score
//   but never sent back; see THEME_CODES in js/themes.js. "shuffle": true when
//   Theme Shuffle chose it, false when the player did; older apps leave it out.
//   The game also sends how many seconds ago it was played ("playedAgo"), and the
//   free hints and rockets found, bought and used: submit() in js/leaderboard.js)
//   { "action": "top", "id": "1234567890", "level": "12" }
//     -> { "top": [25 rows], "mine": [this player's row, if any], "players": 57 }
//        (every row, here and under "stars", has "allStars": its player's star
//        total, which the game draws their Star Rank's badge from: js/ranks.js.
//        Both can be asked for a "period": "day" for Today's scores only, "week"
//        for This week's, or "all")
//   (a submit also carries "device": the app or website it was played on, which only
//   the moderation page shows; and "totalStars", "levelsDone" and "highestLevel": the
//   player's stars, levels finished and highest level finished on the numbered
//   levels, counted by the game)
//   { "action": "stars", "id": "1234567890", "offset": 0 }
//     -> { "top": [25 rows], "mine": [...], "players": 57 }  most stars, 25 at a
//        time, up to 500 places
//   { "action": "events", "id": "1234567890" }
//     -> { "events": [{ "id": 1, "message": "...", "icon": "holly",
//          "freeHints": 100, "rockets": 10, "theme": "", "themeChoice": false,
//          "doubleHints": false, ... }], "boosts": [{ "id", "endsIn", "doubleHints",
//          "doubleRockets", "halfRockets", "halfRepairs" }] }  events on today (the
//        server's date) this player hasn't had yet (set up on the moderation
//        page), and what every event on today does to play (seconds left)
//   { "action": "claim", "id": "1234567890", "event": 1 }  the game showed it
//        (and gave the gift): it won't be sent to this player again
//   { "action": "words", "id": "1234567890" }
//     -> { "remove": [...], "add": [...], "defs": {...}, "titles": {...} }
//        the moderation page's changes to the word list (data/words/), and what
//        the added words mean
//   { "action": "feedback", "id": "1234567890", "name": "Danny", "key": "<16 to 40 letters and digits>",
//     "kind": "problem", "reason": "", "word": "", "text": "...", "level": "12", "ago": 5,
//     "about": { "version": "1.0.3", "app": "Android app", ... } }
//        a message from Options, or a report of a word or a clue (FEEDBACK_KINDS
//        and FEEDBACK_ABOUT, below), for the moderation page's Feedback tab. The
//        game makes up the key, so a message that's sent twice is kept once.
//        "ago": seconds since it was written. 422: it will never be taken (the
//        game keeps it and tries again after any other error)
//   { "action": "global", "id": "1234567890" }
//     -> { "periods": { "day": {...}, "week": {...}, "month": {...}, "all": {...} },
//          "themes": { "day": { "10": 57, ... }, ... }, "at": "..." }
//        Global Stats: everyone's numbers for each period, and its scores per theme
//
// One score per player per level: the first time a level is beaten it's added,
// and a later win replaces it only if it's better. Order: most stars, then
// fewest hints (free ones too), then fastest (then whoever got there first).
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
    // the desktop app (Tauri): macOS and Linux, then Windows
    'tauri://localhost',
    'http://tauri.localhost',
    'https://tauri.localhost',
];
const MAX_LEVEL = 5000;
// Daily Puzzles start here (the game's first year): no scores for days before it.
const DAILY_FROM = '2026-01-01';
// Submits per IP address per 10 minutes. Generous, because a household, a
// workplace Wi-Fi or a phone carrier can put many players behind one address.
const RATE_LIMIT = 120;
const STARS_PAGE = 25; // star totals per page
const STARS_MAX = 500; // places listed in the star totals
const REJECTED_MAX = 5000; // rejected scores kept (the newest)
const FEEDBACK_MAX = 1000; // characters in a message (js/feedback.js)
const FEEDBACK_RATE = 10; // messages per IP address per 10 minutes...
const FEEDBACK_DAY = 20; // ...and per player per day
const FEEDBACK_OPEN = 2000; // messages waiting to be looked at, at most: no more are taken until some are done
const FEEDBACK_KEPT = 365; // days that one is kept after it's marked done
// What a message can be about, with the reasons a report can have (js/feedback.js has the same)
const FEEDBACK_KINDS = [
    'problem' => [''], 'idea' => [''], 'other' => [''], // (written in Options)
    'word' => ['rude', 'notWord', 'meaning', 'other'],
    'clue' => ['gives', 'unclear', 'rude', 'other'],
];
// What the game says about itself with a message, to help find a problem
const FEEDBACK_ABOUT = ['version', 'app', 'device', 'language', 'theme', 'size'];

// ---------- helpers ----------
/** Send $body as JSON with this HTTP status, and stop. */
function reply(int $status, array $body): void
{
    http_response_code($status);
    echo json_encode($body);
    exit;
}

/** Stop with an error: { "error": message }. */
function fail(int $status, string $message): void
{
    reply($status, ['error' => $message]);
}

/** A value from a request as text ('' for a list or anything else that has none). */
function text($v): string
{
    return is_scalar($v) ? (string) $v : '';
}

/** A keyed hash: the same ID always gives the same value, but it can't be turned back into the ID. */
function hashOf(string $value, string $secret): string
{
    return hash_hmac('sha256', $value, $secret);
}

/**
 * The address requests are counted by (the rate limits): an IPv4 address as
 * it is, an IPv6 address as its network (the first 64 bits). One home or phone
 * line is given a whole IPv6 network, so counting single addresses would let
 * it send as much as it liked by changing address each time.
 */
function clientAddress(): string
{
    $ip = (string) ($_SERVER['REMOTE_ADDR'] ?? '');
    $bin = @inet_pton($ip);
    if ($bin === false || strlen($bin) !== 16) return $ip;
    // (an IPv4 address written the IPv6 way, ::ffff:1.2.3.4, is that IPv4 address)
    if (substr($bin, 0, 12) === str_repeat("\0", 10) . "\xff\xff") return (string) inet_ntop(substr($bin, 12));
    return inet_ntop(substr($bin, 0, 8) . str_repeat("\0", 8)) . '/64';
}

/**
 * The guard against floods: counts this request against its address ($most per
 * 10 minutes: RATE_LIMIT for everything that writes: scores, claims, new names;
 * feedback has a count of its own). False when the address has used them up.
 * Call inside a write transaction.
 */
function allowed(PDO $pdo, string $ip, int $now, int $most = RATE_LIMIT): bool
{
    $pdo->prepare('DELETE FROM hits WHERE t < ?')->execute([$now - 600]);
    $count = $pdo->prepare('SELECT COUNT(*) FROM hits WHERE ip = ?');
    $count->execute([$ip]);
    $recent = (int) $count->fetchColumn();
    $count->closeCursor();
    if ($recent >= $most) return false;
    $pdo->prepare('INSERT INTO hits (ip, t) VALUES (?, ?)')->execute([$ip, $now]);
    return true;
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

// Bumped whenever the tables or indexes change; older databases are brought up
// to date on their next request (scores are kept).
const SCHEMA_VERSION = 18;

/**
 * The leaderboard database ($dir/leaderboard.sqlite, shared by every site on
 * the server), brought up to SCHEMA_VERSION if it's older (setUp), and the
 * token levels kept in step with the game's.
 */
function db(string $dir): PDO
{
    $pdo = new PDO("sqlite:$dir/leaderboard.sqlite");
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    $pdo->exec('PRAGMA busy_timeout = 5000'); // first, so the next line waits too
    $pdo->exec('PRAGMA journal_mode = WAL');
    // Set up or update the tables only when needed (a quick check per request).
    $version = (int) $pdo->query('PRAGMA user_version')->fetchColumn();
    if ($version < SCHEMA_VERSION) {
        if ($version > 0) copyBeforeUpgrade($pdo, $dir, $version);
        setUp($pdo);
    }
    syncTokenLevels($pdo, $dir);
    return $pdo;
}

/**
 * When the token levels change (CONFIG.TOKEN_LEVELS), Global Stats' token
 * counts are worked out again: every first win is marked by the new list
 * (plays.token) and the day totals are recounted (play_days.tokens), all or
 * nothing. Nothing else is touched (scores, players and star totals stay as
 * they are).
 *
 * The beta and the main site share this database, and the beta gets a new list
 * first. So each of them does this once for a new list, and remembers the list
 * in a file of its own (named after the folder it's in). The one with the old
 * list then has nothing to do, so it doesn't undo the other's work. When it's
 * updated it does it too, for the wins it marked by the old list until then.
 */
function syncTokenLevels(PDO $pdo, string $dir): void
{
    $now = implode(',', tokenLevels());
    if ($now === '') return; // the list can't be read: leave everything as it is
    // (token-levels.txt is from the versions up to 1.0.1. It stays: without it,
    // one that's still in use would count by its own list again.)
    $file = "$dir/token-levels-" . substr(md5(dirname(__DIR__)), 0, 8) . '.txt';
    if (@file_get_contents($file) === $now) return; // nothing new
    $in = "'" . str_replace(',', "','", $now) . "'"; // (only numbers: tokenLevels() sees to it)
    $pdo->exec('BEGIN IMMEDIATE');
    try {
        $mark = "(first = 1 AND level IN ($in))";
        $pdo->exec("UPDATE plays SET token = $mark WHERE token <> $mark");
        $pdo->exec('UPDATE play_days SET tokens = 0');
        $set = $pdo->prepare('UPDATE play_days SET tokens = ? WHERE day = ? AND theme = ?');
        $q = $pdo->query("SELECT t / 86400 * 86400 AS day, COALESCE(theme, '') AS theme, SUM(token) AS n
                          FROM plays WHERE token = 1 GROUP BY 1, 2");
        foreach ($q->fetchAll() as $d) $set->execute([$d['n'], $d['day'], $d['theme']]);
        $pdo->exec('COMMIT');
    } catch (Throwable $e) {
        $pdo->exec('ROLLBACK');
        throw $e;
    }
    @file_put_contents($file, $now, LOCK_EX);
    @unlink("$dir/global-stats.json"); // counted again on the next look
}

/**
 * Before an update changes the tables, a copy of the database as it was:
 * leaderboard-before-v11.sqlite (from version 10), next to it. The update itself
 * is all-or-nothing, but if it ever did something wrong, this is the way back.
 * Made once per version, by one request (the others wait for it).
 */
function copyBeforeUpgrade(PDO $pdo, string $dir, int $version): void
{
    $lock = @fopen("$dir/upgrade.lock", 'c');
    if ($lock) flock($lock, LOCK_EX);
    $copy = "$dir/leaderboard-before-v" . SCHEMA_VERSION . '.sqlite';
    try {
        // (another request may have finished the update while this one waited)
        $still = (int) $pdo->query('PRAGMA user_version')->fetchColumn() < SCHEMA_VERSION;
        if ($still && !is_file($copy)) {
            $tmp = "$copy.part";
            @unlink($tmp);
            $pdo->exec('VACUUM INTO ' . $pdo->quote($tmp));
            @chmod($tmp, 0640);
            rename($tmp, $copy);
        }
    } catch (Throwable $e) {
        // no room for a copy (say): the update goes ahead (it's all-or-nothing, and there are the nightly backups)
        error_log("Lettersphere leaderboard: no copy before the update from version $version: " . $e->getMessage());
        @unlink("$copy.part");
    }
    if ($lock) flock($lock, LOCK_UN);
}

/**
 * Make every table and index, or bring an older database up to date: new
 * tables are CREATE IF NOT EXISTS, new columns go in $add below (old rows get
 * the default). All in one transaction; then PRAGMA user_version is set to
 * SCHEMA_VERSION. Changing the tables means adding here and bumping SCHEMA_VERSION.
 */
function setUp(PDO $pdo): void
{
    $pdo->exec('BEGIN IMMEDIATE'); // one request at a time does this
    if ((int) $pdo->query('PRAGMA user_version')->fetchColumn() >= SCHEMA_VERSION) {
        $pdo->exec('COMMIT'); // another request just did it
        return;
    }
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
            PRIMARY KEY (level, player) -- one score per player per level
        );
        CREATE TABLE IF NOT EXISTS hits (
            ip TEXT NOT NULL,          -- keyed hash of the IP address
            t INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS hits_ip ON hits (ip, t);
        CREATE TABLE IF NOT EXISTS rejected (  -- scores the cheat check turned away
            t INTEGER NOT NULL,
            level TEXT NOT NULL,
            player TEXT NOT NULL,
            name TEXT NOT NULL,
            stars INTEGER NOT NULL,
            time_ms INTEGER NOT NULL,
            hints INTEGER NOT NULL,
            reason TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS rejected_t ON rejected (t);
        -- Today and This week: the best score of each player per level in the
        -- period ("d2026-12-14" = that UTC day, "w2026-12-14" = the week from
        -- that Monday 00:00 UTC), and their stars on the numbered levels in it.
        -- Rows are deleted once their period is over.
        CREATE TABLE IF NOT EXISTS period_scores (
            period TEXT NOT NULL,
            level TEXT NOT NULL,
            player TEXT NOT NULL,
            stars INTEGER NOT NULL,
            time_ms INTEGER NOT NULL,
            hints INTEGER NOT NULL,
            bonus INTEGER NOT NULL,
            created INTEGER NOT NULL,
            ends INTEGER NOT NULL,
            PRIMARY KEY (period, level, player)
        );
        DROP INDEX IF EXISTS period_rank; -- (v16: hints before time; made again below)
        CREATE INDEX IF NOT EXISTS period_ranked ON period_scores (period, level, stars DESC, hints, time_ms, created, player);
        CREATE INDEX IF NOT EXISTS period_ends ON period_scores (ends);
        CREATE TABLE IF NOT EXISTS period_stars (
            period TEXT NOT NULL,
            player TEXT NOT NULL,
            stars INTEGER NOT NULL,
            stars_at INTEGER NOT NULL,
            ends INTEGER NOT NULL,
            PRIMARY KEY (period, player)
        );
        CREATE INDEX IF NOT EXISTS period_stars_rank ON period_stars (period, stars DESC, stars_at, player);
        CREATE INDEX IF NOT EXISTS period_stars_ends ON period_stars (ends);
        -- Global Stats: every score sent, replays too (hints = paid hints only;
        -- first = the first time this player beat this level; token = a first
        -- time on a token level, CONFIG.TOKEN_LEVELS)
        CREATE TABLE IF NOT EXISTS plays (
            t INTEGER NOT NULL,
            level TEXT NOT NULL,
            player TEXT NOT NULL,
            stars INTEGER NOT NULL,
            hints INTEGER NOT NULL,
            free_hints INTEGER NOT NULL,
            theme TEXT,
            first INTEGER NOT NULL,
            token INTEGER NOT NULL
        );
        -- Global Stats: running totals per UTC day and theme (empty = not sent),
        -- kept as scores arrive, so a period adds up days instead of reading
        -- every play (the counts of different players come from plays)
        CREATE TABLE IF NOT EXISTS play_days (
            day INTEGER NOT NULL,      -- the day, as its midnight UTC (unix time)
            theme TEXT NOT NULL,
            scores INTEGER NOT NULL,
            beaten INTEGER NOT NULL,   -- first times
            hints INTEGER NOT NULL,    -- paid
            free_hints INTEGER NOT NULL,
            tokens INTEGER NOT NULL,
            PRIMARY KEY (day, theme)
        );
        -- Theme Stats (v15): scores per UTC day for each theme the player picked
        -- (its code), and those played with Theme Shuffle on ("shuffle"). Only
        -- from apps that say which (plays.shuffled); scores from before are not
        -- in it, as themes from Theme Shuffle and picked ones cannot be told apart.
        CREATE TABLE IF NOT EXISTS theme_days (
            day INTEGER NOT NULL,
            theme TEXT NOT NULL,
            scores INTEGER NOT NULL,
            PRIMARY KEY (day, theme)
        );
        -- Moderation (api/admin.php): what was done, and failed sign-ins
        CREATE TABLE IF NOT EXISTS admin_log (
            t INTEGER NOT NULL,
            action TEXT NOT NULL,      -- "rename", "hide", "unhide", "delete scores", ...
            player TEXT,
            name TEXT,                 -- their name at the time
            detail TEXT
        );
        CREATE INDEX IF NOT EXISTS admin_log_t ON admin_log (t);
        CREATE TABLE IF NOT EXISTS admin_hits (
            ip TEXT NOT NULL,          -- keyed hash of the IP address
            t INTEGER NOT NULL
        );
        -- Events (the moderation page\'s Events tab): a message and a gift for
        -- every player who opens the game between two dates (the server\'s own
        -- dates, both included), once per player
        CREATE TABLE IF NOT EXISTS events (
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,        -- for the moderation page only
            starts TEXT NOT NULL,      -- YYYY-MM-DD
            ends TEXT NOT NULL,        -- YYYY-MM-DD, included
            message TEXT NOT NULL,
            icon TEXT NOT NULL,        -- the popup\'s corner icon (EVENT_ICONS)
            free_hints INTEGER NOT NULL,
            rockets INTEGER NOT NULL,
            created INTEGER NOT NULL,
            deleted INTEGER NOT NULL DEFAULT 0
        );
        CREATE TABLE IF NOT EXISTS event_claims (
            event INTEGER NOT NULL,
            player TEXT NOT NULL,      -- keyed hash of the player ID
            t INTEGER NOT NULL,
            PRIMARY KEY (event, player)
        );
        -- Word changes (the moderation page\'s Words tab): words taken out of
        -- the game\'s word list, or added to it, on top of data/words/ (which
        -- each release replaces; this stays)
        -- (a word can be on both lists: then it\'s removed)
        CREATE TABLE IF NOT EXISTS word_changes (
            word TEXT NOT NULL,        -- lowercase a-z
            change TEXT NOT NULL,      -- "remove" or "add"
            t INTEGER NOT NULL,
            PRIMARY KEY (word, change)
        );
        -- Feedback (v17; the moderation page\'s Feedback tab): messages from
        -- players, and their reports of words and clues
        CREATE TABLE IF NOT EXISTS feedback (
            id INTEGER PRIMARY KEY,
            t INTEGER NOT NULL,        -- when it was written
            player TEXT NOT NULL,      -- keyed hash of the player ID
            key TEXT NOT NULL,         -- made up by the game: the same message sent twice has the same one
            name TEXT NOT NULL,        -- their name at the time
            kind TEXT NOT NULL,        -- FEEDBACK_KINDS
            reason TEXT NOT NULL,      -- why a word or clue is reported, or empty
            word TEXT NOT NULL,        -- the word reported, or empty
            message TEXT NOT NULL,     -- what they wrote (a report can do without)
            level TEXT NOT NULL,       -- where they were ("12", "daily-2026-12-13"), or empty
            about TEXT NOT NULL,       -- the game and the device, as JSON (FEEDBACK_ABOUT)
            done INTEGER NOT NULL DEFAULT 0, -- when it was marked done (0: still to look at)
            UNIQUE (player, key)
        );
        CREATE INDEX IF NOT EXISTS feedback_done ON feedback (done, t);'
    );
    // the first event: Christmas 2026 (only into an empty list, so deleting it sticks)
    if ((int) $pdo->query('SELECT COUNT(*) FROM events')->fetchColumn() === 0) {
        $pdo->prepare('INSERT INTO events (name, starts, ends, message, icon, free_hints, rockets, created)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
            ->execute(['Christmas 2026', '2026-12-24', '2026-12-26', 'Happy Christmas from Danny', 'holly', 100, 10, time()]);
    }
    // columns added after the first release
    $add = [
        'players' => ['total_stars' => 'INTEGER NOT NULL DEFAULT 0', 'levels_done' => 'INTEGER NOT NULL DEFAULT 0',
                      'stars_at' => 'INTEGER NOT NULL DEFAULT 0', 'highest_level' => 'INTEGER NOT NULL DEFAULT 0',
                      // moderation: left off every board (they still see their own scores)
                      'hidden' => 'INTEGER NOT NULL DEFAULT 0',
                      // names moderation took away (one per line): sending one again shows "Player"
                      'removed_name' => 'TEXT',
                      // the app or website they last played on, and when that was (v18; for the moderation page)
                      'device' => "TEXT NOT NULL DEFAULT ''", 'device_at' => 'INTEGER NOT NULL DEFAULT 0'],
        'scores' => ['theme' => 'TEXT'], // color theme code ("10" = Midnight), not shown
        // Global Stats: free hints found, rockets found, bought and used on a play (v9; 0 before)
        'plays' => ['free_hints_found' => 'INTEGER NOT NULL DEFAULT 0', 'rockets_found' => 'INTEGER NOT NULL DEFAULT 0', 'rockets_bought' => 'INTEGER NOT NULL DEFAULT 0',
                    'rockets_used' => 'INTEGER NOT NULL DEFAULT 0',
                    // Mega Rockets used, among the rockets used (v10)
                    'mega_rockets_used' => 'INTEGER NOT NULL DEFAULT 0',
                    // Theme Shuffle chose the theme: 1, the player did: 0, not known (before v15, older apps): NULL
                    'shuffled' => 'INTEGER'],
        'play_days' => ['free_hints_found' => 'INTEGER NOT NULL DEFAULT 0', 'rockets_found' => 'INTEGER NOT NULL DEFAULT 0', 'rockets_bought' => 'INTEGER NOT NULL DEFAULT 0',
                        'rockets_used' => 'INTEGER NOT NULL DEFAULT 0',
                        'mega_rockets_used' => 'INTEGER NOT NULL DEFAULT 0'],
        // Events (v13): while one is on, free hints and the board's rockets
        // count double, and rockets and dud repairs cost half; a theme given
        // for good, or a free theme of the player's choice
        'events' => ['double_hints' => 'INTEGER NOT NULL DEFAULT 0', 'double_rockets' => 'INTEGER NOT NULL DEFAULT 0',
                     'half_rockets' => 'INTEGER NOT NULL DEFAULT 0', 'half_repairs' => 'INTEGER NOT NULL DEFAULT 0',
                     'theme' => "TEXT NOT NULL DEFAULT ''", 'theme_choice' => 'INTEGER NOT NULL DEFAULT 0'],
        // An added word's definition (v14): up to two "part of speech|meaning"
        // lines as JSON; where it came from ('' not looked up yet,
        // 'wiktionary', 'none' when Wiktionary has no English entry, or
        // 'moderator'); and the Wiktionary page it's on ("Norse" for "norse")
        'word_changes' => ['definition' => "TEXT NOT NULL DEFAULT ''", 'def_source' => "TEXT NOT NULL DEFAULT ''",
                           'def_title' => "TEXT NOT NULL DEFAULT ''"],
    ];
    foreach ($add as $table => $columns) {
        $have = array_column($pdo->query("PRAGMA table_info($table)")->fetchAll(), 'name');
        foreach ($columns as $col => $type) {
            if (!in_array($col, $have, true)) $pdo->exec("ALTER TABLE $table ADD COLUMN $col $type");
        }
    }
    // (After the columns above: it reads scores.theme.)
    // From before Global Stats there are only the best scores: one play each
    // (a first time, dated when that best was set; hints as sent, free ones
    // included, as they weren't told apart then).
    if ((int) $pdo->query('SELECT COUNT(*) FROM plays')->fetchColumn() === 0) {
        $tokens = tokenLevels();
        $in = $tokens ? implode(',', array_map(fn($n) => $pdo->quote((string) $n), $tokens)) : "''";
        $pdo->exec("INSERT INTO plays (t, level, player, stars, hints, free_hints, theme, first, token)
                    SELECT created, level, player, stars, hints, 0, theme, 1, level IN ($in) FROM scores");
    }
    // Global Stats' day totals, from the plays so far (once)
    if ((int) $pdo->query('SELECT COUNT(*) FROM play_days')->fetchColumn() === 0) {
        $pdo->exec("INSERT INTO play_days (day, theme, scores, beaten, hints, free_hints, tokens)
                    SELECT t / 86400 * 86400, COALESCE(theme, ''), COUNT(*), SUM(first), SUM(hints), SUM(free_hints), SUM(token)
                    FROM plays GROUP BY 1, 2");
    }
    // Indexes in ranking order, so a Top 25 or a page of the Stars board reads
    // just those rows, and a player's rank is a quick count, however many
    // players there are.
    $pdo->exec(
        'DROP INDEX IF EXISTS scores_rank; -- (v16: hints before time)
        CREATE INDEX IF NOT EXISTS scores_ranked ON scores (level, stars DESC, hints, time_ms, created, player);
        CREATE INDEX IF NOT EXISTS players_stars ON players (total_stars DESC, stars_at, player);
        CREATE INDEX IF NOT EXISTS hits_t ON hits (t);
        CREATE INDEX IF NOT EXISTS players_hidden ON players (player) WHERE hidden = 1;
        CREATE INDEX IF NOT EXISTS scores_player ON scores (player);
        CREATE INDEX IF NOT EXISTS plays_player ON plays (player, t);
        -- Global Stats: different players, 12-star levels and nameless players
        -- in a period, each read from a small index of its own
        CREATE INDEX IF NOT EXISTS plays_t_player ON plays (t, player);
        CREATE INDEX IF NOT EXISTS plays_perfect ON plays (t, level, player) WHERE stars = 12;
        CREATE INDEX IF NOT EXISTS plays_first1 ON plays (t, player) WHERE level = \'1\' AND first = 1;
        DROP INDEX IF EXISTS plays_t; -- (plays_t_player does its job)'
    );
    $pdo->exec('PRAGMA user_version = ' . SCHEMA_VERSION);
    $pdo->exec('COMMIT');
}

// Hidden players (moderation) are left out of the boards and the counts.
const NOT_HIDDEN = 'player NOT IN (SELECT player FROM players WHERE hidden = 1)';

// Most stars, then fewest hints (free ones included), then fastest, then
// whoever got there first (same order as the scores_ranked index). Hints come
// before time so free hints count: they cost no stars, and can be bought in
// the store apps, but a level done with fewer of them ranks higher.
const ORDER = 's.stars DESC, s.hints, s.time_ms, s.created, s.player';
// "Ahead of" a score in that order (:s/:h/:t/:c/:p = the score being ranked)
const AHEAD = 'stars > :s OR (stars = :s AND (hints < :h OR (hints = :h AND (time_ms < :t
               OR (time_ms = :t AND (created < :c OR (created = :c AND player < :p)))))))';

/** Is score a better than score b ([stars, hints, timeMs])? The same order as ORDER. */
function betterScore(array $a, array $b): bool
{
    if ($a[0] !== $b[0]) return $a[0] > $b[0];
    if ($a[1] !== $b[1]) return $a[1] < $b[1];
    return $a[2] < $b[2];
}

// ---------- player names: same filter as js/name-filter.js ----------
// (Works without the mbstring and intl PHP extensions; uses them if installed.)

/** Text in lower case (letters with accents too, if the server has mbstring). */
function lower(string $s): string
{
    return function_exists('mb_strtolower') ? mb_strtolower($s, 'UTF-8') : strtolower($s);
}

/** Characters (not bytes) in a UTF-8 string, without needing mbstring. */
function chars(string $s): int
{
    return (int) preg_match_all('/./su', $s);
}

/** The first $n characters (not bytes) of a UTF-8 string. */
function firstChars(string $s, int $n): string
{
    return preg_match('/^.{0,' . $n . '}/us', $s, $m) ? $m[0] : '';
}

/**
 * A name made plain for checking: lower case, accents off, look-alike
 * characters as letters ("B0b" -> "bob"), and (with $squeeze) repeated
 * letters as one. The same steps as js/name-filter.js, so both agree.
 */
function normaliseName(string $s, bool $squeeze = true): string
{
    $s = lower($s);
    if (class_exists('Normalizer')) {
        $s = (string) Normalizer::normalize($s, Normalizer::FORM_KD);
        $s = (string) preg_replace('/\p{Mn}+/u', '', $s); // accents
    }
    $s = strtr($s, ['4' => 'a', '@' => 'a', '3' => 'e', '1' => 'i', '!' => 'i', '0' => 'o', '5' => 's', '$' => 's', '7' => 't', '8' => 'b', '9' => 'g']);
    return $squeeze ? squeezeRepeats($s) : $s;
}

/** Repeated characters as one. */
function squeezeRepeats(string $s): string
{
    return (string) preg_replace('/(.)\1+/u', '$1', $s); // "niiice" -> "nice"
}

/** Blocked words from the game's own list (js/name-filter-data.js), loaded once. */
function blockedTerms(): array
{
    static $terms = null;
    if ($terms !== null) return $terms;
    $terms = ['words' => [], 'long' => [], 'symbols' => [], 'allow' => []];
    $js = @file_get_contents(__DIR__ . '/../js/name-filter-data.js');
    if ($js === false || !preg_match("/BLOCKED_B64\s*=\s*'([^']*)'/", $js, $m)) return $terms;
    // real names allowed as written even though a blocked word hides in them
    // (the strings of the list, however it's laid out)
    if (preg_match('/ALLOWED_NAMES\s*=\s*\[(.*?)\]/s', $js, $al) && preg_match_all("/['\"]([^'\"]*)['\"]/", $al[1], $names)) {
        foreach ($names[1] as $n) {
            $terms['allow'][(string) preg_replace('/[^a-z]/', '', normaliseName((string) $n, false))] = true;
        }
    }
    foreach (explode("\n", (string) base64_decode($m[1])) as $raw) {
        if ($raw === '') continue;
        $whole = $raw[0] === '='; // "=word": whole words only, however long (js/name-filter.js)
        if ($whole) $raw = substr($raw, 1);
        $t = normaliseName($raw);
        $squashed = squeezeRepeats((string) preg_replace('/[^a-z]/', '', $t)); // as names are checked
        if ($squashed === '') {
            // no letters at all (an emoji): matched as it is
            if (!preg_match('/[a-z0-9]/i', $raw)) $terms['symbols'][] = $raw;
            continue;
        }
        $terms['words'][strpos($t, ' ') !== false ? $squashed : $t] = true;
        if (strlen($squashed) >= 5 && !$whole) $terms['long'][] = $squashed;
    }
    return $terms;
}

/**
 * Is this name blocked? The same checks as js/name-filter.js (the game checks
 * first; this stops a name sent some other way): emoji in the list, the
 * whole name, each word in it, and long blocked words hidden across words,
 * leaving out allowed real names ("Corina").
 */
function nameBlocked(string $name): bool
{
    $terms = blockedTerms();
    foreach ($terms['symbols'] as $sym) {
        if (strpos($name, $sym) !== false) return true;
    }
    $raw = normaliseName($name, false);
    $rawLetters = (string) preg_replace('/[^a-z]/', '', $raw);
    $squashed = squeezeRepeats($rawLetters);
    if ($squashed === '' || isset($terms['allow'][$rawLetters])) return false;
    if (isset($terms['words'][$squashed])) return true;
    // drop allowed names, one word ("Corina") or two ("Mari Carmen")
    $tokens = [];
    foreach (preg_split('/[^a-z]+/', $raw) ?: [] as $t) {
        if ($t === '' || isset($terms['allow'][$t])) continue;
        if ($tokens && isset($terms['allow'][end($tokens) . $t])) array_pop($tokens);
        else $tokens[] = $t;
    }
    foreach ($tokens as $token) {
        if (isset($terms['words'][squeezeRepeats($token)])) return true;
    }
    $rest = squeezeRepeats(implode('', $tokens)); // long words hidden across the name
    foreach ($terms['long'] as $t) {
        if (strpos($rest, $t) !== false) return true;
    }
    return false;
}

/** A name as it's stored: invisible characters out, spaces tidied, 12 characters at most, "Player" if empty or blocked. */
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

/** Two names the same, give or take case, spaces, accents and look-alike characters ("B0b" = "bob")? */
function sameName(string $a, string $b): bool
{
    // a name without what makes no difference
    $key = fn($s) => (string) preg_replace('/\s+/u', '', normaliseName($s));
    return $key($a) === $key($b);
}

/** Names moderation took away from a player (players.removed_name: one per line). */
function removedNames($column): array
{
    return is_string($column) ? array_values(array_filter(explode("\n", $column), 'strlen')) : [];
}

/** The name to keep for a player: cleanName(), or "Player" if it's a name moderation took away from them. */
function playerName(PDO $pdo, string $player, $raw): string
{
    $name = cleanName($raw);
    $q = $pdo->prepare('SELECT removed_name FROM players WHERE player = ?');
    $q->execute([$player]);
    $removed = removedNames($q->fetchColumn());
    $q->closeCursor();
    foreach ($removed as $r) {
        if (sameName($name, $r)) return 'Player';
    }
    return $name;
}

// ---------- cheat check: could a player really have scored this? ----------
// The game is open source, so a score could be sent by hand. These checks turn
// away the impossible ones; a rejected score is noted in the "rejected" table
// (see README.md, "Online leaderboard") and the game keeps it on the device.
//
// - Faster than typing every answer at MIN_MS_PER_LETTER (100 ms a letter is
//   120 words a minute) plus MIN_MS_PER_WORD for each word, with no thinking
//   time at all.
// - More stars than the time can earn. The star times are read from the game's
//   own js/config.js, with STAR_SLACK spare: an app that's a version behind may
//   have longer times, and a score earned with those is as real. So after making
//   the times shorter, see that it's enough (tools/claude/star-times.mjs --against
//   main says so). If they can't be read, this check is skipped.
// - A level that doesn't exist, or totals that don't add up.
const MIN_MS_PER_LETTER = 100;
const MIN_MS_PER_WORD = 150; // (pressing Enter)
const STAR_SLACK = 0.6; // stars are checked as if the time were 40% faster

/**
 * What the cheat check needs to know of a level ("12" or "daily-2026-12-13"): ['letters' => how
 * many are on the wheel, 'words' => its answers, 'daily' => is it a Daily Puzzle?]. ['missing' =>
 * true] for a level past the last one there is; null if the game's data can't be read (then the
 * check is left out).
 */
function puzzle(string $level): ?array
{
    $data = __DIR__ . '/../data';
    if (preg_match('/^daily-(\d{4})-(\d\d)-(\d\d)$/', $level, $d)) {
        $pack = json_decode((string) @file_get_contents("$data/daily/daily.json"), true);
        $all = $pack['puzzles'] ?? null;
        if (!is_array($all) || !$all) return null;
        // day of the year, as js/daily.js counts it
        $day = (int) gmdate('z', gmmktime(0, 0, 0, (int) $d[2], (int) $d[3], (int) $d[1])) + 1;
        $p = $all[($day - 1) % count($all)];
        return ['letters' => strlen((string) ($p['letters'] ?? '')), 'words' => array_column($p['words'] ?? [], 'word'), 'daily' => true];
    }
    $n = (int) $level;
    $index = json_decode((string) @file_get_contents("$data/levels/index.json"), true);
    if (!is_array($index['packs'] ?? null)) return null;
    foreach ($index['packs'] as $pack) {
        if ($n < ($pack['first'] ?? 0) || $n > ($pack['last'] ?? 0)) continue;
        $levels = json_decode((string) @file_get_contents("$data/levels/" . basename((string) $pack['file'])), true)['levels'] ?? [];
        foreach ($levels as $l) {
            if (($l['level'] ?? 0) === $n) {
                return ['letters' => strlen((string) ($l['letters'] ?? '')), 'words' => array_column($l['words'] ?? [], 'word'), 'daily' => false];
            }
        }
        return null;
    }
    return ['missing' => true]; // past the last level there is
}

/** The last level there is (from the level packs' index), or MAX_LEVEL if it can't be read. */
function lastLevel(): int
{
    static $last = null;
    if ($last !== null) return $last;
    $index = json_decode((string) @file_get_contents(__DIR__ . '/../data/levels/index.json'), true);
    $ends = array_map(fn($p) => (int) ($p['last'] ?? 0), is_array($index['packs'] ?? null) ? $index['packs'] : []);
    $last = $ends && max($ends) > 0 ? min(MAX_LEVEL, max($ends)) : MAX_LEVEL;
    return $last;
}

/** CONFIG.TOKEN_LEVELS from js/config.js (levels that earn a special token), or [] if it can't be read. */
function tokenLevels(): array
{
    $js = (string) @file_get_contents(__DIR__ . '/../js/config.js');
    if (!preg_match('/TOKEN_LEVELS:\s*\[([^\]]*)\]/', $js, $m)) return [];
    preg_match_all('/\d+/', $m[1], $n);
    return array_map('intval', $n[0]);
}

/**
 * Global Stats: ['periods' => ..., 'themes' => ..., 'at' => when]. Both have a part for today, this
 * week, this month (UTC) and all time: the numbers, and the scores per theme.
 */
function globalStats(PDO $pdo, int $now): array
{
    $day = intdiv($now, 86400) * 86400;
    $starts = [
        'day' => $day,
        'week' => $day - ((int) gmdate('N', $day) - 1) * 86400,
        'month' => gmmktime(0, 0, 0, (int) gmdate('n', $now), 1, (int) gmdate('Y', $now)),
        'all' => 0,
    ];
    $out = [];
    $themes = [];
    foreach ($starts as $key => $from) {
        // added up from the day totals (every start is a midnight UTC)
        $q = $pdo->prepare('SELECT COALESCE(SUM(beaten), 0) AS beaten, COALESCE(SUM(scores), 0) AS scores,
                                   COALESCE(SUM(hints), 0) AS hints, COALESCE(SUM(free_hints), 0) AS free_hints,
                                   COALESCE(SUM(free_hints_found), 0) AS free_hints_found,
                                   COALESCE(SUM(rockets_found), 0) AS rockets_found,
                                   COALESCE(SUM(rockets_bought), 0) AS rockets_bought,
                                   COALESCE(SUM(rockets_used), 0) AS rockets_used,
                                   COALESCE(SUM(mega_rockets_used), 0) AS mega_rockets_used,
                                   COALESCE(SUM(tokens), 0) AS tokens FROM play_days WHERE day >= ?');
        $q->execute([$from]);
        $row = array_map('intval', $q->fetch());
        // different players who sent a score in the period (all time: every
        // player with a play, read from the players instead of every play)
        if ($from === 0) {
            $q = $pdo->query('SELECT COUNT(*) FROM players p WHERE EXISTS (SELECT 1 FROM plays WHERE player = p.player)');
        } else {
            $q = $pdo->prepare('SELECT COUNT(DISTINCT player) FROM plays WHERE t >= ?');
            $q->execute([$from]);
        }
        $row = ['players' => (int) $q->fetchColumn()] + $row;
        // one per player per level, however many times they got 12 stars on it
        $q = $pdo->prepare('SELECT COUNT(*) FROM (SELECT DISTINCT level, player FROM plays WHERE t >= ? AND stars = 12)');
        $q->execute([$from]);
        $row['perfect'] = (int) $q->fetchColumn();
        // players still called "Player" (the default, also given to blocked
        // names) who beat level 1 for the first time in the period
        $q = $pdo->prepare("SELECT COUNT(DISTINCT p.player) FROM plays p JOIN players n ON n.player = p.player
                            WHERE p.t >= ? AND p.level = '1' AND p.first = 1 AND lower(trim(n.name)) = 'player'");
        $q->execute([$from]);
        $row['nameless'] = (int) $q->fetchColumn();
        // Theme Stats: scores per theme players picked, and with Theme Shuffle
        // on ("shuffle"); the most popular theme is the most picked one
        $q = $pdo->prepare('SELECT theme, SUM(scores) AS n FROM theme_days WHERE day >= ?
                            GROUP BY theme HAVING n > 0 ORDER BY n DESC, theme');
        $q->execute([$from]);
        $counts = array_map('intval', array_column($q->fetchAll(), 'n', 'theme'));
        $picked = array_diff_key($counts, ['shuffle' => 0]);
        $row['theme'] = $picked ? (string) array_key_first($picked) : null;
        $out[$key] = $row;
        $themes[$key] = (object) $counts;
    }
    return ['periods' => $out, 'themes' => $themes, 'at' => gmdate('c', $now)];
}

// ---------- word changes ----------
// The moderation page's Words tab takes words out of the game's word list or
// adds new ones. They're kept in the database (word_changes), not in
// data/words/, so installing a new release doesn't undo them; the game asks
// for them ("words") and applies them to the lists it downloads. A word on
// both lists is removed.
const WORD_MIN = 3; // CONFIG.MIN_WORD_LENGTH
const WORD_MAX = 12; // CONFIG.MAX_LETTERS

/**
 * ['remove' => [...], 'add' => [...], 'defs' => [word => ["noun|A …"]],
 * 'titles' => [word => "Norse"]]: the lists sorted, then the added words'
 * definitions, and their Wiktionary page where it isn't the word itself.
 */
function wordChanges(PDO $pdo): array
{
    $out = ['remove' => [], 'add' => [], 'defs' => [], 'titles' => []];
    foreach ($pdo->query('SELECT word, change, definition, def_title FROM word_changes ORDER BY word') as $r) {
        $out[$r['change']][] = $r['word'];
        if ($r['change'] !== 'add') continue;
        $list = json_decode((string) $r['definition'], true);
        if (is_array($list) && $list) $out['defs'][$r['word']] = $list;
        if ($r['def_title'] !== '' && $r['def_title'] !== $r['word']) $out['titles'][$r['word']] = $r['def_title'];
    }
    // (as objects, even when empty, so the game always gets the same shape)
    $out['defs'] = (object) $out['defs'];
    $out['titles'] = (object) $out['titles'];
    return $out;
}

// ---------- definitions of added words ----------
// The game's definitions (data/definitions/) are built from a Wiktionary
// download at release time, so words added on the moderation page have none.
// The moderation page asks the server to look each one up, keeps the result
// with the word, and the game gets them with the word list. It looks first in
// the server's own copy of that same download (definitions.sqlite in the data
// folder, made by tools/build-server-definitions.py with the same rules as
// the game's), then, for a word that copy doesn't have, on Wiktionary's
// website (its definition API, with the same rules as far as it allows: up to
// two meanings, 120 characters each, leaving out offensive and obsolete ones).
const DEF_SENSES = 2;
const DEF_LEN = 120;
// a sense whose label says one of these is left out
const DEF_SKIP = ['obsolete', 'offensive', 'vulgar', 'derogatory', 'slur', 'pejorative', 'abbreviation',
                  'initialism', 'acronym', 'misspelling', 'nonstandard'];
// The definition API (Wikimedia asks for a User-Agent saying who's asking).
// LETTERSPHERE_WIKTIONARY points it somewhere else for testing.
function wiktionaryApi(): string
{
    return getenv('LETTERSPHERE_WIKTIONARY') ?: 'https://en.wiktionary.org/api/rest_v1/page/definition/';
}
const WIKTIONARY_AGENT = 'Lettersphere/1.0 (https://lettersphere.net; Lettersphere@moist.biz) moderation page word definitions';

/** GET a URL: [HTTP status, body], or [0, null] if it can't be reached. */
function httpGet(string $url): array
{
    if (function_exists('curl_init')) {
        $c = curl_init($url);
        // (web addresses only, and only a few redirects: a reply can't send this somewhere else)
        curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 3,
            CURLOPT_PROTOCOLS => CURLPROTO_HTTP | CURLPROTO_HTTPS, CURLOPT_REDIR_PROTOCOLS => CURLPROTO_HTTP | CURLPROTO_HTTPS,
            CURLOPT_TIMEOUT => 10,
            CURLOPT_USERAGENT => WIKTIONARY_AGENT, CURLOPT_HTTPHEADER => ['Accept: application/json']]);
        $body = curl_exec($c);
        $status = (int) curl_getinfo($c, CURLINFO_RESPONSE_CODE);
        curl_close($c);
        return $body === false ? [0, null] : [$status, $body];
    }
    $ctx = stream_context_create(['http' => ['timeout' => 10, 'ignore_errors' => true,
        'header' => 'User-Agent: ' . WIKTIONARY_AGENT . "\r\nAccept: application/json\r\n"]]);
    $body = @file_get_contents($url, false, $ctx);
    if ($body === false) return [0, null];
    $status = preg_match('#^HTTP/\S+ (\d+)#', $http_response_header[0] ?? '', $m) ? (int) $m[1] : 0;
    return [$status, $body];
}

/** HTML (or a moderator's text) as plain text on one line. */
function plainText(string $html): string
{
    return trim(preg_replace('/\s+/u', ' ', html_entity_decode(strip_tags($html), ENT_QUOTES | ENT_HTML5, 'UTF-8')));
}

/** A meaning shortened to DEF_LEN characters (on a word break, with "…"). */
function defShort(string $text): string
{
    // (chars() and firstChars(), not mb_*: PHP's mbstring isn't always installed)
    if (chars($text) <= DEF_LEN) return $text;
    $cut = firstChars($text, DEF_LEN);
    $space = strrpos($cut, ' ');
    if ($space !== false) $cut = substr($cut, 0, $space);
    return rtrim($cut, ',;:') . '…';
}

/**
 * One Wiktionary page's English meanings, as "part of speech|meaning": a list
 * (empty if the page has no English entry), or null if Wiktionary couldn't
 * be reached (so it's tried again later).
 */
function wiktionaryPage(string $title, int &$status = 0): ?array
{
    [$status, $body] = httpGet(wiktionaryApi() . rawurlencode($title));
    if ($status === 404) return [];
    if ($status !== 200 || $body === null) return null;
    $data = json_decode($body, true);
    if (!is_array($data)) return null;
    $out = [];
    foreach ($data['en'] ?? [] as $group) {
        $pos = strtolower(trim((string) ($group['partOfSpeech'] ?? ''))) ?: 'word';
        foreach ($group['definitions'] ?? [] as $d) {
            $text = plainText((string) ($d['definition'] ?? ''));
            if ($text === '') continue;
            // a label in front, "(slang)" or "(obsolete, offensive)": left out if it's one of DEF_SKIP, else kept
            if (preg_match('/^\(([^)]*)\)\s*/u', $text, $m)) {
                $label = strtolower($m[1]);
                foreach (DEF_SKIP as $skip) if (str_contains($label, $skip)) continue 2;
            }
            $out[] = "$pos|" . defShort($text);
            if (count($out) >= DEF_SENSES) break 2;
        }
    }
    return $out;
}

/** The server's copy of the Wiktionary definitions (read only), or null if it isn't installed. */
function localDefinitions(): ?PDO
{
    static $db = false;
    if ($db !== false) return $db;
    global $DATA_DIR;
    $file = "$DATA_DIR/definitions.sqlite";
    $db = null;
    if (is_readable($file)) {
        try {
            $db = new PDO("sqlite:$file", null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::SQLITE_ATTR_OPEN_FLAGS => PDO::SQLITE_OPEN_READONLY]);
        } catch (Throwable $e) {
            error_log('Lettersphere: definitions.sqlite: ' . $e->getMessage());
            $db = null;
        }
    }
    return $db;
}

/** When the server's copy was built and how many words it has (['built' => …, 'words' => …]), or null. */
function localDefinitionsInfo(): ?array
{
    $db = localDefinitions();
    if (!$db) return null;
    try {
        $info = $db->query('SELECT key, value FROM info')->fetchAll(PDO::FETCH_KEY_PAIR);
        return ['built' => $info['built'] ?? '', 'words' => (int) ($info['words'] ?? 0)];
    } catch (Throwable $e) {
        return null;
    }
}

/**
 * A word in the server's copy: ['definition' => [...], 'title' => page], its
 * own spelling first, then the capitalized one, then any other; or null if
 * the copy doesn't have it (or isn't installed).
 */
function localLookup(string $word): ?array
{
    $db = localDefinitions();
    if (!$db) return null;
    try {
        $q = $db->prepare('SELECT title, senses FROM defs WHERE word = ?');
        $q->execute([$word]);
        $rows = $q->fetchAll(PDO::FETCH_KEY_PAIR);
    } catch (Throwable $e) {
        return null;
    }
    foreach (array_unique(array_merge([$word, ucfirst($word)], array_keys($rows))) as $title) {
        $list = isset($rows[$title]) ? json_decode($rows[$title], true) : null;
        if (is_array($list) && $list) return ['definition' => $list, 'title' => (string) $title];
    }
    return null;
}

/**
 * Look up a word the game keeps in lowercase: in the server's copy, else on
 * Wiktionary's website. Its own page first, then the capitalized one ("norse"
 * has no English entry; "Norse" does).
 * ['definition' => [...], 'title' => page] (an empty list: Wiktionary has
 * nothing), or null if Wiktionary couldn't be reached or answered with an
 * error (`status`: its HTTP status, 0 if it couldn't be reached at all).
 */
function wiktionaryLookup(string $word, int &$status = 0): ?array
{
    $status = 200;
    $local = localLookup($word);
    if ($local) return $local;
    $titles = array_unique([$word, ucfirst($word)]);
    foreach ($titles as $title) {
        $list = wiktionaryPage($title, $status);
        if ($list === null) return null;
        if ($list) return ['definition' => $list, 'title' => $title];
    }
    return ['definition' => [], 'title' => ''];
}

/** True if `word` is in the word list as released (data/words/words-NN.txt). */
function stockWord(string $word): bool
{
    static $lists = [];
    $n = strlen($word);
    if (!isset($lists[$n])) {
        $file = __DIR__ . sprintf('/../data/words/words-%02d.txt', $n);
        $lists[$n] = array_flip(array_filter(explode("\n", (string) @file_get_contents($file)), 'strlen'));
    }
    return isset($lists[$n][$word]);
}

/**
 * Where `word` is an answer on the board ("level 12", "Daily Puzzle 40"), or
 * null: those can't be taken out of the word list (the puzzle would break).
 */
function answerAt(string $word): ?string
{
    static $at = null;
    if ($at === null) {
        $at = [];
        // note where these words are answers (of several places, the first)
        $add = function ($words, string $where) use (&$at) {
            foreach ((array) $words as $w) if (isset($w['word']) && !isset($at[$w['word']])) $at[$w['word']] = $where;
        };
        foreach (glob(__DIR__ . '/../data/levels/pack-*.json') ?: [] as $f) {
            $pack = json_decode((string) file_get_contents($f), true);
            foreach ($pack['levels'] ?? [] as $l) $add($l['words'] ?? [], 'level ' . ($l['level'] ?? '?'));
        }
        $daily = json_decode((string) @file_get_contents(__DIR__ . '/../data/daily/daily.json'), true);
        foreach ($daily['puzzles'] ?? [] as $d) $add($d['words'] ?? [], 'Daily Puzzle ' . ($d['day'] ?? '?'));
    }
    return $at[$word] ?? null;
}

// ---------- feedback ----------
/** What a player wrote, tidied: no control characters, at most one empty line in a row, $max characters. */
function written($v, int $max): string
{
    $s = str_replace(["\r\n", "\r"], "\n", text($v));
    $s = (string) preg_replace('/[^\P{C}\n\x{200D}]+/u', '', $s); // (a zero-width joiner stays: emoji are made with it)
    $s = (string) preg_replace("/\n{3,}/", "\n\n", $s);
    return trim(firstChars(trim($s), $max));
}

/**
 * How many things on the Feedback tab wait to be looked at: messages, and
 * words reported (one word counts once, however many players reported it).
 */
function feedbackWaiting(PDO $pdo): int
{
    return (int) $pdo->query("SELECT COUNT(DISTINCT CASE WHEN word = '' THEN id ELSE word END) FROM feedback WHERE done = 0")->fetchColumn();
}

/** Delete what was marked done more than FEEDBACK_KEPT days ago. Call inside a write transaction. */
function pruneFeedback(PDO $pdo, int $now): void
{
    $pdo->prepare('DELETE FROM feedback WHERE done > 0 AND done < ?')->execute([$now - FEEDBACK_KEPT * 86400]);
}

// ---------- events ----------
// The corner icons an event's popup can have (drawn by the game, js/events.js)
const EVENT_ICONS = ['holly', 'snowflake', 'star', 'heart', 'pumpkin', 'party', 'none'];
const EVENT_MESSAGE_MAX = 200;
const EVENT_HINTS_MAX = 1000;
const EVENT_ROCKETS_MAX = 100;

/** Today on the server's own clock and time zone (PHP's date.timezone), as YYYY-MM-DD. */
function eventToday(): string
{
    return date('Y-m-d');
}

// What an event does while it's on, besides its gift (the game: js/events.js)
const EVENT_BOOSTS = ['doubleHints' => 'double_hints', 'doubleRockets' => 'double_rockets',
                      'halfRockets' => 'half_rockets', 'halfRepairs' => 'half_repairs'];

/** An event as the game gets it. */
function gameEvent(array $e): array
{
    $out = ['id' => (int) $e['id'], 'message' => $e['message'], 'icon' => $e['icon'],
        'freeHints' => (int) $e['free_hints'], 'rockets' => (int) $e['rockets'],
        'theme' => (string) ($e['theme'] ?? ''), 'themeChoice' => !empty($e['theme_choice']), 'ends' => $e['ends']];
    foreach (EVENT_BOOSTS as $key => $col) $out[$key] = !empty($e[$col]);
    return $out;
}

/** Events on `today` that `player` (a hashed ID) hasn't had yet, as the game shows them. */
function activeEvents(PDO $pdo, string $player, string $today): array
{
    $q = $pdo->prepare('SELECT e.* FROM events e WHERE e.deleted = 0 AND e.starts <= ? AND e.ends >= ?
                          AND NOT EXISTS (SELECT 1 FROM event_claims c WHERE c.event = e.id AND c.player = ?)
                        ORDER BY e.starts, e.id');
    $q->execute([$today, $today, $player]);
    return array_map('gameEvent', $q->fetchAll());
}

/**
 * Every event on today that changes play (double free hints or rockets, half
 * prices), for everyone, seen or not: what it does and how many seconds it
 * has left (to the end of its last day, on the server's clock).
 */
function eventBoosts(PDO $pdo, string $today): array
{
    $any = implode(' OR ', array_map(fn($c) => "$c = 1", EVENT_BOOSTS));
    $q = $pdo->prepare("SELECT * FROM events WHERE deleted = 0 AND starts <= ? AND ends >= ? AND ($any)");
    $q->execute([$today, $today]);
    $out = [];
    foreach ($q->fetchAll() as $e) {
        $b = ['id' => (int) $e['id'], 'endsIn' => max(0, strtotime($e['ends'] . ' +1 day') - time())];
        foreach (EVENT_BOOSTS as $key => $col) $b[$key] = !empty($e[$col]);
        $out[] = $b;
    }
    return $out;
}

/** The extra themes (js/themes.js, premium: true) as id => name, in the game's order. */
function premiumThemes(): array
{
    static $out = null;
    if ($out !== null) return $out;
    $js = (string) @file_get_contents(__DIR__ . '/../js/themes.js');
    preg_match_all('/theme\(\s*\'([a-z0-9-]+)\',\s*([\'"])(.*?)\2/s', $js, $m, PREG_OFFSET_CAPTURE);
    $out = [];
    $n = count($m[0]);
    for ($i = 0; $i < $n; $i++) {
        $from = $m[0][$i][1];
        $to = $i + 1 < $n ? $m[0][$i + 1][1] : strlen($js);
        if (preg_match('/premium:\s*true/', substr($js, $from, $to - $from))) $out[$m[1][$i][0]] = $m[3][$i][0];
    }
    return $out;
}

/** CONFIG.STARS from js/config.js (the game's star rules), or null if it can't be read. */
function starRules(): ?array
{
    $js = (string) @file_get_contents(__DIR__ . '/../js/config.js');
    $at = strpos($js, 'STARS: {');
    if ($at === false) return null;
    // the { ... } block, by counting braces
    $depth = 0;
    $start = $at + strlen('STARS: ');
    for ($i = $start; $i < strlen($js); $i++) {
        if ($js[$i] === '{') $depth++;
        if ($js[$i] === '}' && --$depth === 0) break;
    }
    $block = substr($js, $start, $i - $start + 1);
    $block = (string) preg_replace('~//[^\n]*~', '', $block); // comments
    $block = (string) preg_replace('/([{,]\s*)([A-Za-z_][A-Za-z_0-9]*|\d+)\s*:/', '$1"$2":', $block); // keys
    $block = (string) preg_replace('/,(\s*[}\]])/', '$1', $block); // trailing commas
    $rules = json_decode($block, true);
    $ok = is_array($rules) && is_array($rules['TIME_TIERS'] ?? null) && is_int($rules['MAX'] ?? null)
        && is_numeric($rules['TIER_BASE_WORDS'] ?? null) && is_numeric($rules['PER_EXTRA_LETTER'] ?? null);
    return $ok ? $rules : null;
}

/**
 * Stars the time alone earns on this puzzle: starTiers() and timeStars() in js/config.js. $rules:
 * from starRules(); $p: from puzzle().
 */
function timeStars(array $rules, array $p, float $timeMs): int
{
    $words = count($p['words']) ?: $rules['TIER_BASE_WORDS'];
    $letters = $p['letters'] ?: 4;
    $factor = max(1, $words / $rules['TIER_BASE_WORDS'])
        * (1 + $rules['PER_EXTRA_LETTER'] * max(0, $letters - 4))
        * ($p['daily'] ? ($rules['DAILY_TIME'] ?? 1) : ($rules['LETTER_TIME'][(string) $letters] ?? 1));
    $limit = 0;
    foreach ($rules['TIME_TIERS'] as $i => $sec) {
        $limit = max($limit + 5, round(($sec * $factor) / 5) * 5);
        if ($timeMs < $limit * 1000) return $rules['MAX'] - $i;
    }
    return $rules['MAX'] - count($rules['TIME_TIERS']);
}

/**
 * The app or website a score was played on, as the moderation page shows it: what the game sent ("Android app",
 * "lettersphere.net": placeName() in js/native.js). Older versions (1.0.6 and before) don't say, but where the
 * request comes from does. '' if that isn't one of ours.
 */
function playedOn($sent, string $origin): string
{
    if (is_string($sent) && preg_match('/^[^\p{C}]{1,40}/u', trim($sent), $m)) return $m[0];
    global $ALLOWED_ORIGINS;
    if (!in_array($origin, $ALLOWED_ORIGINS, true)) return '';
    if ($origin === 'https://localhost') return 'Android app';
    if ($origin === 'capacitor://localhost') return 'iOS app';
    if ($origin === 'tauri://localhost') return str_contains($_SERVER['HTTP_USER_AGENT'] ?? '', 'Mac') ? 'macOS app' : 'Linux app';
    $host = (string) parse_url($origin, PHP_URL_HOST);
    return $host === 'tauri.localhost' ? 'Windows app' : $host;
}

/** Why this score can't be real, or null if it could be. */
function implausible(string $level, int $stars, int $timeMs): ?string
{
    $p = puzzle($level);
    if ($p === null) return null; // the game's data isn't next to this script: can't tell
    if (!empty($p['missing'])) return 'no such level';
    $letters = array_sum(array_map('strlen', $p['words']));
    if ($timeMs < $letters * MIN_MS_PER_LETTER + count($p['words']) * MIN_MS_PER_WORD) return 'too fast';
    $rules = starRules();
    if ($rules !== null && $stars > timeStars($rules, $p, $timeMs * STAR_SLACK)) return 'too many stars';
    return null;
}

// ---------- Today / This week ----------
/** The current period key and when it ends: "day" from 00:00 UTC, "week" from Monday 00:00 UTC. */
function period(string $which, int $now): array
{
    $day = intdiv($now, 86400) * 86400;
    if ($which === 'day') return ['d' . gmdate('Y-m-d', $day), $day + 86400];
    $monday = $day - ((int) gmdate('N', $day) - 1) * 86400;
    return ['w' . gmdate('Y-m-d', $monday), $monday + 7 * 86400];
}

/**
 * Keep the score as the player's ($me) best of the period ($per: from period()); add any new stars
 * to their period total, if it's a numbered level's ($numbered) and not a Daily Puzzle's.
 */
function savePeriodScore(PDO $pdo, array $per, string $level, string $me, int $stars, int $timeMs, int $hints,
                         int $bonus, int $now, bool $numbered): void
{
    [$key, $ends] = $per;
    $q = $pdo->prepare('SELECT stars, time_ms, hints FROM period_scores WHERE period = ? AND level = ? AND player = ?');
    $q->execute([$key, $level, $me]);
    $old = $q->fetch();
    $q->closeCursor();
    $better = !$old || betterScore([$stars, $hints, $timeMs], [(int) $old['stars'], (int) $old['hints'], (int) $old['time_ms']]);
    if (!$better) return;
    $pdo->prepare('INSERT OR REPLACE INTO period_scores (period, level, player, stars, time_ms, hints, bonus, created, ends)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
        ->execute([$key, $level, $me, $stars, $timeMs, $hints, $bonus, $now, $ends]);
    $gain = $stars - ($old ? (int) $old['stars'] : 0);
    if ($numbered && $gain > 0) {
        $pdo->prepare('INSERT INTO period_stars (period, player, stars, stars_at, ends) VALUES (?, ?, ?, ?, ?)
                       ON CONFLICT(period, player) DO UPDATE SET stars = stars + excluded.stars, stars_at = excluded.stars_at')
            ->execute([$key, $me, $gain, $now, $ends]);
    }
}

// api/admin.php uses the functions above and handles its own requests
if (defined('LETTERSPHERE_LIB')) return;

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

$id = text($in['id'] ?? '');
if (!preg_match('/^\d{10}$/', $id)) fail(400, 'Bad player ID.');
$level = text($in['level'] ?? '');
$isLevel = preg_match('/^[1-9]\d{0,3}$/', $level) && (int) $level <= MAX_LEVEL;
$isDaily = preg_match('/^daily-(\d{4})-(\d\d)-(\d\d)$/', $level, $d) && checkdate((int) $d[2], (int) $d[3], (int) $d[1])
    && substr($level, 6) >= DAILY_FROM;
$action = $in['action'] ?? '';
if (!in_array($action, ['stars', 'global', 'events', 'claim', 'words', 'feedback'], true) && !$isLevel && !$isDaily) fail(400, 'Bad level.');
// "day" (Today), "week" (This week) or "all" (All time, the default)
$which = $in['period'] ?? 'all';
if (!in_array($which, ['day', 'week', 'all'], true)) fail(400, 'Bad period.');

try {
    $secret = secret($DATA_DIR);
    $pdo = db($DATA_DIR);
    $me = hashOf($id, $secret);
    $ip = hashOf('ip:' . clientAddress(), $secret);

    // Renamed since their last win? Viewing scores shows the new name straight
    // away. Only writes if it changed, and a change counts against the flood
    // guard like a score does (over the limit, the old name just stays).
    if ($action !== 'submit' && isset($in['name'])) {
        $name = playerName($pdo, $me, $in['name']);
        $q = $pdo->prepare('SELECT name FROM players WHERE player = ?');
        $q->execute([$me]);
        $old = $q->fetchColumn();
        $q->closeCursor();
        if ($old !== false && $old !== $name) {
            $pdo->exec('BEGIN IMMEDIATE');
            if (allowed($pdo, $ip, time())) {
                $pdo->prepare('UPDATE players SET name = ?, updated = ? WHERE player = ?')->execute([$name, time(), $me]);
            }
            $pdo->exec('COMMIT');
        }
    }

    // A level won: check the score (the cheat check), keep it if it's this player's best, update star totals and Global Stats.
    if ($action === 'submit') {
        $now = time();
        // a whole number the game sent, if it's there and from $min to $max; else null
        $int = fn($k, $min, $max) => is_int($in[$k] ?? null) && $in[$k] >= $min && $in[$k] <= $max ? $in[$k] : null;
        $stars = $int('stars', 0, 12);
        $timeMs = $int('timeMs', 0, 30 * 24 * 3600 * 1000); // the game caps it at 30 days
        $hints = $int('hints', 0, 500); // all hints, free ones too (they count in the ranking)
        // the free ones among them (sent since Global Stats; older apps: 0)
        $free = min($int('freeHints', 0, 500) ?? 0, $hints ?? 0);
        // free hints found and rockets on this play (sent since the Rocket item; older apps: 0)
        $fFound = $int('freeHintsFound', 0, 2000) ?? 0;
        $rFound = $int('rocketsFound', 0, 20) ?? 0;
        $rBought = $int('rocketsBought', 0, 500) ?? 0;
        $rUsed = $int('rocketsUsed', 0, 500) ?? 0;
        $rMega = min($int('megaRocketsUsed', 0, 500) ?? 0, $rUsed); // among the rockets used
        $bonus = $int('bonus', 0, 2000);
        if ($stars === null || $timeMs === null || $hints === null || $bonus === null) fail(400, 'Bad score.');
        $why = implausible($level, $stars, $timeMs);
        if ($why === 'no such level') fail(400, 'Bad level.');
        // (no more levels than there are: one made-up score can't claim 60,000 stars)
        $total = $int('totalStars', 0, 12 * lastLevel());
        $done = $int('levelsDone', 0, lastLevel());
        if ($total === null || $done === null || $total > 12 * $done) $total = $done = null; // ignored
        $highest = $int('highestLevel', 0, lastLevel());
        if ($highest !== null && $done !== null && $done > $highest) $total = $done = null; // can't add up
        // the theme's code: '01' to '99', then '100' and on (THEME_CODES in js/themes.js)
        $theme = is_string($in['theme'] ?? null) && preg_match('/^(\d\d|[1-9]\d\d)$/', $in['theme']) ? $in['theme'] : null;
        // Theme Shuffle on (true) or a theme the player picked (false); older apps don't say
        $shuffled = is_bool($in['shuffle'] ?? null) ? (int) $in['shuffle'] : null;
        // When it was played: a score played offline arrives later
        // (js/leaderboard.js keeps it until the game is online). It decides the
        // Today / This week lists and the Global Stats day. The game sends how
        // many seconds ago (playedAgo), so a phone with its clock set wrong
        // doesn't matter; 0.7.9 sent the time itself (playedAt); older apps
        // neither: now. Never in the future, nor more than 30 days back.
        // Ties on a level still go by when the score got here (`created`), so
        // an earlier time sent with a score can't put it ahead of anyone.
        $at = is_int($in['playedAgo'] ?? null) ? $now - $in['playedAgo']
            : (is_int($in['playedAt'] ?? null) ? $in['playedAt'] : $now);
        $at = max($now - 30 * 86400, min($now, $at));
        if ($isDaily) {
            // a daily puzzle from the future isn't possible (a day of slack for time zones)
            if (strtotime(substr($level, 6)) > $now + 86400) fail(400, 'Bad level.');
        }

        // One write transaction for the whole save. IMMEDIATE takes the write
        // lock first (waiting its turn, up to busy_timeout), so saves arriving
        // at the same moment queue up instead of failing with "database is locked".
        $pdo->exec('BEGIN IMMEDIATE');
        // a simple guard against floods: so many submits per address per 10 minutes
        if (!allowed($pdo, $ip, $now)) {
            $pdo->exec('ROLLBACK');
            fail(429, 'Too many scores at once — try again later.');
        }
        if ($why !== null) {
            // Noted for a look later (a month's worth, REJECTED_MAX at most, so
            // a flood of made-up scores can't grow the database), and turned away.
            $pdo->prepare('DELETE FROM rejected WHERE t < ?')->execute([$now - 30 * 86400]);
            $pdo->prepare('INSERT INTO rejected (t, level, player, name, stars, time_ms, hints, reason)
                           VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
                ->execute([$now, $level, $me, cleanName($in['name'] ?? ''), $stars, $timeMs, $hints, $why]);
            $pdo->exec('DELETE FROM rejected WHERE rowid IN (SELECT rowid FROM rejected ORDER BY t DESC, rowid DESC
                        LIMIT -1 OFFSET ' . REJECTED_MAX . ')');
            $pdo->exec('COMMIT');
            fail(422, 'Score not accepted.');
        }

        $pdo->prepare('INSERT INTO players (player, name, updated) VALUES (?, ?, ?)
                       ON CONFLICT(player) DO UPDATE SET name = excluded.name, updated = excluded.updated')
            ->execute([$me, playerName($pdo, $me, $in['name'] ?? ''), $now]);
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
        // Where they last played, by when it was: a score that waited on a phone doesn't go over a later one from a computer.
        $device = playedOn($in['device'] ?? null, $origin);
        if ($device !== '') {
            $pdo->prepare('UPDATE players SET device = ?, device_at = ? WHERE player = ? AND device_at <= ?')
                ->execute([$device, $at, $me, $at]);
        }
        // Global Stats: every score, replays too
        $q = $pdo->prepare('SELECT 1 FROM scores WHERE level = ? AND player = ?');
        $q->execute([$level, $me]);
        $first = $q->fetchColumn() === false;
        $q->closeCursor();
        $token = $first && $isLevel && in_array((int) $level, tokenLevels(), true);
        $pdo->prepare('INSERT INTO plays (t, level, player, stars, hints, free_hints, theme, first, token,
                                          free_hints_found, rockets_found, rockets_bought, rockets_used, mega_rockets_used,
                                          shuffled)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
            ->execute([$at, $level, $me, $stars, $hints - $free, $free, $theme, (int) $first, (int) $token,
                       $fFound, $rFound, $rBought, $rUsed, $rMega, $shuffled]);
        // Theme Stats: under Theme Shuffle, or the theme picked
        $statKey = $shuffled === 1 ? 'shuffle' : ($shuffled === 0 ? $theme : null);
        if ($statKey !== null) {
            $pdo->prepare('INSERT INTO theme_days (day, theme, scores) VALUES (?, ?, 1)
                           ON CONFLICT(day, theme) DO UPDATE SET scores = scores + 1')
                ->execute([intdiv($at, 86400) * 86400, $statKey]);
        }
        $pdo->prepare('INSERT INTO play_days (day, theme, scores, beaten, hints, free_hints, tokens,
                                              free_hints_found, rockets_found, rockets_bought, rockets_used,
                                              mega_rockets_used)
                       VALUES (?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                       ON CONFLICT(day, theme) DO UPDATE SET scores = scores + 1, beaten = beaten + excluded.beaten,
                         hints = hints + excluded.hints, free_hints = free_hints + excluded.free_hints,
                         tokens = tokens + excluded.tokens,
                         free_hints_found = free_hints_found + excluded.free_hints_found, rockets_found = rockets_found + excluded.rockets_found,
                         rockets_bought = rockets_bought + excluded.rockets_bought,
                         rockets_used = rockets_used + excluded.rockets_used,
                         mega_rockets_used = mega_rockets_used + excluded.mega_rockets_used')
            ->execute([intdiv($at, 86400) * 86400, $theme ?? '', (int) $first, $hints - $free, $free, (int) $token,
                       $fFound, $rFound, $rBought, $rUsed, $rMega]);
        // added the first time; replaced only by a better result
        $pdo->prepare('INSERT INTO scores (level, player, stars, time_ms, hints, bonus, created, theme)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                       ON CONFLICT(level, player) DO UPDATE SET
                         stars = excluded.stars, time_ms = excluded.time_ms, hints = excluded.hints,
                         bonus = excluded.bonus, created = excluded.created, theme = excluded.theme
                       WHERE excluded.stars > scores.stars
                          OR (excluded.stars = scores.stars AND (excluded.hints < scores.hints
                              OR (excluded.hints = scores.hints AND excluded.time_ms < scores.time_ms)))')
            ->execute([$level, $me, $stars, $timeMs, $hints, $bonus, $now, $theme]);
        // Today and This week: the day and week it was played in, if they aren't over yet
        $pdo->prepare('DELETE FROM period_scores WHERE ends <= ?')->execute([$now]);
        $pdo->prepare('DELETE FROM period_stars WHERE ends <= ?')->execute([$now]);
        foreach (['day', 'week'] as $which) {
            $per = period($which, $at);
            if ($per[1] > $now) savePeriodScore($pdo, $per, $level, $me, $stars, $timeMs, $hints, $bonus, $now, $isLevel);
        }
        $pdo->exec('COMMIT');
        reply(200, ['ok' => true]);
    }

    // A level's leaderboard: the top 25 for the period, and this player's own place.
    if ($action === 'top') {
        // The top 25, read straight from the scores_ranked index (ties: the score
        // sent first ranks higher: `created` in ORDER)
        // All time: scores; Today / This week: period_scores, same columns, one period
        [$table, $where, $args] = $which === 'all'
            ? ['scores', '', []]
            : ['period_scores', 'period = :per AND ', [':per' => period($which, time())[0]]];
        $q = $pdo->prepare(
            "SELECT s.player, p.name, p.total_stars AS all_stars, s.stars, s.time_ms, s.hints, s.bonus, s.created
             FROM $table s JOIN players p ON p.player = s.player
             WHERE " . str_replace('period', 's.period', $where) . 's.level = :level AND p.hidden = 0
             ORDER BY ' . ORDER . ' LIMIT 25'
        );
        $q->execute($args + [':level' => $level]);
        // one score as the game gets it
        $row = fn($r, $rank) => [
            'rank' => $rank,
            'name' => $r['name'],
            'stars' => (int) $r['stars'],
            'timeMs' => (int) $r['time_ms'],
            'hints' => (int) $r['hints'],
            'bonus' => (int) $r['bonus'],
            'date' => gmdate('c', (int) $r['created']),
            'me' => $r['player'] === $me,
            // the player's star total on the numbered levels: the game draws their Star Rank's badge from it
            'allStars' => (int) $r['all_stars'],
        ];
        $top = [];
        foreach ($q->fetchAll() as $i => $r) $top[] = $row($r, $i + 1);
        // this player's own score, ranked by counting the scores ahead of it
        // (shown even when it's not in the top 25)
        $mine = [];
        $q = $pdo->prepare("SELECT s.*, p.name, p.total_stars AS all_stars FROM $table s JOIN players p ON p.player = s.player
                            WHERE " . str_replace('period', 's.period', $where) . 's.level = :level AND s.player = :me');
        $q->execute($args + [':level' => $level, ':me' => $me]);
        if ($r = $q->fetch()) {
            $ahead = $pdo->prepare("SELECT COUNT(*) FROM $table WHERE $where level = :level AND " . NOT_HIDDEN
                                   . ' AND (' . AHEAD . ')');
            $ahead->execute($args + [':level' => $level, ':s' => $r['stars'], ':t' => $r['time_ms'], ':h' => $r['hints'],
                             ':c' => $r['created'], ':p' => $me]);
            $mine[] = $row($r, (int) $ahead->fetchColumn() + 1);
        }
        $count = $pdo->prepare("SELECT COUNT(*) FROM $table WHERE $where level = :level AND " . NOT_HIDDEN);
        $count->execute($args + [':level' => $level]);
        reply(200, ['top' => $top, 'mine' => $mine, 'players' => (int) $count->fetchColumn()]);
    }

    // The game starting: events to show this player, and what every event on today does to play.
    if ($action === 'events') {
        $today = eventToday();
        reply(200, ['events' => activeEvents($pdo, $me, $today), 'boosts' => eventBoosts($pdo, $today)]);
    }

    if ($action === 'words') {
        reply(200, wordChanges($pdo)); // (the Words tab's changes to the word list)
    }

    if ($action === 'claim') {
        // Only for an event that's on (or ended in the last week, for a game
        // that showed it offline and is sending this late), once per player.
        $event = $in['event'] ?? null;
        if (!is_int($event) || $event < 1) fail(400, 'Bad event.');
        $now = time();
        $q = $pdo->prepare('SELECT 1 FROM events WHERE id = ? AND deleted = 0 AND starts <= ? AND ends >= ?');
        $q->execute([$event, eventToday(), date('Y-m-d', $now - 7 * 86400)]);
        $on = $q->fetchColumn() !== false;
        $q->closeCursor();
        if (!$on) fail(404, 'No such event.');
        $pdo->exec('BEGIN IMMEDIATE');
        // the same guard against floods as scores
        if (!allowed($pdo, $ip, $now)) {
            $pdo->exec('ROLLBACK');
            fail(429, 'Too many at once — try again later.');
        }
        $pdo->prepare('INSERT OR IGNORE INTO event_claims (event, player, t) VALUES (?, ?, ?)')->execute([$event, $me, $now]);
        $pdo->exec('COMMIT');
        reply(200, ['ok' => true]);
    }

    // A message from Options, or a report of a word or a clue: kept for the moderation page's Feedback tab.
    if ($action === 'feedback') {
        $now = time();
        $kind = text($in['kind'] ?? '');
        $reason = text($in['reason'] ?? '');
        $word = strtolower(text($in['word'] ?? ''));
        $key = text($in['key'] ?? '');
        $message = written($in['text'] ?? '', FEEDBACK_MAX);
        if (!in_array($reason, FEEDBACK_KINDS[$kind] ?? [], true) || !preg_match('/^[A-Za-z0-9-]{16,40}$/', $key)) fail(422, 'Bad feedback.');
        // (only a report has a word, and only a report that says why can do without a message)
        $report = $kind === 'word' || $kind === 'clue';
        if ($report ? !preg_match('/^[a-z]{' . WORD_MIN . ',' . WORD_MAX . '}$/', $word) : $word !== '') fail(422, 'Bad word.');
        if ($message === '' && (!$report || $reason === 'other')) fail(422, 'Nothing written.');
        $about = [];
        foreach (FEEDBACK_ABOUT as $k) {
            $v = written(is_array($in['about'] ?? null) ? $in['about'][$k] ?? '' : '', 60);
            if ($v !== '') $about[$k] = str_replace("\n", ' ', $v);
        }
        // (written without a connection, it arrives later)
        $ago = is_int($in['ago'] ?? null) ? max(0, min(60 * 86400, $in['ago'])) : 0;

        $pdo->exec('BEGIN IMMEDIATE');
        pruneFeedback($pdo, $now);
        // it's here already (the game didn't hear that the first time): that's fine
        $q = $pdo->prepare('SELECT 1 FROM feedback WHERE player = ? AND key = ?');
        $q->execute([$me, $key]);
        $have = $q->fetchColumn() !== false;
        $q->closeCursor();
        if ($have) {
            $pdo->exec('COMMIT');
            reply(200, ['ok' => true]);
        }
        $q = $pdo->prepare('SELECT (SELECT COUNT(*) FROM feedback WHERE player = ? AND t > ?) AS today,
                                   (SELECT COUNT(*) FROM feedback WHERE done = 0) AS open');
        $q->execute([$me, $now - 86400]);
        $sent = $q->fetch();
        $q->closeCursor();
        if ($sent['today'] >= FEEDBACK_DAY || $sent['open'] >= FEEDBACK_OPEN
            || !allowed($pdo, hashOf('feedback:' . clientAddress(), $secret), $now, FEEDBACK_RATE)) {
            $pdo->exec('ROLLBACK');
            fail(429, 'Too many messages at once — try again later.');
        }
        // (a player's new report of the same word takes the place of the one before, if that's still waiting)
        if ($report) {
            $pdo->prepare('DELETE FROM feedback WHERE player = ? AND word = ? AND kind = ? AND done = 0')->execute([$me, $word, $kind]);
        }
        $pdo->prepare('INSERT INTO feedback (t, player, key, name, kind, reason, word, message, level, about)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
            ->execute([$now - $ago, $me, $key, cleanName($in['name'] ?? ''), $kind, $reason, $word, $message,
                       $isLevel || $isDaily ? $level : '', json_encode($about, JSON_UNESCAPED_UNICODE | JSON_FORCE_OBJECT)]);
        $pdo->exec('COMMIT');
        reply(200, ['ok' => true]);
    }

    if ($action === 'global') {
        // Worked out at most once a minute, whoever asks, and by one request at
        // a time: while one works them out, the others get the last numbers.
        $file = "$DATA_DIR/global-stats.json";
        // the numbers kept from the last time, with when that was; null if there are none
        $read = function () use ($file) {
            $c = json_decode((string) @file_get_contents($file), true);
            return is_array($c) && is_array($c['stats'] ?? null) && is_int($c['made'] ?? null) ? $c : null;
        };
        $cached = $read();
        if ($cached && $cached['made'] > time() - 60 && $cached['made'] <= time()) reply(200, $cached['stats']);
        $lock = @fopen("$DATA_DIR/global-stats.lock", 'c');
        if ($lock && !flock($lock, LOCK_EX | LOCK_NB)) {
            if ($cached) reply(200, $cached['stats']); // being worked out: the last numbers
            flock($lock, LOCK_EX); // none yet: wait for that request's
            $cached = $read();
            if ($cached && $cached['made'] > time() - 60) reply(200, $cached['stats']);
        }
        $stats = globalStats($pdo, time());
        // written whole, then swapped in, so a reader never sees half a file
        $tmp = "$file." . bin2hex(random_bytes(4));
        if (@file_put_contents($tmp, json_encode(['made' => time(), 'stats' => $stats])) !== false) @rename($tmp, $file);
        else @unlink($tmp);
        if ($lock) flock($lock, LOCK_UN);
        reply(200, $stats);
    }

    // The Stars leaderboard: star totals, 25 a page, and this player's own place.
    if ($action === 'stars') {
        // Most stars first; a tie goes to whoever got there first. One page of
        // 25, read straight from the players_stars index.
        $offset = $in['offset'] ?? 0;
        if (!is_int($offset) || $offset < 0 || $offset >= STARS_MAX) fail(400, 'Bad offset.');
        // All time: players' totals; Today / This week: stars won in the period
        // (each level's best of the period counts), from period_stars
        $per = $which === 'all' ? null : period($which, time())[0];
        $q = $pdo->prepare($per === null
            ? 'SELECT player, name, total_stars, total_stars AS all_stars, highest_level FROM players
               WHERE total_stars > 0 AND hidden = 0
               ORDER BY total_stars DESC, stars_at, player LIMIT :n OFFSET :o'
            : 'SELECT t.player, p.name, t.stars AS total_stars, p.total_stars AS all_stars, p.highest_level FROM period_stars t
               JOIN players p ON p.player = t.player WHERE t.period = :per AND t.stars > 0 AND p.hidden = 0
               ORDER BY t.stars DESC, t.stars_at, t.player LIMIT :n OFFSET :o');
        $q->bindValue(':n', min(STARS_PAGE, STARS_MAX - $offset), PDO::PARAM_INT);
        $q->bindValue(':o', $offset, PDO::PARAM_INT);
        if ($per !== null) $q->bindValue(':per', $per);
        $q->execute();
        // one player as the game gets them
        $row = fn($r, $rank) => [
            'rank' => $rank,
            'name' => $r['name'],
            'stars' => (int) $r['total_stars'],
            'highest' => (int) $r['highest_level'],
            'me' => $r['player'] === $me,
            // (their all-time total, for their Star Rank's badge: `stars` is the period's on Today / This week)
            'allStars' => (int) $r['all_stars'],
        ];
        $top = [];
        foreach ($q->fetchAll() as $i => $r) $top[] = $row($r, $offset + $i + 1);
        $mine = [];
        if ($per === null) {
            $q = $pdo->prepare('SELECT player, name, total_stars, total_stars AS all_stars, highest_level, stars_at
                                FROM players WHERE player = ? AND total_stars > 0');
            $q->execute([$me]);
        } else {
            $q = $pdo->prepare('SELECT t.player, p.name, t.stars AS total_stars, p.total_stars AS all_stars,
                                       p.highest_level, t.stars_at
                                FROM period_stars t JOIN players p ON p.player = t.player
                                WHERE t.period = ? AND t.player = ? AND t.stars > 0');
            $q->execute([$per, $me]);
        }
        if ($r = $q->fetch()) {
            $ahead = $pdo->prepare($per === null
                ? 'SELECT COUNT(*) FROM players WHERE hidden = 0 AND (total_stars > :s
                   OR (total_stars = :s AND (stars_at < :a OR (stars_at = :a AND player < :p))))'
                : 'SELECT COUNT(*) FROM period_stars WHERE period = :per AND ' . NOT_HIDDEN . ' AND (stars > :s
                   OR (stars = :s AND (stars_at < :a OR (stars_at = :a AND player < :p))))');
            $ahead->execute([':s' => $r['total_stars'], ':a' => $r['stars_at'], ':p' => $me] + ($per === null ? [] : [':per' => $per]));
            $mine[] = $row($r, (int) $ahead->fetchColumn() + 1);
        }
        if ($per === null) {
            $players = (int) $pdo->query('SELECT COUNT(*) FROM players WHERE total_stars > 0 AND hidden = 0')->fetchColumn();
        } else {
            $c = $pdo->prepare('SELECT COUNT(*) FROM period_stars WHERE period = ? AND stars > 0 AND ' . NOT_HIDDEN);
            $c->execute([$per]);
            $players = (int) $c->fetchColumn();
        }
        reply(200, ['top' => $top, 'mine' => $mine, 'players' => $players]);
    }

    fail(400, 'Unknown action.');
} catch (Throwable $e) {
    // undo a half-done save (does nothing if no transaction is open)
    if (isset($pdo)) {
        try {
            $pdo->exec('ROLLBACK');
        } catch (Throwable $ignored) {
        }
    }
    error_log('Lettersphere leaderboard: ' . $e->getMessage());
    fail(500, 'Leaderboard error.');
}
