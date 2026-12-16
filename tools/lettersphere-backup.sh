#!/bin/sh
# Nightly backup of the Lettersphere server data: the leaderboard and cloud-save
# databases, and the secret key their player IDs and cloud codes are hashed with
# (without it a restored database matches no one). Run by cron (see
# tools/lettersphere-backup.cron); install steps are in the README.
#
# Each run makes /var/backups/lettersphere/lettersphere-YYYY-MM-DD.tar.gz.
# Kept: every day for 14 days, then Sundays for 12 weeks; older ones are deleted.
# The databases are copied with SQLite's own backup (PHP's SQLite3::backup), so
# the copy is consistent even while players are sending scores, and each copy is
# checked before it's kept. Backups hold the secret key: root-only (umask 077).
set -eu

DATA="${LETTERSPHERE_DATA:-/var/lib/lettersphere}"
DEST="${LETTERSPHERE_BACKUPS:-/var/backups/lettersphere}"
KEEP_DAYS=14
KEEP_WEEKS=12

umask 077
mkdir -p "$DEST"
chmod 700 "$DEST"
stamp=$(date -u +%Y-%m-%d)
work=$(mktemp -d "$DEST/.work.XXXXXX")
trap 'rm -rf "$work"' EXIT

# copy each database that exists, then check the copy
php -r '
  [$_, $from, $to] = $argv;
  foreach (["leaderboard", "cloud"] as $name) {
    $src = "$from/$name.sqlite";
    if (!is_file($src)) { echo "$name.sqlite: not there yet, skipped\n"; continue; }
    $db = new SQLite3($src, SQLITE3_OPEN_READONLY);
    $db->busyTimeout(30000);
    $copy = new SQLite3("$to/$name.sqlite");
    if (!$db->backup($copy)) { fwrite(STDERR, "$name.sqlite: backup failed\n"); exit(1); }
    $ok = $copy->querySingle("PRAGMA integrity_check");
    if ($ok !== "ok") { fwrite(STDERR, "$name.sqlite: copy failed its check: $ok\n"); exit(1); }
    $copy->close();
    $db->close();
    echo "$name.sqlite: copied and checked\n";
  }
' -- "$DATA" "$work"
if [ -f "$DATA/secret" ]; then cp "$DATA/secret" "$work/secret"; fi
# the moderation page's password (hashed), if one is set
if [ -f "$DATA/admin-password" ]; then cp "$DATA/admin-password" "$work/admin-password"; fi

tar -czf "$DEST/.lettersphere-$stamp.tar.gz.part" -C "$work" .
mv "$DEST/.lettersphere-$stamp.tar.gz.part" "$DEST/lettersphere-$stamp.tar.gz"
echo "saved $DEST/lettersphere-$stamp.tar.gz ($(du -h "$DEST/lettersphere-$stamp.tar.gz" | cut -f1))"

# thin out old backups: keep the last KEEP_DAYS days, and Sundays for KEEP_WEEKS weeks
today=$(date -u +%s)
for f in "$DEST"/lettersphere-????-??-??.tar.gz; do
  [ -e "$f" ] || continue
  day=$(basename "$f" .tar.gz | sed 's/^lettersphere-//')
  when=$(date -u -d "$day" +%s 2>/dev/null) || continue
  age=$(( (today - when) / 86400 ))
  [ "$age" -le "$KEEP_DAYS" ] && continue
  if [ "$(date -u -d "$day" +%u)" = 7 ] && [ "$age" -le $((KEEP_WEEKS * 7)) ]; then continue; fi
  rm -f "$f" && echo "removed old backup $(basename "$f")"
done
