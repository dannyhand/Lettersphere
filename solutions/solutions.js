// Solutions viewer: every level unlocked, crossword shown solved.
import { CONFIG, challengeBump } from '../js/config.js';
import { Settings } from '../js/storage.js';
import { applyTheme } from '../js/themes.js';
import { Levels } from '../js/levels.js';
import { Board } from '../js/board.js';

const $ = (id) => document.getElementById(id);
Levels.base = '../';
applyTheme(Settings.get('theme'));
document.body.classList.toggle('no-shadows', !Settings.get('shadows'));

const board = new Board($('board'), document.querySelector('.sol-view .board-area'));
let current = 0;

async function open(n) {
  const level = await Levels.get(n);
  if (!level) return;
  current = n;
  $('view').hidden = false;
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
    sec.innerHTML = `<div class="chapter-head"><h3>${seg.letters} letters</h3><span class="muted small">Levels ${first}–${last}</span></div>`;
    const grid = document.createElement('div');
    grid.className = 'level-grid';
    for (let n = first; n <= last; n++) {
      // challengeBump() is the same rule the generator used, so it marks the
      // exact levels that are bigger than their tier.
      const cls = challengeBump(n) ? 'lvl-tile challenge' : 'lvl-tile';
      grid.insertAdjacentHTML(
        'beforeend',
        `<button class="${cls}" data-level="${n}"><span class="num">${n}</span></button>`
      );
    }
    sec.appendChild(grid);
    map.appendChild(sec);
  });
  map.addEventListener('click', (e) => {
    const t = e.target.closest('.lvl-tile');
    if (t) {
      open(Number(t.dataset.level));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
  $('prev').addEventListener('click', () => open(current - 1));
  $('next').addEventListener('click', () => open(current + 1));
  const start = Number(location.hash.slice(1));
  if (start) open(start);
}
init();
