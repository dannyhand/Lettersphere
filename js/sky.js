// The sky page (#/sky, from the menu's rank pill): the player's Star Rank and
// the constellations their stars are drawing (js/ranks.js has the ranks, the
// figures and how much of each is drawn).
//
//   - the rank so far: its seal and name, the stars held, and how far the
//     next rank is
//   - the picture being drawn, big: its lines so far, with the ones earned
//     since the page was last open drawing themselves in
//   - every picture in rank order: finished ones with the day they were
//     finished, the others with the stars they need
//
// The page is filled in each time it's opened (renderSky).

import { Ranks, RANKS } from './ranks.js';
import { tr, num, countOf, language } from './i18n.js';

// the star on a "needs this many" line (the same shape as the menu's)
const STAR =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>';
// The most lines drawn in front of the player at one visit (the newest ones):
// a player who comes with hundreds of stars already shouldn't sit through
// every line.
const MAX_FRESH = 10;

/**
 * One constellation as SVG markup. `c`: its entry from Ranks.sky(). `fresh`:
 * how many of its newest lines draw themselves in. `twinkle`: a few of its
 * stars twinkle (the big picture only).
 * A star is lit once a line reaches it, or the picture is finished; until
 * then it's a faint dot, so the picture can be guessed at.
 */
function constellation(c, fresh = 0, twinkle = false) {
  const lit = new Set();
  let out = '';
  c.lines.slice(0, c.drawn).forEach(([a, b], i) => {
    lit.add(a).add(b);
    const turn = i - (c.drawn - fresh); // (0 and up: one of the new lines, in order)
    const [x1, y1] = c.points[a];
    const [x2, y2] = c.points[b];
    out +=
      `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"` +
      (turn >= 0 ? ` class="new" pathLength="1" style="--i:${turn}"` : '') +
      '/>';
  });
  c.points.forEach(([x, y], i) => {
    const on = c.done || lit.has(i);
    // (sizes vary a little from star to star, the same every time)
    const r = (1.2 + ((i * 7) % 5) * 0.24).toFixed(2);
    const cls = [on ? 'lit' : '', twinkle && on && i % 4 === 1 ? 'twinkle' : ''].filter(Boolean).join(' ');
    out += `<circle cx="${x}" cy="${y}" r="${r}"${cls ? ` class="${cls}" style="--i:${i % 5}"` : ''}/>`;
  });
  return `<svg viewBox="-5 -5 110 110" aria-hidden="true">${out}</svg>`;
}

/** A date as the sky shows it: "Dec 23, 2026" in the game's language. */
const day = (date) =>
  date.toLocaleDateString(language(), { year: 'numeric', month: 'short', day: 'numeric' });

/** Fill in the sky page (`page`: its scrolling box). */
export function renderSky(page) {
  Ranks.update();
  const sky = Ranks.sky();
  const stars = Ranks.stars();
  const have = Ranks.index(); // the player's rank (-1: none yet)
  const next = RANKS[have + 1];
  const current = sky.find((c) => !c.done) || sky[sky.length - 1]; // the picture being drawn
  // lines earned since the last visit: the newest of the big picture's draw themselves
  const total = Ranks.linesDrawn();
  const fresh = Math.min(Math.max(0, total - Ranks.linesSeen()), current.drawn, MAX_FRESH);
  Ranks.linesSeen(total);

  // ---- the rank so far
  const head = document.createElement('div');
  head.className = 'card sky-head';
  const from = have >= 0 ? RANKS[have].stars : 0;
  const share = next ? Math.max(0, Math.min(1, (stars - from) / (next.stars - from))) : 1;
  head.innerHTML =
    (have >= 0
      ? Ranks.badge(have, 'seal')
      : '<svg class="sky-none" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/></svg>') +
    '<div><b></b><small></small></div>' +
    `<div class="sky-bar" role="img"><i style="width:${(share * 100).toFixed(1)}%"></i></div>`;
  head.querySelector('b').textContent = have >= 0 ? Ranks.name(have) : tr('sky.noRank');
  const left = next
    ? tr('sky.toNext', { stars: countOf('count.star', next.stars - stars), name: Ranks.name(have + 1) })
    : tr('sky.allDone');
  head.querySelector('small').textContent = `${countOf('count.star', stars)} · ${left}`;
  head.querySelector('.sky-bar').setAttribute('aria-label', left);

  // ---- the picture being drawn
  const hero = document.createElement('div');
  hero.className = 'sky-panel sky-hero';
  hero.innerHTML = constellation(current, fresh, true) + '<b></b><small></small>';
  hero.querySelector('b').textContent = Ranks.name(current.rank);
  hero.querySelector('small').textContent = current.done
    ? tr('sky.finished', { date: day(Ranks.date(current.rank) || new Date()) })
    : tr('sky.nextLine', {
        n: num(current.drawn),
        of: num(current.lines.length),
        stars: countOf('count.star', current.nextAt - stars),
      });

  const intro = document.createElement('p');
  intro.className = 'sky-intro';
  intro.textContent = tr('sky.intro');

  // ---- every picture
  const grid = document.createElement('div');
  grid.className = 'sky-grid';
  for (const c of sky) {
    const tile = document.createElement('div');
    tile.className = 'sky-panel sky-tile' + (c === current && !c.done ? ' current' : '');
    tile.innerHTML = constellation(c) + (c.done ? Ranks.badge(c.rank) : '') + '<b></b><small></small>';
    tile.querySelector('b').textContent = Ranks.name(c.rank);
    const small = tile.querySelector('small');
    if (c.done) small.textContent = day(Ranks.date(c.rank) || new Date());
    else {
      small.innerHTML = `<span></span>${STAR}`;
      small.firstChild.textContent = num(RANKS[c.rank].stars);
      small.setAttribute('aria-label', countOf('count.star', RANKS[c.rank].stars));
    }
    grid.appendChild(tile);
  }
  page.replaceChildren(head, hero, intro, grid);
  page.scrollTop = 0;
}
