// The Pets page (#/pets): every pet, found or not, and the button that takes
// one along; each pet's own page (#/pet), where it's dressed up; the card for a
// new pet; and what the win card shows when a pet earns something.
//
// Found pets show their name, home, hearts and a "Take along" button; a tap on
// the picture or name opens the pet's page. The others are shadows, with the
// themes they live in, so the player knows where to look.
//
// A pet's page has the pet itself (it stays in sight while the page is scrolled,
// so the player sees each thing on it), its hearts and what they earn, everything
// there is to wear and ride (shadows for what no pet has earned yet), its tricks,
// to be seen again with a tap, and the themes it lives in.
import { CONFIG } from './config.js';
import { Pets, PETS, KINDS } from './pets.js';
import { PetPlaces, petKit, petLook } from './pet-places.js';
import { getTheme } from './themes.js';
import { Motion } from './motion.js';
import { tr, num, countOf } from './i18n.js';

const HEART =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C3 14.5 3 5 8.5 5c1.7 0 2.9 1.1 3.5 2.5C12.6 6.1 13.8 5 15.5 5 21 5 21 14.5 12 20.5z"/></svg>';
// a trick, and a pet's best one, on the way there
const STAR =
  '<svg class="pet-star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.9 6.4 7 .7-5.3 4.6 1.6 6.9L12 17l-6.2 3.6 1.6-6.9L2.1 9.1l7-.7z"/></svg>';
const BURST =
  '<svg class="pet-star best" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l2.2 5.6L20 4.4l-2.2 5.7L23 12l-5.2 2 2.2 5.6-5.8-2.2L12 23l-2.2-5.6L4 19.6 6.2 14 1 12l5.2-1.9L4 4.4l5.8 2.2z"/><circle cx="12" cy="12" r="3.2"/></svg>';

let showing = []; // the page's pets (Pet), so their timers can be stopped
let current = null; // whose page is open (or was last)
let asked = 0; // counts the times a page was asked for: an older one still loading gives way

/** Leave the page: every pet on it holds still. */
export function stopPets() {
  for (const pet of showing) pet.stop();
  showing = [];
}

/** The pet whose page is to be shown next (js/app.js then goes to it). */
export const choosePet = (id) => (current = id);

/** The names of a pet's themes, as one line. */
const themeNames = (id) => PETS[id].map((t) => getTheme(t).name).join(', ');

/** A new element: its class and, if given, its text. */
function make(tag, cls, text) {
  const el = document.createElement(tag);
  el.className = cls;
  if (text !== undefined) el.textContent = text;
  return el;
}

/** A pet's hearts as a small heart and a number. */
function heartCount(id) {
  const el = make('span', 'pet-friend');
  const n = Pets.hearts(id);
  el.innerHTML = HEART;
  el.append(num(n));
  el.title = countOf('pets.hearts', n);
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', el.title);
  return el;
}

/** Fill the Pets page. `open(id)`: a pet's picture was tapped. */
export async function renderPets(page, open) {
  const mine = ++asked;
  const { Pet, petSvg } = await petKit();
  if (mine !== asked || !page.offsetParent) return; // (gone to another screen while the drawings loaded)
  stopPets();
  const found = Pets.found();
  const out = Pets.out();
  const gifts = Pets.gifts();
  const all = Object.keys(PETS);

  const intro = make('div', 'card pets-head');
  const slots = Pets.slots();
  intro.append(
    make('b', '', tr('pets.count', { n: num(found.length), of: num(all.length) })),
    make('p', '', tr('pets.intro')),
    make('p', '', slots < 3 ? tr('pets.room', { n: slots }) : tr('pets.roomAll', { n: slots })),
    make('p', '', tr('pets.tap'))
  );

  const grid = make('div', 'pets-grid');
  for (const id of all) {
    const has = found.includes(id);
    const tile = make('div', `card pet-tile${has ? '' : ' lost'}${out.includes(id) ? ' with' : ''}`);
    tile.dataset.pet = id;
    const stage = make('div', 'pet-stage');
    const name = make('b', '', has ? Pets.name(id) : '?');
    const home = make('small', 'pet-home', tr('pets.home', { home: Pets.home(id) }));
    if (has) {
      const pet = new Pet(id, petLook(id));
      stage.append(pet.el);
      showing.push(pet);
      if (out.includes(id)) pet.start();
      // its picture and name open its page
      const door = make('button', 'pet-open');
      door.setAttribute('aria-label', tr('pets.open', { pet: Pets.name(id) }));
      door.append(stage, name, home);
      door.addEventListener('click', () => open(id));
      if (gifts.includes(id)) door.append(make('i', 'pet-new', tr('pets.new')));
      const bar = make('span', 'pet-bar');
      bar.append(make('i', ''));
      bar.firstChild.style.width = `${along(Pets.hearts(id)) * 100}%`;
      const btn = make('button', 'btn');
      btn.dataset.take = id;
      setButton(btn, out.includes(id));
      btn.addEventListener('click', () => take(id, page));
      tile.append(door, heartCount(id), bar, btn);
    } else {
      stage.append(petSvg(id, true));
      tile.append(stage, name, home, make('small', 'pet-themes', themeNames(id)));
    }
    grid.append(tile);
  }
  page.replaceChildren(intro, grid);
  page.scrollTop = 0;
}

/** A tile's button: "Take along", or "With you" (pressed) while the pet is out. */
function setButton(btn, isOut) {
  btn.textContent = tr(isOut ? 'pets.withYou' : 'pets.take');
  btn.classList.toggle('btn-primary', isOut);
  btn.setAttribute('aria-pressed', String(isOut));
}

/** The button was tapped: the pet comes along (another may have to stay), or stays home. */
function take(id, page) {
  Pets.toggle(id);
  const out = Pets.out();
  for (const pet of showing) {
    const isOut = out.includes(pet.id);
    const tile = page.querySelector(`[data-pet="${pet.id}"]`);
    tile.classList.toggle('with', isOut);
    setButton(tile.querySelector('[data-take]'), isOut);
    if (isOut) {
      pet.start();
      if (pet.id === id) pet.play('cheer');
    } else pet.stop();
  }
  PetPlaces.refresh();
}

// ---------- one pet's page ----------
const REWARDS = CONFIG.PET_REWARDS;
/** Is the reward at place `i` the pet's best trick (the last of them)? */
const isBest = (i) => REWARDS[i][1] === 'trick' && !REWARDS.slice(i + 1).some(([, kind]) => kind === 'trick');

/** How far along the bar `n` hearts are, from 0 to 1: the rewards are spaced evenly under it. */
function along(n) {
  const i = REWARDS.findIndex(([at]) => n < at);
  if (i < 0) return 1;
  const from = i ? REWARDS[i - 1][0] : 0;
  const start = i ? (i - 0.5) / REWARDS.length : 0;
  const end = (i + 0.5) / REWARDS.length;
  return start + ((end - start) * (n - from)) / (REWARDS[i][0] - from);
}

/** What the next hearts bring, as a sentence. */
function heartsLine(id) {
  const n = Pets.hearts(id);
  const hearts = countOf('pets.hearts', n);
  const i = REWARDS.findIndex(([at]) => n < at);
  if (i < 0) return tr('pets.heartsAll', { hearts });
  const what = isBest(i) ? tr('pets.next.trickBest') : tr(`pets.next.${REWARDS[i][1]}`);
  return tr('pets.heartsNext', { hearts, n: num(REWARDS[i][0] - n), what });
}

/**
 * Fill the page of the pet chosen last (choosePet). `title`: the top bar's
 * heading. Returns false if there's no such pet to show.
 */
export async function renderPet(page, title) {
  const id = current;
  if (!id || !Pets.has(id)) return false;
  title.textContent = Pets.name(id);
  const mine = ++asked;
  const { Pet, itemSvg, tricksOf } = await petKit();
  if (mine !== asked || !page.offsetParent) return true; // (gone, or another pet chosen, meanwhile)
  stopPets();
  const hearts = Pets.hearts(id);
  const fresh = Pets.takeGifts(id); // (earned since the last visit: marked "New" this once)

  // the pet itself
  const hero = make('section', 'card pet-hero');
  const stage = make('div', 'pet-stage');
  const pet = new Pet(id, petLook(id));
  pet.el.addEventListener('click', () => pet.pat());
  stage.append(pet.el);
  hero.append(stage);
  showing.push(pet);

  // its hearts, and what they earn
  const progress = make('section', 'card pet-progress');
  const bar = make('div', 'pet-bar');
  bar.append(make('i', ''));
  bar.firstChild.style.width = `${along(hearts) * 100}%`;
  const steps = make('ol', 'pet-steps');
  const next = REWARDS.findIndex(([at]) => hearts < at);
  REWARDS.forEach(([at, kind], i) => {
    const li = make('li', hearts >= at ? 'got' : i === next ? 'next' : '');
    const icon = make('i', '');
    if (kind === 'trick') icon.innerHTML = isBest(i) ? BURST : STAR;
    else icon.append(itemSvg(kind, id));
    li.append(icon, make('span', '', num(at)));
    steps.append(li);
  });
  const btn = make('button', 'btn');
  setButton(btn, Pets.out().includes(id));
  btn.addEventListener('click', () => {
    const isOut = Pets.toggle(id);
    setButton(btn, isOut);
    if (isOut) pet.play('cheer');
    PetPlaces.refresh();
  });
  progress.append(bar, steps, make('p', 'pet-line', heartsLine(id)));
  if (hearts < REWARDS[0][0]) progress.append(make('p', 'pet-line muted', tr('pets.howHearts')));
  progress.append(btn);

  page.replaceChildren(
    hero,
    progress,
    closet(id, pet, itemSvg, fresh),
    trickCard(id, pet, tricksOf(id), fresh),
    homeCard(id)
  );
  page.scrollTop = 0;
  pet.start();
  return true;
}

/**
 * Everything to wear and ride, a kind at a time: the player taps a thing and
 * the pet (`pet`: the one on the page) has it on. What nobody has earned yet is
 * a shadow, and says who earns it. itemSvg: draws a thing (js/pet-show.js);
 * fresh: the hearts at which this pet earned what's new.
 */
function closet(id, pet, itemSvg, fresh) {
  const card = make('section', 'card pet-closet');
  const kinds = make('div', 'pet-kinds');
  const things = make('div', 'pet-things');
  const line = make('p', 'pet-line');
  line.setAttribute('aria-live', 'polite');
  const about = make('p', 'pet-line muted');
  card.append(kinds, things, line, about);
  /** The hearts a thing of this kind takes. */
  const hearts = (kind) => REWARDS.find(([, what]) => what === kind)[0];
  /** Is this pet's own thing of this kind new to the player? */
  const isNew = (kind) => fresh.includes(hearts(kind));

  /** Shows what's on now: the pressed one, and its name under them all. */
  const mark = (kind) => {
    const on = Pets.look(id)[kind];
    for (const b of things.children) b.setAttribute('aria-pressed', String(b.dataset.from === (on || '')));
    line.textContent = on
      ? tr('pets.wearing', { item: tr(`item.${kind}.${on}`) })
      : tr(`pets.nothingOn.${kind}`);
  };

  /** Fills the grid with one kind of thing. */
  const show = (kind) => {
    for (const b of kinds.children) b.setAttribute('aria-pressed', String(b.dataset.kind === kind));
    about.textContent = tr(kind === 'ride' ? 'pets.rideWhen' : 'pets.shared');
    /** Can this pet's one be used yet? */
    const earned = (from) => Pets.earned(kind, from);
    // nothing, then its own, then the others' that can be used, then the rest
    const others = Object.keys(PETS).filter((p) => p !== id);
    const order = ['', id, ...others.filter(earned), ...others.filter((p) => !earned(p))];
    things.replaceChildren(
      ...order.map((from) => {
        const b = make('button', 'pet-thing');
        b.dataset.from = from;
        if (!from) {
          b.classList.add('none');
          b.setAttribute('aria-label', tr(`pets.nothingOn.${kind}`));
          b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';
        } else if (earned(from)) {
          b.setAttribute('aria-label', tr(`item.${kind}.${from}`));
          b.append(itemSvg(kind, from));
          if (from === id && isNew(kind)) b.append(make('i', 'pet-new', tr('pets.new')));
        } else {
          b.classList.add('lost');
          b.setAttribute('aria-label', notYet(kind, from));
          b.append(itemSvg(kind, from, true));
        }
        b.addEventListener('click', () => {
          if (from && !earned(from)) {
            line.textContent = notYet(kind, from);
            return;
          }
          Pets.wear(id, kind, from || null);
          pet.dress(petLook(id));
          mark(kind);
          if (from) pet.play(kind === 'ride' ? 'ride' : 'cheer');
        });
        return b;
      })
    );
    mark(kind);
  };
  /** Who earns this, and when. (A pet not found yet keeps its name to itself.) */
  const notYet = (kind, from) =>
    Pets.has(from)
      ? tr('pets.locked', { item: tr(`item.${kind}.${from}`), pet: Pets.name(from), n: hearts(kind) })
      : tr('pets.lockedLost', { n: hearts(kind) });

  for (const kind of KINDS) {
    const b = make('button', 'pet-kind');
    b.dataset.kind = kind;
    b.append(itemSvg(kind, id), make('span', '', tr(`pets.kind.${kind}`)));
    if (isNew(kind)) b.append(make('i', 'pet-new', tr('pets.new')));
    b.addEventListener('click', () => show(kind));
    kinds.append(b);
  }
  show(KINDS.find(isNew) || KINDS[0]);
  return card;
}

/**
 * Its tricks (`names`: all of them, in the order they're learned): a tap shows one. Those still to
 * be learned say when. fresh: as for closet.
 */
function trickCard(id, pet, names, fresh) {
  const card = make('section', 'card pet-tricks');
  const row = make('div', 'pet-trick-row');
  const learned = REWARDS.filter(([, kind]) => kind === 'trick');
  names.forEach((name, i) => {
    const at = learned[i - (names.length - learned.length)]?.[0] || 0; // (0: one it could do from the start)
    const known = Pets.hearts(id) >= at;
    const b = make('button', `chip pet-trick${known ? '' : ' lost'}`);
    b.innerHTML = known
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>'
      : HEART;
    b.append(make('span', '', known ? tr(`trick.${id}.${name}`) : num(at)));
    if (fresh.includes(at)) b.append(make('i', 'pet-new', tr('pets.new')));
    if (known) b.addEventListener('click', () => pet.play(name));
    else {
      b.disabled = true;
      b.setAttribute('aria-label', tr('pets.trickLocked', { n: num(at) }));
    }
    row.append(b);
  });
  card.append(make('h3', '', tr('pets.tricks')), row);
  if (Motion.reduced) card.append(make('p', 'pet-line muted', tr('pets.still')));
  return card;
}

/** Its home, and the themes it lives in. */
function homeCard(id) {
  const card = make('section', 'card pet-homes');
  card.append(
    make('h3', '', tr('pets.home', { home: Pets.home(id) })),
    make('p', 'pet-line', tr('pets.livesIn', { themes: themeNames(id) }))
  );
  return card;
}

// ---------- the win card, and the card for a new pet ----------
/**
 * On the win card: what the pets earned with this win (Pets.win), one line
 * each, with the pet wearing or doing it. Its new hat, glasses, scarf or special
 * item is on it there even if the player has it in another pet's, which it keeps
 * everywhere else. `open(id)`: a line was tapped.
 */
export async function fillPetGifts(box, earned, open) {
  const lines = earned.map(({ id, kind }) => {
    const b = make('button', 'win-pet');
    b.append(make('span', 'win-pet-art'), make('span', 'win-pet-text'));
    b.lastChild.append(
      make('b', '', tr(`win.petEarned.${kind}`, { pet: Pets.name(id) })),
      // (a trick's name comes with the drawings, below)
      make('small', '', kind === 'trick' ? '' : tr(`item.${kind}.${id}`))
    );
    b.addEventListener('click', () => open(id));
    return b;
  });
  box.replaceChildren(...lines);
  box.hidden = !lines.length;
  if (!lines.length) return;
  const { Pet, tricksOf } = await petKit();
  if (!lines[0].isConnected) return; // (another win since)
  earned.forEach(({ id, kind, trick }, i) => {
    // this line's pet, moving: it does its new trick, rides its new ride, or cheers for its new clothes
    const b = lines[i];
    const look = petLook(id);
    const pet = new Pet(id, kind === 'trick' ? look : { ...look, [kind]: id });
    const name =
      kind === 'trick' ? tricksOf(id).at(trick - 1 - REWARDS.filter(([, k]) => k === 'trick').length) : '';
    if (name) b.querySelector('small').textContent = tr(`trick.${id}.${name}`);
    b.querySelector('.win-pet-art').append(pet.el);
    // (not started: it does this once, and has no timers left running when the card is gone)
    setTimeout(() => pet.el.isConnected && pet.play(name || (kind === 'ride' ? 'ride' : 'cheer')), 1500);
  });
}

/** Fill the card for a new pet: its picture (jumping for joy), name and what it means. */
export async function fillPetCard(id, { picture, title, text }) {
  const { Pet } = await petKit();
  const pet = new Pet(id, petLook(id));
  picture.replaceChildren(pet.el);
  title.textContent = Pets.name(id);
  text.textContent = tr(Pets.out().includes(id) ? 'pets.cardOut' : 'pets.cardHome');
  pet.start();
  setTimeout(() => pet.play('cheer'), 500);
  return pet;
}
