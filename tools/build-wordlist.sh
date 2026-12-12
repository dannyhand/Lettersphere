#!/usr/bin/env bash
# Rebuild data/words/ from the latest English Wiktionary extract (kaikki.org / wiktextract).
# Needs: curl, gunzip, python3, and `pip install orjson`. Takes about a minute.
set -euo pipefail
cd "$(dirname "$0")"
curl -s -H 'Accept-Encoding: gzip' https://kaikki.org/dictionary/English/kaikki.org-dictionary-English.jsonl \
  | gunzip | python3 extract.py > wiktionary-words.tsv
python3 filter.py wiktionary-words.tsv ../data/words
# definitions; also lists words removed for sexual content (tools/sexual-words.txt)
python3 build-definitions.py
python3 filter.py wiktionary-words.tsv ../data/words
rm wiktionary-words.tsv
