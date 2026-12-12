// Lettersphere — app shell: screens, menu, scores, dictionary, options.
import { CONFIG } from './config.js';
import { Store, Settings } from './storage.js';
import { THEMES, applyTheme } from './themes.js';
import { Levels } from './levels.js';
import { Dictionary, lowerBound } from './dictionary.js';
import { getDefinitions } from './definitions.js';
import { Scores, formatTime } from './scores.js';
import { Leaderboard } from './leaderboard.js';
import { Daily } from './daily.js';
import { Sound } from './audio.js';
import { Game } from './game.js';

const $ = (id) => document.getElementById(id);
const SCREENS = ['menu', 'name', 'play', 'scores', 'dictionary', 'options', 'leaderboard'];

// ---------------- toast & confirm ----------------
let toastTimer;
function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 1300);
}

function confirmBox(title, text) {
  return new Promise((resolve) => {
    $('confirm-title').textContent = title;
    $('confirm-text').textContent = text;
    $('confirm-overlay').hidden = false;
    const done = (v) => { $('confirm-overlay').hidden = true; resolve(v); };
    $('confirm-yes').onclick = () => done(true);
    $('confirm-no').onclick = () => done(false);
  });
}

// ---------------- progress ----------------
const currentLevel = () => Store.get('currentLevel', 1);

// ---------------- game ----------------
const game = new Game({ toast, onWin: showWin });
let lastPlayed = null; // the level number on the win screen

async function playLevel(n) {
  await Levels.init();
  const level = await Levels.get(n);
  if (!level) {
    toast('More levels coming soon!');
    go('menu');
    return;
  }
  await game.start(level);
  go('play');
}

async function playDaily() {
  await Levels.init();
  const puzzle = await Daily.getPuzzle();
  await game.start(puzzle, Daily.scoreKey(puzzle.daily));
  go('play');
}

function showWin({ level, entry, rank }) {
  const n = level.level;
  if (typeof n === 'number' && n >= currentLevel()) Store.set('currentLevel', n + 1);
  lastPlayed = n;
  $('win-level').textContent = level.daily ? `Daily puzzle · ${level.daily}` : `Level ${n}`;
  $('win-time').textContent = formatTime(entry.timeMs);
  $('win-hints').textContent = entry.hints;
  $('win-bonus').textContent = entry.bonus;
  const count = Scores.forLevel(game.key).length;
  $('win-note').textContent = count > 1 && rank === 0 ? 'New best time!' : count > 1 ? `#${rank + 1} of ${count} on this level` : '';
  const hasNext = typeof n === 'number' && n < Levels.total();
  $('btn-next').hidden = !!level.daily;
  $('btn-next').disabled = !hasNext;
  $('btn-next').textContent = hasNext ? 'Next level' : 'More levels coming soon';
  $('win-overlay').hidden = false;
}

$('btn-next').addEventListener('click', () => {
  if (typeof lastPlayed === 'number') playLevel(lastPlayed + 1);
});

// ---------------- routing ----------------
function go(name) {
  if (location.hash !== '#/' + name) location.hash = '#/' + name;
  else show(name);
}

function show(name) {
  if (!SCREENS.includes(name)) name = 'menu';
  if (name === 'play' && !game.level) { playLevel(currentLevel()); return; }
  document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.dataset.screen === name));
  if (name === 'play') game.resume(); else game.pause();
  if (name === 'menu') renderMenu();
  if (name === 'name') renderName();
  if (name === 'scores') renderScores();
  if (name === 'dictionary') renderDictionary();
  if (name === 'options') renderOptions();
}

window.addEventListener('hashchange', () => show(location.hash.replace('#/', '')));

document.addEventListener('click', (e) => {
  const nav = e.target.closest('[data-nav]');
  if (nav) { Sound.play('tap'); go(nav.dataset.nav); return; }
  const act = e.target.closest('[data-action]');
  if (!act) return;
  Sound.play('tap');
  if (act.dataset.action === 'play') playLevel(currentLevel());
  if (act.dataset.action === 'daily') playDaily();
});

// ---------------- menu ----------------
function renderMenu() {
  const n = currentLevel();
  const total = Levels.total();
  $('menu-level-label').textContent = total && n > total ? 'All levels complete' : `Level ${n}`;
  $('menu-player-label').textContent = Store.get('playerName') || 'Player';
  $('menu-daily').hidden = !Daily.enabled;
  $('menu-leaderboard').hidden = !Leaderboard.enabled;
}

// ---------------- player name ----------------
function renderName() {
  $('name-input').value = Store.get('playerName') || '';
}
$('name-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('name-input').value.trim().slice(0, 20);
  Store.set('playerName', name || 'Player');
  $('name-input').blur();
  toast('Name saved');
  go('menu');
});

// ---------------- scores ----------------
function renderScores() {
  const wrap = $('scores-list');
  wrap.innerHTML = '';
  const levels = Scores.levels();
  if (!levels.length) {
    wrap.innerHTML = '<div class="empty muted">No scores yet. Finish a level to see your time here.</div>';
    return;
  }
  const chevron = '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>';
  for (const key of levels) {
    const list = Scores.forLevel(key);
    const isDaily = key.startsWith('daily-');
    const card = document.createElement('div');
    card.className = 'card score-card';

    const head = document.createElement('button');
    head.className = 'score-head';
    head.innerHTML = `<span class="lvl"></span><span class="best"></span>${chevron}`;
    head.querySelector('.lvl').textContent = isDaily ? `Daily ${key.slice(6)}` : `Level ${key}`;
    head.querySelector('.best').textContent = `Best ${formatTime(list[0].timeMs)}`;
    head.addEventListener('click', () => card.classList.toggle('open'));

    const body = document.createElement('div');
    body.className = 'score-body';
    const table = document.createElement('table');
    table.className = 'score-table';
    table.innerHTML = '<thead><tr><th>#</th><th>Name</th><th>Time</th><th>Hints</th><th>Bonus</th><th>Date</th></tr></thead>';
    const tbody = document.createElement('tbody');
    list.forEach((s, i) => {
      const tr = document.createElement('tr');
      const cells = [i + 1, s.name, formatTime(s.timeMs), s.hints, s.bonus, new Date(s.date).toLocaleDateString()];
      cells.forEach((v, ci) => {
        const td = document.createElement('td');
        td.textContent = v;
        if (ci === 1) td.className = 'name';
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    body.appendChild(table);

    if (!isDaily) {
      const replay = document.createElement('button');
      replay.className = 'btn';
      replay.textContent = `Replay level ${key}`;
      replay.addEventListener('click', () => playLevel(Number(key)));
      body.appendChild(replay);
    }
    card.append(head, body);
    wrap.appendChild(card);
  }
}

// ---------------- dictionary ----------------
const PAGE = 100;
const dict = { words: null, length: 0, query: '', shown: 0, loading: false };

function buildLengthChips() {
  const seg = $('dict-lengths');
  if (seg.childElementCount) return;
  const opts = [0];
  for (let n = CONFIG.MIN_WORD_LENGTH; n <= CONFIG.MAX_LETTERS; n++) opts.push(n);
  for (const n of opts) {
    const b = document.createElement('button');
    b.textContent = n ? `${n}` : 'All';
    b.dataset.len = n;
    b.addEventListener('click', () => { dict.length = n; dictSearch(); });
    seg.appendChild(b);
  }
}

async function renderDictionary() {
  buildLengthChips();
  if (dict.words || dict.loading) { dictSearch(); return; }
  dict.loading = true;
  $('dict-status').textContent = 'Loading words…';
  dict.words = await Dictionary.all((p) => { $('dict-status').textContent = `Loading words… ${Math.round(p * 100)}%`; });
  dict.loading = false;
  dictSearch();
}

async function dictSource() {
  return dict.length ? Dictionary.listLength(dict.length) : dict.words;
}

async function dictSearch(more = false) {
  if (!dict.words) return;
  document.querySelectorAll('#dict-lengths button').forEach((b) => b.classList.toggle('on', Number(b.dataset.len) === dict.length));
  const q = $('dict-search').value.trim().toLowerCase().replace(/[^a-z]/g, '');
  const src = await dictSource();
  const lo = q ? lowerBound(src, q) : 0;
  const hi = q ? lowerBound(src, q + '{') : src.length; // '{' sorts right after 'z'
  const total = hi - lo;
  if (!more) { dict.shown = 0; $('dict-results').innerHTML = ''; }
  const start = lo + dict.shown;
  const end = Math.min(hi, start + PAGE);
  const frag = document.createDocumentFragment();
  for (let i = start; i < end; i++) frag.appendChild(dictRow(src[i]));
  $('dict-results').appendChild(frag);
  dict.shown += end - start;
  $('dict-status').textContent = `${total.toLocaleString()} word${total === 1 ? '' : 's'}${q ? ` starting with “${q}”` : ''}`;
  $('dict-more').hidden = dict.shown >= total;
}

function dictRow(word) {
  const li = document.createElement('li');
  const row = document.createElement('div');
  row.className = 'dict-row';
  const w = document.createElement('span');
  w.className = 'dict-word';
  w.textContent = word;
  const a = document.createElement('a');
  a.className = 'dict-link';
  a.href = CONFIG.WIKTIONARY_URL(word);
  a.target = '_blank';
  a.rel = 'noopener';
  a.textContent = 'Wiktionary ↗';
  row.append(w, a);
  li.appendChild(row);
  if (CONFIG.FEATURES.definitions) {
    getDefinitions(word).then((defs) => {
      if (!defs?.length) return;
      const p = document.createElement('p');
      p.className = 'dict-def';
      p.textContent = defs[0];
      li.appendChild(p);
    });
  }
  return li;
}

let searchTimer;
$('dict-search').addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => dictSearch(), 120);
});
$('dict-more').addEventListener('click', () => dictSearch(true));

// ---------------- options ----------------
function renderOptions() {
  const current = Settings.get('theme');
  for (const mode of ['light', 'dark']) {
    const grid = $(`themes-${mode}`);
    grid.innerHTML = '';
    for (const t of THEMES.filter((x) => x.mode === mode)) {
      const b = document.createElement('button');
      b.className = 'theme-swatch' + (t.id === current ? ' on' : '');
      b.style.background = t.vars.bg;
      b.style.color = t.vars.text;
      b.innerHTML = `<div class="dots"><i style="background:${t.vars.accent}"></i><i style="background:${t.vars['cell-empty']}"></i><i style="background:${t.vars['accent-2']}"></i></div><span></span>`;
      b.querySelector('span').textContent = t.name;
      b.addEventListener('click', () => {
        Settings.set('theme', t.id);
        applyTheme(t.id);
        renderOptions();
      });
      grid.appendChild(b);
    }
  }
  $('opt-shadows').checked = Settings.get('shadows');
  $('opt-sound-row').hidden = !Sound.available;
  $('opt-sound').checked = Settings.get('sound');
  $('version-label').textContent = `Lettersphere v${CONFIG.VERSION}`;
}

$('opt-shadows').addEventListener('change', (e) => {
  Settings.set('shadows', e.target.checked);
  document.body.classList.toggle('no-shadows', !e.target.checked);
});
$('opt-sound').addEventListener('change', (e) => Settings.set('sound', e.target.checked));
$('btn-reset').addEventListener('click', async () => {
  const ok = await confirmBox('Reset everything?', 'This clears your level progress, scores and player name. Your color scheme stays.');
  if (!ok) return;
  const settings = Settings.all();
  Store.clearAll();
  Store.set('settings', settings);
  location.hash = '#/menu';
  location.reload();
});

// ---------------- boot ----------------
applyTheme(Settings.get('theme'));
document.body.classList.toggle('no-shadows', !Settings.get('shadows'));
Sound.preload();
Levels.init().then(() => show(location.hash.replace('#/', '') || 'menu'));
// Warm up the short word lists so the first level starts instantly.
Dictionary.ensure(6);
