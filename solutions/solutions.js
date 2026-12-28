// Solutions viewer: every level unlocked, crossword shown solved.
import { CONFIG, challengeBump, letterCountForLevel } from '../js/config.js';
import { Settings } from '../js/storage.js';
import { applyTheme } from '../js/themes.js';
import { Levels } from '../js/levels.js';
import { Board } from '../js/board.js';
import { Daily } from '../js/daily.js';

/** The element with this id. */
const $ = (id) => document.getElementById(id);
Levels.base = '../';
Daily.base = '../';
applyTheme(Settings.get('theme'));

const board = new Board($('board'), document.querySelector('.sol-view .board-area'));
let current = 0;

let dailyPack = null;
/** Daily Puzzle number `day` (1 = January 1st) from data/daily/daily.json. */
async function getDaily(day) {
  // same URL as the game uses, so the offline copy matches
  if (!dailyPack) dailyPack = await (await fetch(`../data/daily/daily.json?v=${CONFIG.VERSION}`)).json();
  return dailyPack.puzzles[day - 1];
}

/**
 * Show a puzzle solved: its crossword, its letters and its words. `n`: a level's number, or "d12"
 * for Daily Puzzle number 12. It goes in the address too (#12, #d12), so the page can be linked to
 * there.
 */
async function open(n) {
  const isDaily = typeof n === 'string';
  const level = isDaily ? await getDaily(Number(n.slice(1))) : await Levels.get(n);
  if (!level) return;
  current = n;
  $('view').hidden = false;
  if (isDaily) {
    board.load(level);
    board.showAll();
    $('title').textContent = `Daily puzzle ${level.day} · ${level.letters.length} letters`;
    $('letters').innerHTML = [...level.letters].map((c) => `<span>${c}</span>`).join('');
    $('words').innerHTML = level.words
      .map((w) => w.word)
      .sort((a, b) => a.length - b.length || a.localeCompare(b))
      .map((w) => `<span class="chip">${w}</span>`)
      .join('');
    $('prev').disabled = level.day <= 1;
    $('next').disabled = level.day >= dailyPack.puzzles.length;
    document.querySelectorAll('.lvl-tile.sel').forEach((t) => t.classList.remove('sel'));
    document.querySelector(`.lvl-tile[data-level="${n}"]`)?.classList.add('sel');
    history.replaceState(null, '', `#${n}`);
    return;
  }
  $('title').textContent =
    `Level ${n} · ${level.letters.length} letters` + (level.challenge ? ' · challenge' : '');
  board.load(level);
  board.showAll();
  $('letters').innerHTML = [...level.letters].map((c) => `<span>${c}</span>`).join('');
  $('words').innerHTML = level.words
    .map((w) => w.word)
    .sort((a, b) => a.length - b.length || a.localeCompare(b))
    .map((w) => `<span class="chip">${w}</span>`)
    .join('');
  $('prev').disabled = n <= 1;
  $('next').disabled = n >= Levels.total();
  document.querySelectorAll('.lvl-tile.sel').forEach((t) => t.classList.remove('sel'));
  document.querySelector(`.lvl-tile[data-level="${n}"]`)?.classList.add('sel');
  history.replaceState(null, '', `#${n}`);
}

/** Build the level map (one section per letter count, then the Daily Puzzles) and wire up the arrows. */
async function init() {
  await Levels.init();
  const total = Levels.total();
  const map = $('map');
  const sched = CONFIG.LETTER_SCHEDULE;
  sched.forEach((seg, i) => {
    const first = seg.fromLevel;
    const last = Math.min(total, (sched[i + 1]?.fromLevel ?? Infinity) - 1);
    if (first > total) return;
    const sec = document.createElement('section');
    sec.className = 'chapter';
    sec.innerHTML = `<div class="chapter-head"><h3>${seg.mix ? `Mixed, ${Math.min(...seg.mix)}–${Math.max(...seg.mix)} letters` : `${seg.letters} letters`}</h3><span class="muted small">Levels ${first}–${last}</span></div>`;
    const grid = document.createElement('div');
    grid.className = 'level-grid';
    for (let n = first; n <= last; n++) {
      // challengeBump() and letterCountForLevel() are the rules the generator
      // used, so each tile says its level's letters (ranges from 15 on are a
      // mix) and marks the challenge levels, without loading the packs.
      const bump = challengeBump(n);
      const letters = letterCountForLevel(n) + bump;
      grid.insertAdjacentHTML(
        'beforeend',
        `<button class="lvl-tile${bump ? ' challenge' : ''}" data-level="${n}" aria-label="Level ${n}, ${letters} letters">` +
          `<span class="num">${n}</span><span class="lets">${letters}</span></button>`
      );
    }
    sec.appendChild(grid);
    map.appendChild(sec);
  });
  // Puzzle of the Day (day N of the year plays puzzle N)
  const sec = document.createElement('section');
  sec.className = 'chapter';
  sec.innerHTML =
    '<div class="chapter-head"><h3>Daily Puzzle</h3><span class="muted small">366 puzzles · day of the year</span></div>';
  const dgrid = document.createElement('div');
  dgrid.className = 'level-grid';
  for (let d = 1; d <= 366; d++) {
    dgrid.insertAdjacentHTML(
      'beforeend',
      `<button class="lvl-tile" data-level="d${d}"><span class="num">${d}</span></button>`
    );
  }
  sec.appendChild(dgrid);
  map.appendChild(sec);

  map.addEventListener('click', (e) => {
    const t = e.target.closest('.lvl-tile');
    if (t) {
      const id = t.dataset.level;
      open(id.startsWith('d') ? id : Number(id));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
  // the Previous and Next buttons: the puzzle `by` after the one showing (a
  // level's number, or a Daily Puzzle's "d12")
  const step = (by) => open(typeof current === 'string' ? `d${Number(current.slice(1)) + by}` : current + by);
  $('prev').addEventListener('click', () => step(-1));
  $('next').addEventListener('click', () => step(1));
  const start = location.hash.slice(1);
  if (start) open(start.startsWith('d') ? start : Number(start));
}
init();
