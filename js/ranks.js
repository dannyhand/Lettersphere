// Star Ranks: what a player's stars earn, besides achievements.
//
// The stars are the ones on the menu's pill: each numbered level's best
// (Scores.totalStars). Thirteen totals, from 50 to 20,000, are milestones
// (RANKS), and each one reached is a rank for good:
//   - a title and a badge: on the menu, on the win card as a seal, on shared
//     results, and beside the player's name on the leaderboards, where other
//     players see it (the server sends every listed player's star total:
//     api/leaderboard.php)
//   - a constellation in the player's sky (js/sky.js): its lines are drawn one
//     at a time on the way to the milestone, so there's always a next one
//     close, and it's finished, with its date, when the rank is reached
//   - a look for the menu's star pill (css/ranks.css)
// A rank is decoration only: it changes no score, no place on a leaderboard,
// and gives no hints or rockets. It isn't a theme or a perk either, so tokens
// and Unlock Everything have nothing to do with it: it's earned by playing.
//
// Saved as 'starRank' (in backups and cloud saves, and kept through Reset):
//   best    the highest star total this player has had. Ranks and the sky go
//           by it, so nothing earned is taken back by a reset or an older save.
//   at      when each milestone was reached: { 50: '2026-12-23T...', ... }
//   told    how many ranks the player has been shown (the win card's note, or
//           the card on the menu): one reached since is news
//   lines   how many of the sky's lines the sky page has shown (new ones are
//           drawn in front of the player the next time it's opened)
//
// Adding a rank: a line in RANKS, its glyph and figure below (both made by
// tools/rank-art.py: see TOOLS.md), its name in js/i18n/ (rank.<id>).
// The milestones are only here: the server doesn't know them.

import { Store } from './storage.js';
import { Scores } from './scores.js';
import { MERGE_ON_RESTORE } from './progress.js';
import { tr } from './i18n.js';

const KEY = 'starRank';

// What a badge is made of, from the first ranks to the last. Each has its
// colours in css/ranks.css (.mat-wax ...), and a look for the menu's star pill.
export const MATERIALS = ['wax', 'bronze', 'silver', 'gold', 'crystal'];

/**
 * The ranks, lowest first. stars: the total that earns it. material: a place
 * in MATERIALS. emoji: stands for the badge in shared results, which are text.
 * (1,337 is "leet", an old gamers' way of writing "elite".)
 */
export const RANKS = [
  { id: 'spark', stars: 50, material: 0, emoji: '✨' },
  { id: 'stargazer', stars: 150, material: 0, emoji: '🔭' },
  { id: 'shooting', stars: 300, material: 1, emoji: '🌠' },
  { id: 'comet', stars: 600, material: 1, emoji: '☄️' },
  { id: 'moon', stars: 1000, material: 1, emoji: '🌙' },
  { id: 'elite', stars: 1337, material: 2, emoji: '😎' },
  { id: 'planet', stars: 2000, material: 2, emoji: '🪐' },
  { id: 'sun', stars: 3500, material: 2, emoji: '☀️' },
  { id: 'nova', stars: 5000, material: 3, emoji: '💥' },
  { id: 'supernova', stars: 7500, material: 3, emoji: '🌟' },
  { id: 'nebula', stars: 10000, material: 3, emoji: '💫' },
  { id: 'galaxy', stars: 15000, material: 4, emoji: '🌌' },
  { id: 'universe', stars: 20000, material: 4, emoji: '♾️' },
];

// Each rank's picture for its badge, drawn on a 24-unit square. Class f: a
// filled shape; s: a line; c: a shape cut out of a filled one (css/ranks.css).
const GLYPHS = {
  spark: '<path class="f" d="M12 4Q13.1 10.9 20 12Q13.1 13.1 12 20Q10.9 13.1 4 12Q10.9 10.9 12 4z"/>',
  stargazer:
    '<path class="f" d="M5.6 12.6 15.4 6.4 17.6 9.9 7 15z"/><path class="s" d="M10.8 13.2 8.4 19.2M11.4 13 11.6 19.6M12 12.8 15 19M4.2 14.6 5.9 13.5"/><path class="f" d="M19 3.4Q19.3 5.2 21.1 5.5Q19.3 5.8 19 7.6Q18.7 5.8 16.9 5.5Q18.7 5.2 19 3.4z"/>',
  shooting:
    '<path class="f" d="M14.6 3.8L16 7.5L19.9 7.7L16.8 10.1L17.9 13.9L14.6 11.7L11.3 13.9L12.4 10.1L9.3 7.7L13.2 7.5z"/><path class="s" d="M10 13.2 4.6 18.6M8 10 4 13.6M13.6 15.4 9.4 19.8"/>',
  comet:
    '<path class="f" d="M12.4 5.8 3.2 20.8 18.6 11.4z" opacity=".5"/><circle class="f" cx="15.7" cy="8.3" r="3.7"/>',
  moon: '<path class="f" d="M14.6 4.2A8 8 0 1 0 19.8 15.6 6.6 6.6 0 0 1 14.6 4.2z"/>',
  elite:
    '<path class="f" d="M3 8.6h18v2.2h-1.2v2.4h-1.2v1.2h-4.8v-1.2h-1.2v-2.4h-1.2v2.4h-1.2v1.2H5.4v-1.2H4.2v-2.4H3z"/>',
  planet:
    '<circle class="f" cx="12" cy="12" r="4.9"/><path class="s" d="M7.3 13.6C4.4 15 2.9 16.4 3.4 17.3c.7 1.3 5.4.1 10.4-2.7S22.1 8.2 21.4 6.9c-.4-.8-2.3-.6-4.8.2"/>',
  sun: '<circle class="f" cx="12" cy="12" r="4.2"/><path class="s" d="M12 3.2v2.4M12 18.4v2.4M3.2 12h2.4M18.4 12h2.4M5.8 5.8l1.7 1.7M16.5 16.5l1.7 1.7M5.8 18.2l1.7-1.7M16.5 7.5l1.7-1.7"/>',
  nova: '<path class="f" d="M12 3L12.9 9.9L15.8 8.2L14.1 11.1L21 12L14.1 12.9L15.8 15.8L12.9 14.1L12 21L11.1 14.1L8.2 15.8L9.9 12.9L3 12L9.9 11.1L8.2 8.2L11.1 9.9z"/>',
  supernova:
    '<path class="f" d="M12 5.4L12.9 9.8L15.3 8.7L14.2 11.1L18.6 12L14.2 12.9L15.3 15.3L12.9 14.2L12 18.6L11.1 14.2L8.7 15.3L9.8 12.9L5.4 12L9.8 11.1L8.7 8.7L11.1 9.8z"/><path class="s" d="M12 2.4v1.6M12 20v1.6M2.4 12H4M20 12h1.6M5.2 5.2l1.1 1.1M17.7 17.7l1.1 1.1M5.2 18.8l1.1-1.1M17.7 6.3l1.1-1.1"/>',
  nebula:
    '<path class="f" d="M7.6 17.2a3.9 3.9 0 0 1-.9-7.7 4.6 4.6 0 0 1 8.7-1.3 4 4 0 0 1 1.5 7.8 3.2 3.2 0 0 1-2.5 1.2z"/><path class="c" d="M11.9 9Q12.4 12 15.4 12.5Q12.4 13 11.9 16Q11.4 13 8.4 12.5Q11.4 12 11.9 9z"/><circle class="f" cx="18.6" cy="5.6" r="1"/><circle class="f" cx="5.2" cy="19.4" r=".9"/><circle class="f" cx="19.6" cy="18.6" r=".7"/>',
  galaxy:
    '<circle class="f" cx="12" cy="12" r="2.1"/><path class="s" d="M12 8.2c3.4-1.4 6.8.6 7 4.2.1 2.6-1.5 4.6-3.6 5.4M12 15.8c-3.4 1.4-6.8-.6-7-4.2-.1-2.6 1.5-4.6 3.6-5.4"/>',
  universe:
    '<path class="s" d="M12 12c-1.6-2.2-3.2-3.6-5-3.6a3.6 3.6 0 0 0 0 7.2c1.8 0 3.4-1.4 5-3.6s3.2-3.6 5-3.6a3.6 3.6 0 0 1 0 7.2c-1.8 0-3.4-1.4-5-3.6z" style="stroke-width:2"/><circle class="f" cx="12" cy="5" r="1"/><circle class="f" cx="12" cy="19" r="1"/>',
};
// a seal's wavy edge (14 scallops round the same 24-unit square)
const SCALLOP =
  'M22.3 12A2.48 2.48 0 0 1 21.3 16.5A2.48 2.48 0 0 1 18.4 20.1A2.48 2.48 0 0 1 14.3 22A2.48 2.48 0 0 1 9.7 22A2.48 2.48 0 0 1 5.6 20.1A2.48 2.48 0 0 1 2.7 16.5A2.48 2.48 0 0 1 1.7 12A2.48 2.48 0 0 1 2.7 7.5A2.48 2.48 0 0 1 5.6 3.9A2.48 2.48 0 0 1 9.7 2A2.48 2.48 0 0 1 14.3 2A2.48 2.48 0 0 1 18.4 3.9A2.48 2.48 0 0 1 21.3 7.5A2.48 2.48 0 0 1 22.3 12z';

// Each rank's constellation, on a 100-unit square. p: its stars, "x,y". l: its
// lines, "from-to" (places in p), in the order they're drawn. A star with no
// line is just a star nearby.
const FIGURES = {
  spark: {
    p: '50,10 58,42 90,50 58,58 50,90 42,58 10,50 42,42',
    l: '0-1 1-2 2-3 3-4 4-5 5-6 6-7 7-0',
  },
  stargazer: {
    p: '26,63 77,35 67,21 22,57 24,60 13,67 50,52 34,90 52,91 68,88 90,12 86,40 12,22',
    l: '0-1 1-2 2-3 3-0 4-5 6-7 6-8 6-9',
  },
  shooting: {
    p: '66,10 72,26 89,27 76,37 80,53 66,44 52,53 56,37 43,27 60,26 50,48 10,88 44,34 12,62 64,56 34,92 90,78 20,14',
    l: '0-1 1-2 2-3 3-4 4-5 5-6 6-7 7-8 8-9 9-0 10-11 12-13 14-15',
  },
  comet: {
    p: '82,35 75,42 65,42 58,35 58,25 65,18 75,18 82,25 58,26 10,56 61,39 10,86 73,43 34,92 30,62 40,74 88,70 16,18',
    l: '0-1 1-2 2-3 3-4 4-5 5-6 6-7 7-0 8-9 10-11 12-13',
  },
  moon: {
    p: '67,86 47,90 29,84 15,69 10,50 15,31 29,16 47,10 67,14 56,26 49,38 46,50 49,62 56,74 80,30 88,56 76,74',
    l: '0-1 1-2 2-3 3-4 4-5 5-6 6-7 7-8 8-9 9-10 10-11 11-12 12-13 13-0',
  },
  elite: {
    p: '8,38 17,28 17,72 29,28 45,28 45,50 45,72 29,72 33,50 53,28 69,28 69,50 69,72 53,72 57,50 76,28 93,28 82,72 50,10 20,90 84,88',
    l: '0-1 1-2 3-4 4-5 5-6 6-7 8-5 9-10 10-11 11-12 12-13 14-11 15-16 16-17',
  },
  planet: {
    p: '69,56 62,66 50,70 38,66 31,56 31,44 38,34 50,30 62,34 69,44 91,37 88,43 78,50 27,66 15,67 9,63 12,57 22,50 73,34 85,33 14,16 86,84 82,14',
    l: '0-1 1-2 2-3 3-4 4-5 5-6 6-7 7-8 8-9 9-0 10-11 11-12 13-14 14-15 15-16 16-17 18-19 19-10',
  },
  sun: {
    p: '66,57 57,66 43,66 34,57 34,43 43,34 57,34 66,43 50,25 50,8 68,32 75,25 75,50 92,50 68,68 75,75 50,75 50,92 32,68 25,75 25,50 8,50 32,32 25,25',
    l: '0-1 1-2 2-3 3-4 4-5 5-6 6-7 7-0 8-9 10-11 12-13 14-15 16-17 18-19 20-21 22-23',
  },
  nova: {
    p: '50,7 54,40 69,31 60,46 93,50 60,54 69,69 54,60 50,93 46,60 31,69 40,54 7,50 40,46 31,31 46,40',
    l: '0-1 1-2 2-3 3-4 4-5 5-6 6-7 7-8 8-9 9-10 10-11 11-12 12-13 13-14 14-15 15-0',
  },
  supernova: {
    p: '50,7 54,36 65,24 61,39 87,29 64,46 80,50 64,54 87,72 61,61 65,76 54,64 50,93 46,64 35,76 39,61 13,72 36,54 20,50 36,46 13,28 39,39 35,24 46,36 54,54 46,54 46,46 54,46',
    l: '0-1 1-2 2-3 3-4 4-5 5-6 6-7 7-8 8-9 9-10 10-11 11-12 12-13 13-14 14-15 15-16 16-17 17-18 18-19 19-20 20-21 21-22 22-23 23-0 24-25 25-26 26-27 27-24',
  },
  nebula: {
    p: '96,50 96,64 74,67 61,70 50,79 34,78 20,72 8,63 18,50 24,42 19,27 31,17 50,22 64,25 75,32 80,41 29,52 28,42 36,34 46,35 53,44 72,48 73,58 66,65 56,64 50,56 50,50 30,60 72,40 56,34 44,66',
    l: '0-1 1-2 2-3 3-4 4-5 5-6 6-7 7-8 8-9 9-10 10-11 11-12 12-13 13-14 14-15 15-0 16-17 17-18 18-19 19-20 21-22 22-23 23-24 24-25',
  },
  galaxy: {
    p: '53,49 55,50 55,53 52,57 46,59 38,60 32,56 31,49 36,40 48,33 63,30 76,32 84,41 82,54 70,68 49,78 47,51 45,50 45,47 48,43 54,41 62,40 68,44 69,51 64,60 52,67 37,70 24,68 16,59 18,46 30,32 51,22 14,14 88,90 86,16 12,84',
    l: '0-1 1-2 2-3 3-4 4-5 5-6 6-7 7-8 8-9 9-10 10-11 11-12 12-13 13-14 14-15 16-17 17-18 18-19 19-20 20-21 21-22 22-23 23-24 24-25 25-26 26-27 27-28 28-29 29-30 30-31 0-16',
  },
  universe: {
    p: '50,50 44,41 37,34 29,28 20,27 10,35 6,50 10,65 20,73 29,72 37,66 44,59 56,41 63,34 71,28 80,27 90,35 94,50 90,65 80,73 71,72 63,66 56,59 43,16 57,16 50,9 50,23 43,84 57,84 50,77 50,91 9,18 19,18 14,13 14,23 81,82 91,82 86,77 86,87 86,20 14,80',
    l: '0-1 1-2 2-3 3-4 4-5 5-6 6-7 7-8 8-9 9-10 10-11 11-0 0-12 12-13 13-14 14-15 15-16 16-17 17-18 18-19 19-20 20-21 21-22 22-0 23-24 25-26 27-28 29-30 31-32 33-34 35-36 37-38',
  },
};

/** A whole number of 0 or more from a saved value (anything else reads as 0). */
const whole = (v) => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);

/** The saved record, whatever state it's in (missing, or damaged by a hand-edited backup). */
function saved() {
  const s = Store.get(KEY, null) || {};
  const at = {};
  if (s.at && typeof s.at === 'object')
    for (const r of RANKS) if (typeof s.at[r.stars] === 'string') at[r.stars] = s.at[r.stars];
  return { best: whole(s.best), at, told: whole(s.told), lines: whole(s.lines) };
}

/**
 * When the stars held now first added up to each total in `totals`, going by
 * the date of each level's best score: { total: ISO date }. A total not
 * reached, or reached by scores without dates, is left out.
 */
function reachedOn(totals) {
  const bests = [];
  const all = Scores.all();
  for (const key of Object.keys(all)) {
    if (Number.isNaN(Number(key))) continue; // (Daily Puzzles' stars aren't in the total)
    const best = Scores.forLevel(key)[0];
    if (best && best.stars > 0) bests.push({ stars: best.stars, date: String(best.date || '') });
  }
  bests.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const out = {};
  let sum = 0;
  for (const b of bests) {
    const before = sum;
    sum += b.stars;
    for (const t of totals) if (before < t && sum >= t && !Number.isNaN(Date.parse(b.date))) out[t] = b.date;
  }
  return out;
}

/** A figure's stars and lines as numbers: { points: [[x, y]], lines: [[from, to]] }. */
function figure(id) {
  const f = FIGURES[id];
  return {
    points: f.p.split(' ').map((q) => q.split(',').map(Number)),
    lines: f.l.split(' ').map((q) => q.split('-').map(Number)),
  };
}

export const Ranks = {
  /**
   * Bring the saved record up to date with the stars held now: a higher total
   * is noted, and each milestone it passes gets its date. Called whenever the
   * menu or the sky page comes up, and after every win. Returns true if
   * anything changed.
   */
  update() {
    const s = saved();
    const now = Scores.totalStars();
    const best = Math.max(s.best, now);
    const fresh = RANKS.filter((r) => r.stars <= best && !s.at[r.stars]).map((r) => r.stars);
    if (best === s.best && !fresh.length) return false;
    // (a player who had stars before ranks existed gets the days they really passed each total)
    const dates = fresh.length ? reachedOn(fresh) : {};
    for (const t of fresh) s.at[t] = dates[t] || new Date().toISOString();
    Store.set(KEY, { ...s, best });
    return true;
  },

  /** The highest star total the player has had. */
  stars() {
    return saved().best;
  },

  /** The place in RANKS of the rank `stars` earn (-1: none yet). Without `stars`: the player's own. */
  index(stars = this.stars()) {
    let i = -1;
    while (i + 1 < RANKS.length && RANKS[i + 1].stars <= stars) i++;
    return i;
  },

  /** A rank's name in the game's language. */
  name(i) {
    return RANKS[i] ? tr(`rank.${RANKS[i].id}`) : '';
  },

  /** How many more stars the next rank needs (0 when every rank is earned). */
  toNext() {
    const next = RANKS[this.index() + 1];
    return next ? next.stars - this.stars() : 0;
  },

  /** When a rank was reached (a Date), or null. */
  date(i) {
    const at = saved().at[RANKS[i]?.stars];
    return at ? new Date(at) : null;
  },

  /**
   * The ranks reached that the player hasn't been shown yet (places in RANKS,
   * lowest first): usually none, or the one just earned; all of them at once
   * for a player who had the stars before ranks came.
   */
  news() {
    const have = this.index() + 1;
    const out = [];
    for (let i = Math.min(saved().told, have); i < have; i++) out.push(i);
    return out;
  },

  /** The player has now been shown every rank they have. */
  markTold() {
    const s = saved();
    const have = this.index(s.best) + 1;
    if (s.told !== have) Store.set(KEY, { ...s, told: have });
  },

  /**
   * A rank's badge as SVG markup: a disc in the rank's material with its
   * picture on it. kind 'seal': the bigger one with a wavy edge, for the win
   * card and the sky. `extra`: more class names for it. The name is its label
   * for screen readers and its tooltip.
   */
  badge(i, kind = 'badge', extra = '') {
    const r = RANKS[i];
    if (!r) return '';
    const seal = kind === 'seal';
    // (a seal's disc sits inside its wavy edge, so everything on it is a little smaller)
    return (
      `<svg class="rank-art rank-${kind} mat-${MATERIALS[r.material]}${extra ? ' ' + extra : ''}" viewBox="0 0 24 24" role="img" aria-label="${this.name(i)}">` +
      `<title>${this.name(i)}</title>` +
      (seal ? `<path class="e" d="${SCALLOP}"/>` : '') +
      `<circle class="d" cx="12" cy="12" r="${seal ? 9.4 : 11.5}"/>` +
      `<circle class="r" cx="12" cy="12" r="${seal ? 8.3 : 10.3}"/>` +
      `<g class="g" transform="translate(12 12) scale(${seal ? 0.66 : 0.8}) translate(-12 -12)">${GLYPHS[r.id]}</g></svg>`
    );
  },

  /**
   * The sky: every rank's constellation and how much of it is drawn.
   * [{ rank (its place), points, lines, drawn (how many of its lines), done,
   * nextAt (the star total that draws its next line; 0 when done) }]
   * A constellation's lines are spread evenly over the stars between the rank
   * before and its own, the last line landing on the milestone itself.
   */
  sky() {
    const best = this.stars();
    return RANKS.map((r, i) => {
      const from = i ? RANKS[i - 1].stars : 0;
      const span = r.stars - from;
      const { points, lines } = figure(r.id);
      const done = best >= r.stars;
      const drawn = done ? lines.length : Math.max(0, Math.floor((lines.length * (best - from)) / span));
      const nextAt = done ? 0 : from + Math.ceil(((drawn + 1) * span) / lines.length);
      return { rank: i, points, lines, drawn, done, nextAt };
    });
  },

  /** How many of the sky's lines are drawn in all. */
  linesDrawn() {
    return this.sky().reduce((n, c) => n + c.drawn, 0);
  },

  /** How many lines the sky page had shown the last time it was open; `set`: note that it has now shown this many. */
  linesSeen(set) {
    const s = saved();
    if (set !== undefined && set !== s.lines) Store.set(KEY, { ...s, lines: whole(set) });
    return set !== undefined ? whole(set) : s.lines;
  },

  /**
   * Fold a record from a backup or cloud save into the one here, keeping the
   * most of both: the higher total, every rank's earliest date, the most told
   * and shown. So loading an older save never takes a rank away.
   */
  merge(other) {
    const s = saved();
    const o = other && typeof other === 'object' ? other : {};
    const at = { ...s.at };
    for (const r of RANKS) {
      const theirs = o.at && typeof o.at[r.stars] === 'string' ? o.at[r.stars] : null;
      if (theirs && (!at[r.stars] || theirs < at[r.stars])) at[r.stars] = theirs;
    }
    return {
      best: Math.max(s.best, whole(o.best)),
      at,
      told: Math.max(s.told, whole(o.told)),
      lines: Math.max(s.lines, whole(o.lines)),
    };
  },
};

// a backup or cloud save being loaded: its ranks are added to the ones here
MERGE_ON_RESTORE[KEY] = (loaded) => Ranks.merge(loaded);
