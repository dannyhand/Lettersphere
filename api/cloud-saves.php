<?php
// Lettersphere cloud saves: what api/cloud.php (the game) and api/admin.php
// (the moderation page) both need. Asked for on its own it does nothing: it
// only defines functions.
//
// The saves database, $dir/cloud.sqlite:
//   saves  one row per cloud code: the save as the game sent it
//   kept   saves whose player switched cloud save off (see below)
//   hits   requests counted per address
//
// A save that's switched off isn't thrown away at once. It's written out to
// $dir/removed-saves/ as a backup file, the same as the game's own Options →
// Backup → Export to file makes (so Import from file reads it), named with
// the player's name and the date and time it was put there (UTC):
//   Danny 2026-12-23 16-41-07.json
// and stays KEPT_DAYS days in case the player wants it back; then it's
// deleted. The `kept` table remembers which file belongs to which code (one
// kept copy per code) and what the save was, for the moderation page's list.
// The folder is beside the database, outside what the web server shows.

declare(strict_types=1);

const KEPT_DAYS = 30; // how long a switched-off save is kept (privacy/ says so too)
const KEPT_FOLDER = 'removed-saves';
// The most a save may unpack to. (A full one is under 2 MB. Without a limit, a
// small file made to unpack to gigabytes would stop the script.)
const MAX_UNPACKED = 24 * 1024 * 1024;

/** The cloud saves database ($dir/cloud.sqlite), its tables made or brought up to date on first use. */
function cloudDb(string $dir): PDO
{
    $pdo = new PDO("sqlite:$dir/cloud.sqlite");
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    $pdo->exec('PRAGMA busy_timeout = 5000');
    $pdo->exec('PRAGMA journal_mode = WAL');
    if ((int) $pdo->query('PRAGMA user_version')->fetchColumn() < 3) {
        // (only ever adds tables: nothing that's there is changed)
        $pdo->exec('BEGIN IMMEDIATE');
        $pdo->exec(
            'CREATE TABLE IF NOT EXISTS saves (
                code TEXT PRIMARY KEY,      -- keyed hash of the code
                data BLOB NOT NULL,         -- the save, as the game sent it
                enc TEXT NOT NULL,          -- "gzip" or "json"
                summary TEXT NOT NULL,      -- small JSON shown before loading it
                progress INTEGER NOT NULL,  -- levels + daily puzzles done
                updated INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS hits (
                ip TEXT NOT NULL,           -- keyed hash of the IP address
                kind TEXT NOT NULL,         -- "put", "get" or "new"
                t INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS kept (
                code TEXT PRIMARY KEY,      -- keyed hash of the code the save was under
                file TEXT NOT NULL,         -- its file in removed-saves/
                summary TEXT NOT NULL,      -- as in saves
                saved INTEGER NOT NULL,     -- when the save was last updated
                removed INTEGER NOT NULL    -- when cloud save was switched off
            );
            CREATE INDEX IF NOT EXISTS hits_ip ON hits (ip, kind, t);
            CREATE INDEX IF NOT EXISTS saves_updated ON saves (updated);
            CREATE INDEX IF NOT EXISTS kept_removed ON kept (removed);
            PRAGMA user_version = 3;'
        );
        $pdo->exec('COMMIT');
    }
    return $pdo;
}

/**
 * A save as the text of a backup file (JSON), from how the database holds it:
 * the text itself ("json"), or gzip in base64 ("gzip"). null if it can't be
 * unpacked (damaged, far too big, or this PHP has no zlib).
 */
function saveText(string $data, string $enc): ?string
{
    if ($enc === 'json') return $data;
    if ($enc !== 'gzip' || !function_exists('gzdecode')) return null;
    $bytes = base64_decode($data, true);
    if ($bytes === false) return null;
    $text = @gzdecode($bytes, MAX_UNPACKED);
    return is_string($text) && $text !== '' ? $text : null;
}

/**
 * The file name for a player's save put away (or exported) at time $t: their
 * name and the date and time (UTC), "Danny 2026-12-23 16-41-07.json". The
 * name comes from the player, so only letters, digits, spaces and . _ - of
 * it are used (nothing that could mean a folder, or that Windows refuses).
 */
function saveFileName(string $name, int $t): string
{
    $clean = (string) preg_replace('/[^\p{L}\p{N} ._\-]+/u', '_', $name);
    $clean = trim((string) preg_replace('/\s+/u', ' ', $clean), ' .');
    if ($clean === '' || !preg_match('/^.{1,40}/us', $clean, $m)) $m = ['Player'];
    return trim($m[0], ' .') . ' ' . gmdate('Y-m-d H-i-s', $t) . '.json';
}

/** The folder kept saves are in, made if need be; null (and a line in the server's log) if it can't be. */
function keptFolder(string $dir): ?string
{
    $folder = "$dir/" . KEPT_FOLDER;
    if (is_dir($folder) || @mkdir($folder, 0750)) return $folder;
    error_log("Lettersphere cloud: can't make $folder");
    return null;
}

/**
 * Put a save away as a file, for KEPT_DAYS days, as its player switches cloud
 * save off. $key: the keyed hash of its code; $row: its row in `saves`
 * (data, enc, summary, updated). An earlier copy kept for the same code is
 * replaced. Returns the file's name, or null if it couldn't be kept (the
 * reason goes in the server's log). Call inside a transaction.
 */
function keepSave(PDO $pdo, string $dir, string $key, array $row, int $now): ?string
{
    $folder = keptFolder($dir);
    if ($folder === null) return null;
    $text = saveText((string) $row['data'], (string) $row['enc']);
    if ($text === null) {
        error_log('Lettersphere cloud: a switched-off save could not be unpacked, so no copy was kept');
        return null;
    }
    $summary = json_decode((string) $row['summary'], true);
    $base = saveFileName(is_array($summary) ? (string) ($summary['name'] ?? '') : '', $now);
    // (two players of one name in the same second: "... (2).json")
    $file = $base;
    for ($i = 2; file_exists("$folder/$file"); $i++) $file = substr($base, 0, -5) . " ($i).json";
    // written under another name first, so a half-written file is never taken for a save
    $tmp = "$folder/." . bin2hex(random_bytes(6)) . '.part';
    if (@file_put_contents($tmp, $text, LOCK_EX) === false || !@rename($tmp, "$folder/$file")) {
        @unlink($tmp);
        error_log("Lettersphere cloud: can't write a kept save in $folder");
        return null;
    }
    @chmod("$folder/$file", 0640);
    $q = $pdo->prepare('SELECT file FROM kept WHERE code = ?');
    $q->execute([$key]);
    $old = $q->fetchColumn();
    $q->closeCursor();
    if (is_string($old) && $old !== $file) @unlink("$folder/" . basename($old));
    $pdo->prepare('INSERT OR REPLACE INTO kept (code, file, summary, saved, removed) VALUES (?, ?, ?, ?, ?)')
        ->execute([$key, $file, (string) $row['summary'], (int) $row['updated'], $now]);
    return $file;
}

/** Delete the kept saves whose KEPT_DAYS are up: their files, then their rows. Call inside a transaction. */
function pruneKept(PDO $pdo, string $dir, int $now): void
{
    $before = $now - KEPT_DAYS * 86400;
    $q = $pdo->prepare('SELECT file FROM kept WHERE removed < ?');
    $q->execute([$before]);
    $files = $q->fetchAll(PDO::FETCH_COLUMN);
    if (!$files) return;
    foreach ($files as $file) @unlink("$dir/" . KEPT_FOLDER . '/' . basename((string) $file));
    $pdo->prepare('DELETE FROM kept WHERE removed < ?')->execute([$before]);
}
