// Answer words: every word that's an answer in a puzzle, ranked by how many
// puzzles use it (levels, Daily Puzzles or both), with the share of those
// puzzles. Tap a word for the puzzles it's in, each a link to it solved on the
// solutions page. For finding overused words to swap out of the puzzles.
import { CONFIG } from '../js/config.js';
import { Settings } from '../js/storage.js';
import { applyTheme } from '../js/themes.js';
import { Levels } from '../js/levels.js';

const $ = (id) => document.getElementById(id);
Levels.base = '../';
applyTheme(Settings.get('theme'));

const PAGE = 200; // rows shown at first, and per "Show more"
// word -> { levels: [numbers], daily: [day numbers] }
const uses = new Map();
let counts = { levels: 0, daily: 0 };
let shown = PAGE;

/** Note each answer of a puzzle: `kind` = 'levels' or 'daily', `n` = its number. */
function add(puzzle, kind, n) {
  for (const { word } of puzzle.words) {
    if (!uses.has(word)) uses.set(word, { levels: [], daily: [] });
    uses.get(word)[kind].push(n);
  }
}

async function load() {
  await Levels.init();
  const total = Levels.total();
  // every pack at once (Levels.get() fetches each pack once)
  const levels = await Promise.all(Array.from({ length: total }, (_, i) => Levels.get(i + 1)));
  for (const l of levels) if (l) add(l, 'levels', l.level);
  counts.levels = levels.filter(Boolean).length;
  const daily = await (await fetch(`../data/daily/daily.json?v=${CONFIG.VERSION}`)).json();
  for (const p of daily.puzzles) add(p, 'daily', p.day);
  counts.daily = daily.puzzles.length;
  // the length filter: every answer length there is
  const lengths = [...new Set([...uses.keys()].map((w) => w.length))].sort((a, b) => a - b);
  for (const n of lengths)
    $('len').insertAdjacentHTML('beforeend', `<option value="${n}">${n} letters</option>`);
}

/** The puzzles a word is in, for the scope picked. */
function where(u, scope) {
  if (scope === 'levels') return { levels: u.levels, daily: [] };
  if (scope === 'daily') return { levels: [], daily: u.daily };
  return u;
}

function render() {
  const scope = $('scope').value;
  const len = Number($('len').value);
  const find = $('find').value.trim().toLowerCase();
  const puzzles = scope === 'all' ? counts.levels + counts.daily : counts[scope];
  const list = [];
  for (const [word, u] of uses) {
    const w = where(u, scope);
    const n = w.levels.length + w.daily.length;
    if (!n || (len && word.length !== len)) continue;
    list.push({ word, n, w });
  }
  // most used first; ties in A–Z order. Ranks are over the whole list (with
  // the length picked), so finding a word shows its real place.
  list.sort((a, b) => b.n - a.n || a.word.localeCompare(b.word));
  list.forEach((r, i) => (r.rank = i + 1));
  const rows = find ? list.filter((r) => r.word.includes(find)) : list;
  const top = list[0]?.n || 1;
  $('summary').textContent =
    `${puzzles.toLocaleString()} ${scope === 'daily' ? 'Daily Puzzles' : scope === 'all' ? 'puzzles' : 'levels'} · ` +
    `${list.length.toLocaleString()} different answer words` +
    (find ? ` · ${rows.length.toLocaleString()} found` : '');
  $('rows').innerHTML = rows
    .slice(0, shown)
    .map(
      (r) =>
        `<tr class="word" data-word="${r.word}"><td class="rank">${r.rank}</td><td class="w">${r.word}</td>` +
        `<td>${r.n}</td><td class="pct">${((r.n / puzzles) * 100).toFixed(1)}%<i style="width:${Math.max(4, (r.n / top) * 100)}%"></i></td></tr>`
    )
    .join('');
  $('more').hidden = rows.length <= shown;
}

/** Show (or hide) the puzzles under a word's row. */
function toggle(tr) {
  const next = tr.nextElementSibling;
  if (next?.classList.contains('aw-where')) {
    next.remove();
    tr.classList.remove('open');
    return;
  }
  const w = where(uses.get(tr.dataset.word), $('scope').value);
  const links = [
    ...w.levels.map((n) => `<a href="./#${n}">${n}</a>`),
    ...w.daily.map((d) => `<a href="./#d${d}">Daily ${d}</a>`),
  ].join(' ');
  tr.classList.add('open');
  tr.insertAdjacentHTML('afterend', `<tr class="aw-where"><td></td><td colspan="3">${links}</td></tr>`);
}

load().then(
  () => {
    render();
    for (const id of ['scope', 'len', 'find']) {
      $(id).addEventListener('input', () => {
        shown = PAGE;
        render();
      });
    }
    $('more').addEventListener('click', () => {
      shown += PAGE;
      render();
    });
    $('rows').addEventListener('click', (e) => {
      const tr = e.target.closest('tr.word');
      if (tr) toggle(tr);
    });
  },
  () => ($('summary').textContent = "Couldn't load the puzzles.")
);
