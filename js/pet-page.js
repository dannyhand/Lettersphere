// The Pets page (#/pets): every pet, found or not, and the button that takes
// one along; and the picture on the card for a new pet.
//
// Found pets show their name, home, friendship (hearts) and a "Take along"
// button; a tap on the picture gets a trick. The others are shadows, with the
// themes they live in, so the player knows where to look.
import { Pets, PETS } from './pets.js';
import { PetPlaces, petKit } from './pet-places.js';
import { getTheme } from './themes.js';
import { tr, num } from './i18n.js';

const HEART =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C3 14.5 3 5 8.5 5c1.7 0 2.9 1.1 3.5 2.5C12.6 6.1 13.8 5 15.5 5 21 5 21 14.5 12 20.5z"/></svg>';

let showing = []; // the page's pets (Pet), so their timers can be stopped

/** Leave the page: every pet on it holds still. */
export function stopPets() {
  for (const pet of showing) pet.stop();
  showing = [];
}

/** The names of a pet's themes, as one line. */
const themeNames = (id) => PETS[id].map((t) => getTheme(t).name).join(', ');

/** Fill the Pets page. */
export async function renderPets(page) {
  const { Pet, petSvg } = await petKit();
  if (!page.offsetParent) return; // (gone to another screen while the drawings loaded)
  stopPets();
  const found = Pets.found();
  const out = Pets.out();
  const all = Object.keys(PETS);

  const intro = document.createElement('div');
  intro.className = 'card pets-head';
  intro.innerHTML = '<b></b><p></p><p></p>';
  intro.querySelector('b').textContent = tr('pets.count', { n: num(found.length), of: num(all.length) });
  const [how, room] = intro.querySelectorAll('p');
  how.textContent = tr('pets.intro');
  const slots = Pets.slots();
  room.textContent = slots < 3 ? tr('pets.room', { n: slots }) : tr('pets.roomAll', { n: slots });

  const grid = document.createElement('div');
  grid.className = 'pets-grid';
  for (const id of all) {
    const has = found.includes(id);
    const tile = document.createElement('div');
    tile.className = 'card pet-tile' + (has ? '' : ' lost') + (out.includes(id) ? ' with' : '');
    tile.dataset.pet = id;
    tile.innerHTML =
      '<div class="pet-stage"></div><b></b><small class="pet-home"></small>' +
      (has
        ? '<span class="pet-friend"></span><button class="btn"></button>'
        : '<small class="pet-themes"></small>');
    const stage = tile.querySelector('.pet-stage');
    if (has) {
      const pet = new Pet(id);
      stage.append(pet.el);
      pet.el.addEventListener('click', () => pet.pat());
      showing.push(pet);
      if (out.includes(id)) pet.start();
    } else {
      stage.append(petSvg(id, true));
    }
    tile.querySelector('b').textContent = has ? Pets.name(id) : '?';
    tile.querySelector('.pet-home').textContent = tr('pets.home', { home: Pets.home(id) });
    if (has) {
      const friend = tile.querySelector('.pet-friend');
      const n = Pets.friendship(id);
      friend.innerHTML = HEART;
      friend.append(num(n));
      friend.title = tr('pets.friendship', { n });
      friend.setAttribute('role', 'img');
      friend.setAttribute('aria-label', friend.title);
      const btn = tile.querySelector('button');
      btn.dataset.take = id;
      setButton(btn, out.includes(id));
      btn.addEventListener('click', () => take(id, page));
    } else {
      tile.querySelector('.pet-themes').textContent = themeNames(id);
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
    setButton(tile.querySelector('button'), isOut);
    if (isOut) {
      pet.start();
      if (pet.id === id) pet.play('cheer');
    } else pet.stop();
  }
  PetPlaces.refresh();
}

/** Fill the card for a new pet: its picture (jumping for joy), name and what it means. */
export async function fillPetCard(id, { picture, title, text }) {
  const { Pet } = await petKit();
  const pet = new Pet(id);
  picture.replaceChildren(pet.el);
  title.textContent = Pets.name(id);
  text.textContent = tr(Pets.out().includes(id) ? 'pets.cardOut' : 'pets.cardHome');
  pet.start();
  setTimeout(() => pet.play('cheer'), 500);
  return pet;
}
