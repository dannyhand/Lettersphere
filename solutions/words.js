// Answer words: every word that's an answer in a puzzle, ranked by how many
// puzzles use it (levels, Daily Puzzles or both), with the share of those
// puzzles. Tap a word for the puzzles it's in, each a link to it solved on the
// solutions page. For finding overused words to swap out of the puzzles.
import { CONFIG } from '../js/config.js';
import { Settings } from '../js/storage.js';
import { applyTheme } from '../js/themes.js';
import { Levels } from '../js/levels.js';

/** The element with this id. */
const $ = (id) => document.getElementById(id);
Levels.base = '../';
applyTheme(Settings.get('theme'));

const PAGE = 200; // rows shown at first, and per "Show more"
// Level ranges to count in (any number at once; all at first). The last one
// runs to the highest level there is.
const RANGES = [
  [1, 4],
  [5, 14],
  [15, 50],
  [51, 100],
  [101, 160],
  [161, 230],
  [231, 310],
  [311, 400],
  [401, Infinity],
];
// word -> { levels: [numbers], daily: [day numbers] }
const uses = new Map();
let counts = { numbers: [], daily: 0 };
let shown = PAGE;

/** Note each answer of a puzzle: `kind` = 'levels' or 'daily', `n` = its number. */
function add(puzzle, kind, n) {
  for (const { word } of puzzle.words) {
    if (!uses.has(word)) uses.set(word, { levels: [], daily: [] });
    uses.get(word)[kind].push(n);
  }
}

/**
 * Read every level and every Daily Puzzle and note each one's answers (add),
 * then build the two filters that depend on what was found: a checkbox for
 * each range of levels (all ticked), and a choice of answer length.
 */
async function load() {
  await Levels.init();
  const total = Levels.total();
  // every pack at once (Levels.get() fetches each pack once)
  const levels = await Promise.all(Array.from({ length: total }, (_, i) => Levels.get(i + 1)));
  for (const l of levels) if (l) add(l, 'levels', l.level);
  counts.numbers = levels.filter(Boolean).map((l) => l.level); // for the ranges' share
  const daily = await (await fetch(`../data/daily/daily.json?v=${CONFIG.VERSION}`)).json();
  for (const p of daily.puzzles) add(p, 'daily', p.day);
  counts.daily = daily.puzzles.length;
  // the level ranges: a checkbox each, all ticked, and All / None
  const box = $('ranges');
  RANGES.forEach(([a, b], i) => {
    const last = b === Infinity ? total : b;
    box.insertAdjacentHTML(
      'beforeend',
      `<label class="chip-check"><input type="checkbox" data-range="${i}" checked />${a}–${last}</label>`
    );
  });
  box.insertAdjacentHTML('beforeend', '<button class="btn-all" id="all-ranges" type="button">None</button>');
  // the length filter: every answer length there is
  const lengths = [...new Set([...uses.keys()].map((w) => w.length))].sort((a, b) => a - b);
  for (const n of lengths)
    $('len').insertAdjacentHTML('beforeend', `<option value="${n}">${n} letters</option>`);
}

/** Is level n in one of the ranges ticked? */
function inRanges(n) {
  return [...document.querySelectorAll('#ranges input:checked')].some((c) => {
    const [a, b] = RANGES[c.dataset.range];
    return n >= a && n <= b;
  });
}

/** The puzzles a word is in, for the scope and level ranges picked. */
function where(u, scope) {
  return {
    levels: scope === 'daily' ? [] : u.levels.filter(inRanges),
    daily: scope === 'levels' ? [] : u.daily,
  };
}

/**
 * Draw the table for the filters as they stand: which puzzles count (levels,
 * Daily Puzzles or both, and the ranges of levels ticked), the length picked
 * and the letters typed. Words are ranked by how many of those puzzles use
 * them, most used first; the letters typed only narrow what's shown, so a word
 * keeps its real rank.
 */
function render() {
  const scope = $('scope').value;
  const len = Number($('len').value);
  const find = $('find').value.trim().toLowerCase();
  // the ranges only apply to levels: hidden for Daily Puzzles alone
  $('ranges').hidden = scope === 'daily';
  const ticked = [...document.querySelectorAll('#ranges input')];
  $('all-ranges').textContent = ticked.every((c) => c.checked) ? 'None' : 'All';
  const levelsIn = scope === 'daily' ? 0 : counts.numbers.filter(inRanges).length;
  const puzzles = levelsIn + (scope === 'levels' ? 0 : counts.daily);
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
        `<td>${r.n}</td><td class="pct">${puzzles ? ((r.n / puzzles) * 100).toFixed(1) : '0.0'}%<i style="width:${Math.max(4, (r.n / top) * 100)}%"></i></td></tr>`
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
    $('ranges').addEventListener('change', () => {
      shown = PAGE;
      render();
    });
    // All ticks every range, None unticks them all
    $('all-ranges').addEventListener('click', () => {
      const on = $('all-ranges').textContent === 'All';
      document.querySelectorAll('#ranges input').forEach((c) => (c.checked = on));
      shown = PAGE;
      render();
    });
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
