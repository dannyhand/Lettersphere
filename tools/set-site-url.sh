#!/usr/bin/env bash
# Point a copy of Lettersphere's share link at a different web address.
#
# The link added to shared results (SITE in js/app.js) is the one line that
# needs the game's full address. Everything else (offline cache, app manifest,
# data files) is relative and works from any folder or domain.
#
# The canonical link and link-preview tags in index.html always name the main
# address, https://lettersphere.net/, whichever copy serves them, so search
# engines list the game once and shared links show the same preview. This
# script leaves them alone; if the main address ever changes, edit them by hand
# (and robots.txt, sitemap.xml and privacy/index.html).
#
# Usage, from the folder that holds index.html:
#   bash set-site-url.sh                          -> https://lettersphere.net/
#   bash set-site-url.sh https://example.com/game/
#   bash set-site-url.sh https://lettersphere.net/ /var/www/lettersphere/dotnet
#
# Safe to run more than once: it reads the address currently in js/app.js and
# swaps it for the new one, so it can also switch a copy back.

set -euo pipefail

NEW="${1:-https://lettersphere.net/}"
DIR="${2:-.}"
[[ "$NEW" == */ ]] || NEW="$NEW/" # always end with a slash
if [[ ! "$NEW" =~ ^https?://[^[:space:]\|]+/$ ]]; then
  echo "That doesn't look like a web address: $NEW" >&2
  exit 1
fi

cd "$DIR"
FILES=(js/app.js)
for f in "${FILES[@]}"; do
  if [[ ! -f "$f" ]]; then
    echo "Can't find $f here ($(pwd)). Run this in the Lettersphere folder, or pass the folder as the 2nd argument." >&2
    exit 1
  fi
done

# The address this copy uses now, e.g. https://dannyhand.us/lettersphere/
OLD=$(sed -n "s/^const SITE = '\([^']*\)';.*/\1/p" js/app.js)
if [[ -z "$OLD" ]]; then
  echo "Couldn't find the SITE line in js/app.js." >&2
  exit 1
fi
if [[ "$OLD" == "$NEW" ]]; then
  echo "Already set to $NEW - nothing to change."
  exit 0
fi

# Escape for sed: the old address as a pattern, the new one as a replacement.
OLD_RE=$(printf '%s' "$OLD" | sed 's/[][\.*^$|]/\\&/g')
NEW_RE=$(printf '%s' "$NEW" | sed 's/[\&|]/\\&/g')

echo "Changing $OLD -> $NEW"
total=0
for f in "${FILES[@]}"; do
  n=$(grep -c -- "$OLD" "$f" || true)
  sed -i "s|$OLD_RE|$NEW_RE|g" "$f"
  echo "  $f: $n line(s)"
  total=$((total + n))
done

# (Skipped when the new address contains the old one, e.g. adding /beta/.)
left=""
[[ "$NEW" == *"$OLD"* ]] || left=$(grep -l -- "$OLD" "${FILES[@]}" || true)
if [[ -n "$left" ]]; then
  echo "Some lines still have the old address in: $left" >&2
  exit 1
fi
echo "Done: $total line(s) updated."
