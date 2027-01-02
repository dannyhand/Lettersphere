// The themes, grouped light / semi-dark / dark / special. Add a theme by adding
// an entry here — Themes & Perks builds its picker from this list, grouped by
// `mode`, in this order. A new theme also needs: its name (theme.<id>) in
// js/i18n/, a code in THEME_CODES below, and usually a background
// (js/backgrounds.js explains how). The Special themes also change how the
// squares and wheel are drawn: css/themes-special.css (Castle and Treasure:
// css/themes-retro.css).
//
// Each var becomes a CSS custom property (--bg, --surface, ...):
//   bg          page background            surface     cards, wheel, buttons
//   surface-2   borders, inactive bits     text/muted  main / secondary text
//   accent      main color (found cells, selected letters)
//   accent-text text drawn on accent       accent-2    hint button, stars
//   cell-empty  unsolved crossword squares cell-filled / cell-text  solved squares
//   wheel-bg / wheel-letter               the letter circle
//   shadow-color  "r, g, b" used for soft shadows
// Words in some of these colours would be too faint on some of the others, so
// textColours() below makes more from them, for text: --accent-ink, --muted-2,
// and --accent-deep for what small words stand on...

import { Native } from './native.js';
import { tr } from './i18n.js';

// Short builder so each theme fits in a few lines. `name` is the English name:
// the game shows theme.<id> from js/i18n/en-US.js (the same, or a translation),
// and the server reads the English one from this file for the moderation page
// (api/leaderboard.php premiumThemes), so keep it here too. `mode`: its group
// (MODES, below; 'extra' for EXTRAS). `c`: its colours, by the names listed above
// (a few follow from others when they're left out), `scheme` where it isn't what
// the group says, and `premium` if it costs a token.
function theme(id, name, mode, c) {
  return {
    id,
    englishName: name,
    // the name players see, in the game's language (looked up when shown, so
    // changing the language changes it)
    get name() {
      return tr(`theme.${id}`);
    },
    mode,
    // unlocked with a theme token (js/unlocks.js); free from the start otherwise
    premium: !!c.premium,
    // light or dark, for browser widgets and the phone's status-bar icons
    scheme: c.scheme ?? (mode === 'light' ? 'light' : 'dark'),
    vars: {
      bg: c.bg,
      surface: c.surface,
      'surface-2': c.surface2,
      text: c.text,
      muted: c.muted,
      accent: c.accent,
      'accent-text': c.accentText,
      'accent-2': c.accent2,
      'cell-empty': c.cellEmpty ?? c.surface2,
      'cell-filled': c.cellFilled ?? c.accent,
      'cell-text': c.cellText ?? c.accentText,
      'wheel-bg': c.wheelBg ?? c.surface,
      'wheel-letter': c.wheelLetter ?? c.text,
      'shadow-color': c.shadow ?? '0, 0, 0',
    },
  };
}

// The theme groups on Themes & Perks (labels: themes.mode.<id>)
export const MODES = ['light', 'semi', 'dark', 'special'].map((id) => ({
  id,
  // the group's heading on Themes & Perks, in the game's language
  get label() {
    return tr(`themes.mode.${id}`);
  },
}));

export const THEMES = [
  // ---------------- light ----------------
  theme('daylight', 'Daylight', 'light', {
    bg: '#f4f6fb',
    surface: '#ffffff',
    surface2: '#e6ebf4',
    text: '#1c2333',
    muted: '#687185',
    accent: '#3d6df2',
    accentText: '#ffffff',
    accent2: '#ffb020',
    cellEmpty: '#d0dbee',
    shadow: '28, 35, 51',
  }),
  theme('mint', 'Mint', 'light', {
    bg: '#eef7f3',
    surface: '#ffffff',
    surface2: '#dcefe6',
    text: '#15302a',
    muted: '#5c766f',
    accent: '#10a37f',
    accentText: '#ffffff',
    accent2: '#ffc94d',
    cellEmpty: '#bfe0d1',
    shadow: '21, 48, 42',
  }),
  theme('coral', 'Coral', 'light', {
    bg: '#fdf3ee',
    surface: '#ffffff',
    surface2: '#f6e1d7',
    text: '#3a1f17',
    muted: '#89695e',
    accent: '#ef5d4f',
    accentText: '#ffffff',
    accent2: '#2fb5a8',
    cellEmpty: '#f3ddd2',
    shadow: '58, 31, 23',
  }),
  // a valley in cherry time: a snowy mountain, a red bridge, petals drifting down
  theme('blossom', 'Blossom', 'light', {
    bg: '#fdf0f3',
    surface: '#ffffff',
    surface2: '#f6dbe3',
    text: '#3d1f2b',
    muted: '#8b6574',
    accent: '#dc4b77',
    accentText: '#ffffff',
    accent2: '#efa23a',
    cellEmpty: '#ecbfce',
    shadow: '61, 31, 43',
  }),
  // an iceberg above and below the water, penguins, a seal, a whale and her calf
  theme('glacier', 'Glacier', 'light', {
    bg: '#edf5fa',
    surface: '#ffffff',
    surface2: '#d8e8f2',
    text: '#12304a',
    muted: '#577387',
    accent: '#2b82d9',
    accentText: '#ffffff',
    accent2: '#9566f5',
    cellEmpty: '#b4cde3',
    shadow: '18, 48, 74',
  }),
  // a wild beach from above: shells, a crab, baby turtles, gulls and waves washing in
  theme('seaside', 'Seaside', 'light', {
    bg: '#fbf2e2',
    surface: '#fffdf8',
    surface2: '#f0e2c6',
    text: '#24363d',
    muted: '#676f78',
    accent: '#1690a6',
    accentText: '#ffffff',
    accent2: '#ef8458',
    cellEmpty: '#e7d3ad',
    shadow: '36, 54, 61',
  }),
  // rolling green hills, wild flowers, a cottage and sheep under a sunny sky
  theme('meadow', 'Meadow', 'light', {
    premium: true,
    bg: '#eaf6ff',
    surface: '#ffffff',
    surface2: '#d6ebd3',
    text: '#1d3a1b',
    muted: '#5a7755',
    accent: '#3f9e3a',
    accentText: '#ffffff',
    accent2: '#ee9a2a',
    cellEmpty: '#d4ead0',
    shadow: '29, 58, 27',
  }),
  // soft washes of colour bleeding into each other on textured paper, sprays of flowers, a hummingbird
  theme('watercolor', 'Watercolor', 'light', {
    premium: true,
    bg: '#fbf7f1',
    surface: '#ffffff',
    surface2: '#efe5dc',
    text: '#2e2833',
    muted: '#776f7c',
    accent: '#3f74b5',
    accentText: '#ffffff',
    accent2: '#e07a52',
    cellEmpty: '#eee3d8',
    shadow: '46, 40, 51',
  }),
  // white glaze painted in cobalt blue: a plate with a windmill on it, vines, painted tiles and swallows
  theme('porcelain', 'Porcelain', 'light', {
    premium: true,
    bg: '#f3f6fb',
    surface: '#ffffff',
    surface2: '#dde6f3',
    text: '#13264d',
    muted: '#5b6c8e',
    accent: '#1f4fa8',
    accentText: '#ffffff',
    accent2: '#c79a3e',
    cellEmpty: '#d9e3f1',
    shadow: '19, 38, 77',
  }),
  // a field of sunflowers at sunrise, great ones nodding close by
  theme('sunflower', 'Sunflower', 'light', {
    premium: true,
    bg: '#fff8e4',
    surface: '#fffdf5',
    surface2: '#f5e6bd',
    text: '#3a2b0c',
    muted: '#816f47',
    accent: '#e39a0c',
    accentText: '#2a1c00',
    accent2: '#d4553a',
    cellEmpty: '#ecd79c',
    shadow: '58, 43, 12',
  }),
  // lined notebook paper with doodles coloured in with crayon, pencils and paper airplanes
  theme('notebook', 'Notebook', 'light', {
    premium: true,
    bg: '#fbf9f2',
    surface: '#ffffff',
    surface2: '#e9e5d7',
    text: '#262a37',
    muted: '#6c7080',
    accent: '#2f5fd0',
    accentText: '#ffffff',
    accent2: '#f0b22e',
    cellEmpty: '#ebe6d6',
    shadow: '38, 42, 55',
  }),
  // rows of lavender running to a hilltop village and a farmhouse, a bicycle, bees
  theme('lavender', 'Lavender', 'light', {
    premium: true,
    bg: '#f6f2fb',
    surface: '#ffffff',
    surface2: '#e7def3',
    text: '#2d2342',
    muted: '#756b8a',
    accent: '#7656c0',
    accentText: '#ffffff',
    accent2: '#e49b2f',
    cellEmpty: '#e6dcf2',
    shadow: '45, 35, 66',
  }),
  // a desert morning: dune after dune, a pool with palms and tents, a line of camels, a fennec
  theme('dunes', 'Dunes', 'light', {
    premium: true,
    bg: '#fbf0dc',
    surface: '#fffaf0',
    surface2: '#efdcbc',
    text: '#45291a',
    muted: '#8a6a52',
    accent: '#c2571f',
    accentText: '#ffffff',
    accent2: '#1f93a0',
    cellEmpty: '#e6cba0',
    shadow: '69, 41, 26',
  }),
  // a cold fizzy drink from inside the glass: citrus slices, ice, a straw, mint, bubbles
  theme('citrus', 'Citrus', 'light', {
    premium: true,
    bg: '#fffbe4',
    surface: '#ffffff',
    surface2: '#f3ecbc',
    text: '#2f3a12',
    muted: '#727a45',
    accent: '#e8690b',
    accentText: '#ffffff',
    accent2: '#6fae14',
    cellEmpty: '#efe6a8',
    shadow: '74, 66, 14',
  }),
  // a world folded from paper: strings of cranes, a fox and a rabbit, pinwheels, boats on pleated waves
  theme('origami', 'Origami', 'light', {
    premium: true,
    bg: '#fbf6ee',
    surface: '#ffffff',
    surface2: '#efe6d8',
    text: '#2a2833',
    muted: '#7c7682',
    accent: '#d7263d',
    accentText: '#ffffff',
    accent2: '#34509f',
    cellEmpty: '#ece2d0',
    shadow: '60, 48, 30',
  }),
  // inside an old glasshouse: white ironwork, orchids, big leaves and butterflies
  theme('greenhouse', 'Greenhouse', 'light', {
    premium: true,
    bg: '#f3f8ee',
    surface: '#ffffff',
    surface2: '#e2eedc',
    text: '#22312a',
    muted: '#6b7d70',
    accent: '#b5308a',
    accentText: '#ffffff',
    accent2: '#2f9460',
    cellEmpty: '#dfead7',
    shadow: '40, 70, 50',
  }),
  // a fair on a summer afternoon: a big wheel, a roundabout, striped tents and bunting
  theme('fairground', 'Fairground', 'light', {
    premium: true,
    bg: '#fff5ec',
    surface: '#ffffff',
    surface2: '#fbe6d8',
    text: '#2f2a3d',
    muted: '#8b7d8a',
    accent: '#0b8f99',
    accentText: '#ffffff',
    accent2: '#f0557f',
    cellEmpty: '#f1d2bd',
    shadow: '90, 50, 40',
  }),
  // seen from above: a gingham blanket on the grass, a spread of food, a sleeping cat, butterflies and a bee
  theme('picnic', 'Picnic', 'light', {
    premium: true,
    bg: '#fff6ef',
    surface: '#ffffff',
    surface2: '#fbe4de',
    text: '#33272a',
    muted: '#8f7b7d',
    accent: '#d9434e',
    accentText: '#ffffff',
    accent2: '#3f9a4a',
    cellEmpty: '#f7ddd6',
    shadow: '90, 40, 40',
  }),
  // a parcel's brown paper with the post spread out on it: striped envelopes, stamps whose pictures move, a pigeon
  theme('airmail', 'Airmail', 'light', {
    premium: true,
    bg: '#f3e6cd',
    surface: '#fffaf0',
    surface2: '#ecdabb',
    text: '#33271a',
    muted: '#7d6a50',
    accent: '#27457c',
    accentText: '#ffffff',
    accent2: '#d2383f',
    cellEmpty: '#dcc398',
    shadow: '84, 58, 24',
  }),
  // a misty valley of ferns: two great long-necks, a nest of eggs, flying reptiles going over
  theme('prehistoric', 'Prehistoric', 'light', {
    premium: true,
    bg: '#f4f6e1',
    surface: '#fffff8',
    surface2: '#e2ebc6',
    text: '#26301a',
    muted: '#6a7755',
    accent: '#5b8118',
    accentText: '#ffffff',
    accent2: '#df8423',
    cellEmpty: '#cbdba6',
    shadow: '44, 62, 24',
  }),
  // a grand piano from above, playing by itself: keys, felt hammers, long strings, a mouse asleep on it
  theme('sonata', 'Sonata', 'light', {
    premium: true,
    bg: '#fbf3e3',
    surface: '#fffdf7',
    surface2: '#f0e0c4',
    text: '#381a20',
    muted: '#86686a',
    accent: '#8c2038',
    accentText: '#ffffff',
    accent2: '#c78f26',
    cellEmpty: '#dfc39a',
    shadow: '74, 34, 26',
  }),
  // the deck of a big wooden ship, looking out over the starboard rail (js/backgrounds-ship.js)
  theme('starboard', 'Starboard Serenity', 'light', {
    premium: true,
    bg: '#dff1f6',
    surface: '#fdfaf3',
    surface2: '#efe2cb',
    text: '#23384a',
    muted: '#5f7482',
    accent: '#0c7793',
    accentText: '#ffffff',
    accent2: '#d98a2b',
    cellEmpty: '#bcdbe4',
    shadow: '40, 70, 90',
  }),

  // the platform of a tiny station right beside the sea at midday, in pixel art (js/backgrounds-station.js)
  theme('seaside-station', 'Seaside Station', 'light', {
    premium: true,
    bg: '#cdeaf5',
    surface: '#fdfaf1',
    surface2: '#e9ece4',
    text: '#1f3a4d',
    muted: '#557082',
    accent: '#c23b2f',
    accentText: '#ffffff',
    accent2: '#e0a012',
    cellEmpty: '#8cbfdd',
    shadow: '30, 70, 100',
  }),
  // a country road just after a shower, its puddles full of sky, in pixel art (js/backgrounds-after-rain.js)
  theme('after-the-rain', 'After the Rain', 'light', {
    premium: true,
    bg: '#e4ebf1',
    surface: '#fcfcf8',
    surface2: '#e8ecea',
    text: '#2a3449',
    muted: '#606c82',
    accent: '#5560c4',
    accentText: '#ffffff',
    accent2: '#d97a1e',
    cellEmpty: '#b0c2dc',
    shadow: '50, 60, 90',
  }),
  // in the basket of a hot-air balloon at sunrise (js/backgrounds-balloons.js)
  theme('balloons', 'Balloons', 'light', {
    premium: true,
    bg: '#fff1e2',
    surface: '#fffaf4',
    surface2: '#ffe3cd',
    text: '#3b2433',
    muted: '#7d5c66',
    accent: '#cb443b',
    accentText: '#ffffff',
    accent2: '#2f93b5',
    cellEmpty: '#ffd9bd',
    shadow: '110, 60, 70',
  }),
  // a picture book whose paper lands fold up and are turned over (js/backgrounds-popup.js)
  theme('popup', 'Pop-Up Book', 'light', {
    premium: true,
    bg: '#fdf1dc',
    surface: '#fffbf3',
    surface2: '#f7e3c4',
    text: '#2b2f45',
    muted: '#6b6272',
    accent: '#12777f',
    accentText: '#ffffff',
    accent2: '#e8702f',
    cellEmpty: '#f1d9b4',
    shadow: '90, 59, 51',
  }),
  // a baker's window, and a big cake that the letters are on (js/backgrounds-bakery.js)
  theme('bakery', 'Bakery', 'light', {
    premium: true,
    bg: '#f3f7e4',
    surface: '#fffef9',
    surface2: '#e2ecca',
    text: '#47242f',
    muted: '#75595f',
    accent: '#c93266',
    accentText: '#ffffff',
    accent2: '#548031',
    cellEmpty: '#d8e5bb',
    shadow: '90, 60, 60',
  }),

  // a whale and her calf that swim over a sea of clouds, in pixel art (js/backgrounds-sky-whales.js)
  theme('sky-whales', 'Sky Whales', 'light', {
    premium: true,
    bg: '#eee4fb',
    surface: '#fffbff',
    surface2: '#e6d9f6',
    text: '#35215c',
    muted: '#705f96',
    accent: '#8a4bc6',
    accentText: '#ffffff',
    accent2: '#f08a55',
    cellEmpty: '#c9b3ea',
    shadow: '70, 40, 120',
  }),
  // a sunlit grove with a family of pandas, in ink on rice paper (js/backgrounds-bamboo.js)
  theme('bamboo', 'Bamboo', 'light', {
    premium: true,
    bg: '#f5f5dc',
    surface: '#fdfdf1',
    surface2: '#e6eac4',
    text: '#252f12',
    muted: '#656f48',
    accent: '#b3cc3c',
    accentText: '#1f2a08',
    accent2: '#c43d2c',
    cellEmpty: '#dbe2ac',
    shadow: '50, 60, 20',
  }),
  // misty hills with rows of tea, red pandas and a little train, in pixel art (js/backgrounds-tea-hills.js)
  theme('tea-hills', 'Tea Hills', 'light', {
    premium: true,
    bg: '#f2f6dd',
    surface: '#fdfef3',
    surface2: '#e0eabd',
    text: '#22340f',
    muted: '#5d7045',
    accent: '#a7c526',
    accentText: '#1c2a05',
    accent2: '#c9502c',
    cellEmpty: '#c6d78c',
    shadow: '50, 70, 20',
  }),
  // the inside of a pearly shell, round the letter wheel (js/backgrounds-nautilus.js)
  theme('nautilus', 'Nautilus', 'light', {
    premium: true,
    bg: '#f3eff8',
    surface: '#ffffff',
    surface2: '#e7e3f4',
    text: '#2c2f55',
    muted: '#686c93',
    accent: '#8fd3e2',
    accentText: '#143a4a',
    accent2: '#f6a77c',
    cellEmpty: '#d3d2ec',
    shadow: '70, 66, 120',
  }),
  // a snowy garden at sunrise, through a window with ferns of ice on it, in pixel art (js/backgrounds-frosted.js)
  theme('frosted-window', 'Frosted Window', 'light', {
    premium: true,
    bg: '#eceefa',
    surface: '#fdfdff',
    surface2: '#dee2f5',
    text: '#26315a',
    muted: '#5f6a94',
    accent: '#8cc8f0',
    accentText: '#12345a',
    accent2: '#e0474f',
    cellEmpty: '#c6cdea',
    shadow: '60, 70, 120',
  }),

  // ---------------- semi-dark: mid-tone tinted backgrounds, light text ----------------
  theme('dusk', 'Dusk', 'semi', {
    bg: '#3b4660',
    surface: '#4a5672',
    surface2: '#5a6784',
    text: '#f3f5fa',
    muted: '#c3cbdc',
    accent: '#8fb0ff',
    accentText: '#18203a',
    accent2: '#ffcf5c',
  }),
  theme('sage', 'Sage', 'semi', {
    bg: '#3e5148',
    surface: '#4c6156',
    surface2: '#5b7165',
    text: '#f1f6f2',
    muted: '#cbd7d0',
    accent: '#8fdcb4',
    accentText: '#13291c',
    accent2: '#f6c26b',
  }),
  theme('clay', 'Clay', 'semi', {
    bg: '#5a4440',
    surface: '#6a524d',
    surface2: '#7a615b',
    text: '#fbf2ee',
    muted: '#dfc9c1',
    accent: '#ffab91',
    accentText: '#3a1f17',
    accent2: '#8fd3c7',
  }),
  theme('lilac', 'Lilac', 'semi', {
    bg: '#4a4462',
    surface: '#585174',
    surface2: '#686185',
    text: '#f5f2fb',
    muted: '#cdc7de',
    accent: '#c6adff',
    accentText: '#231b36',
    accent2: '#ffd27a',
  }),
  theme('lagoon', 'Lagoon', 'semi', {
    bg: '#2e5157',
    surface: '#3a6066',
    surface2: '#486f75',
    text: '#eefaf9',
    muted: '#bcd6d6',
    accent: '#7fe0d8',
    accentText: '#0f2d2b',
    accent2: '#ffb38a',
  }),
  theme('stone', 'Stone', 'semi', {
    bg: '#4a4743',
    surface: '#58554f',
    surface2: '#68645d',
    text: '#f5f3ef',
    muted: '#cec9c1',
    accent: '#f2c46d',
    accentText: '#2a2418',
    accent2: '#9ec7f2',
  }),
  // northern lights over snowy mountains and their lake, huskies by an igloo watching
  theme('aurora', 'Aurora', 'semi', {
    premium: true,
    bg: '#25374a',
    surface: '#30445a',
    surface2: '#3e536b',
    text: '#ecf7f6',
    muted: '#b0c5cf',
    accent: '#5cefbb',
    accentText: '#0b2a22',
    accent2: '#c59cff',
    cellEmpty: '#394e66',
  }),
  // a thunderstorm over the plains: lightning, wheat bending, a wind pump
  theme('storm', 'Storm', 'semi', {
    premium: true,
    bg: '#353d4b',
    surface: '#414a5a',
    surface2: '#505a6c',
    text: '#f0f3f7',
    muted: '#b7c0cd',
    accent: '#6cc0ff',
    accentText: '#0e2238',
    accent2: '#ffd84d',
    cellEmpty: '#4a5466',
  }),
  // a lakeside festival: paper lanterns in the sky and on the water
  theme('lantern', 'Lantern', 'semi', {
    premium: true,
    bg: '#3e3350',
    surface: '#4b3f60',
    surface2: '#5a4d71',
    text: '#fbf3ea',
    muted: '#d2c3d3',
    accent: '#ffab4c',
    accentText: '#3a1c02',
    accent2: '#ffe08a',
    cellEmpty: '#54476a',
  }),
  // a swamp at dusk: lily pads, bubbles, mist and fireflies
  theme('swamp', 'Swamp', 'semi', {
    premium: true,
    bg: '#1c2a22',
    surface: '#26372c',
    surface2: '#34493a',
    text: '#e9f2df',
    muted: '#a8bb9f',
    accent: '#8fd16a',
    accentText: '#13200f',
    accent2: '#f49ac1',
    cellEmpty: '#3d5544',
  }),
  // a great golden wing over the whole screen, ruffled by a breeze
  theme('plumage', 'Plumage', 'semi', {
    premium: true,
    bg: '#2a1b06',
    surface: '#3a2709',
    surface2: '#4d340e',
    text: '#fff6dc',
    muted: '#d8c08e',
    accent: '#ffc928',
    accentText: '#2b1a00',
    accent2: '#ff8a1c',
    cellEmpty: '#3d2a0c',
  }),
  // a wood in low sun: tall trunks, a turning canopy and falling leaves
  theme('autumn', 'Autumn', 'semi', {
    premium: true,
    bg: '#5c3423',
    surface: '#6e4130',
    surface2: '#84523d',
    text: '#fff3e3',
    muted: '#e6c5a6',
    accent: '#f5a742',
    accentText: '#3b1f0c',
    accent2: '#a8d08d',
    shadow: '30, 14, 8',
  }),
  // a wall of books by lamplight: a ladder, a clock, a globe, dust in the light
  theme('library', 'Library', 'semi', {
    premium: true,
    bg: '#4a2530',
    surface: '#5b303b',
    surface2: '#72424d',
    text: '#fbeee0',
    muted: '#dbb9ad',
    accent: '#f0dbad',
    accentText: '#3a2314',
    accent2: '#e3a94b',
    shadow: '20, 6, 10',
  }),
  // a red-rock canyon at sunset: stepped walls, a river, a waterfall, hawks
  theme('canyon', 'Canyon', 'semi', {
    premium: true,
    bg: '#62304a',
    surface: '#733b57',
    surface2: '#8a4d6b',
    text: '#fff0ea',
    muted: '#e6bfc9',
    accent: '#4fdccb',
    accentText: '#06302b',
    accent2: '#ffb454',
    shadow: '30, 8, 26',
  }),
  // a coral garden in warm, shallow water: fish, a turtle, light from above
  theme('reef', 'Reef', 'semi', {
    premium: true,
    bg: '#2c3b80',
    surface: '#384a92',
    surface2: '#475ba6',
    text: '#f4f6ff',
    muted: '#bcc6ea',
    accent: '#ff8a73',
    accentText: '#3a0f08',
    accent2: '#ffd95e',
    shadow: '8, 14, 48',
    cellEmpty: '#5068b6',
  }),
  // the works of a great clock: brass wheels turning each other, the escapement ticking
  theme('clockwork', 'Clockwork', 'semi', {
    premium: true,
    bg: '#22403c',
    surface: '#2d4f4a',
    surface2: '#3a605a',
    text: '#f3efe2',
    muted: '#b3c4bd',
    accent: '#e8b54a',
    accentText: '#2a1c05',
    accent2: '#e58a5e',
    shadow: '6, 22, 20',
  }),
  // an island volcano at dusk: lava running to the sea, ash and lightning above it
  theme('volcano', 'Volcano', 'semi', {
    premium: true,
    bg: '#2f3150',
    surface: '#3b3e62',
    surface2: '#4a4e77',
    text: '#f6f1f4',
    muted: '#bdb9d2',
    accent: '#ff6f43',
    accentText: '#3a0d02',
    accent2: '#ffc65c',
    shadow: '10, 8, 30',
  }),
  // an inn on a snowy night: a stone hearth, candles, mugs, a cat asleep by the fire
  theme('tavern', 'Tavern', 'semi', {
    premium: true,
    bg: '#38261b',
    surface: '#4a3325',
    surface2: '#624635',
    text: '#fdf0de',
    muted: '#d9bda1',
    accent: '#f0a040',
    accentText: '#2b1703',
    accent2: '#8ecbe8',
    cellEmpty: '#563c2b',
    shadow: '20, 11, 5',
  }),
  // the stalls before the show: velvet curtains, gold balconies, footlights
  theme('theater', 'Theater', 'semi', {
    premium: true,
    bg: '#43161f',
    surface: '#571f2a',
    surface2: '#702c3a',
    text: '#fff0e6',
    muted: '#e1b7af',
    accent: '#f7d98b',
    accentText: '#331a02',
    accent2: '#ff8fa0',
    cellEmpty: '#662632',
    shadow: '26, 4, 10',
  }),
  // shelves of glowing bottles round a bubbling cauldron
  theme('potion-shop', 'Potion Shop', 'semi', {
    premium: true,
    bg: '#172f2c',
    surface: '#203d39',
    surface2: '#2d524c',
    text: '#f2f8f0',
    muted: '#abc4ba',
    accent: '#f58be0',
    accentText: '#33082b',
    accent2: '#8df0a0',
    cellEmpty: '#2a4b45',
    shadow: '5, 20, 18',
  }),
  // a hillside cut open: lamplit rooms among the roots, the animals at home in them, ants in the tunnels
  theme('burrow', 'Burrow', 'semi', {
    premium: true,
    bg: '#4b3714',
    surface: '#5e471e',
    surface2: '#77602f',
    text: '#fdf5e0',
    muted: '#dcc89c',
    accent: '#b8de5a',
    accentText: '#1f2a06',
    accent2: '#ffa552',
    cellEmpty: '#806530',
    shadow: '24, 15, 3',
  }),
  // flowers, birds and hares sewn on a mulberry cloth, and a needle always sewing in one more
  theme('needlework', 'Needlework', 'semi', {
    premium: true,
    bg: '#561c4b',
    surface: '#6b2a5e',
    surface2: '#833c74',
    text: '#fff3f6',
    muted: '#e3b9d6',
    accent: '#ffc64a',
    accentText: '#3a0f30',
    accent2: '#8fe08a',
    cellEmpty: '#8d457e',
    shadow: '32, 4, 26',
  }),
  // an old radio set: glowing valves, an amber dial, and a lamp that says LETTERSPHERE in Morse code
  theme('shortwave', 'Shortwave', 'semi', {
    premium: true,
    bg: '#3f4128',
    surface: '#4f5235',
    surface2: '#646846',
    text: '#f8f4de',
    muted: '#cfcba2',
    accent: '#ffae42',
    accentText: '#2c1903',
    accent2: '#8df0a8',
    cellEmpty: '#6d714c',
    shadow: '17, 18, 6',
  }),
  theme('lava-lamp', 'Lava Lamp', 'semi', {
    premium: true,
    bg: '#43132e',
    surface: '#5e1f40',
    surface2: '#7a2b50',
    text: '#fff2ea',
    muted: '#e6b6bf',
    accent: '#ffa552',
    accentText: '#451126',
    accent2: '#ff7cb0',
    cellEmpty: '#7c3153',
    shadow: '28, 4, 16',
  }),
  theme('kayak', 'Kayak', 'semi', {
    premium: true,
    bg: '#1f3f68',
    surface: '#2c507c',
    surface2: '#3b6291',
    text: '#f4f8fc',
    muted: '#bdd0e4',
    accent: '#f2a35c',
    accentText: '#331a06',
    accent2: '#ffe08f',
    cellEmpty: '#416a9a',
    shadow: '6, 16, 38',
  }),
  // the same ship, at the helm at dusk, with a harbour ahead (js/backgrounds-ship.js)
  theme('portbound', 'Portbound', 'semi', {
    premium: true,
    bg: '#3d2f57',
    surface: '#4d3b69',
    surface2: '#64507f',
    text: '#fff1e2',
    muted: '#d8c2d3',
    accent: '#ffb057',
    accentText: '#351a10',
    accent2: '#7fe0b4',
    cellEmpty: '#6b5686',
    shadow: '20, 10, 34',
  }),
  // a roadside diner at dusk, and the drive-in across the road from it (js/backgrounds-roadside.js)
  theme('diner', 'Diner', 'semi', {
    premium: true,
    bg: '#17474f',
    surface: '#215a62',
    surface2: '#2f7179',
    text: '#fff6e6',
    muted: '#b9dbd8',
    accent: '#ff8573',
    accentText: '#3a0d10',
    accent2: '#ffd27a',
    cellEmpty: '#357a80',
    shadow: '3, 24, 30',
  }),
  // floating islands over a sea of clouds at twilight, and the airships that dock there
  theme('sky-harbor', 'Sky Harbor', 'semi', {
    premium: true,
    bg: '#302a72',
    surface: '#3d3686',
    surface2: '#524b9f',
    text: '#f5f2ff',
    muted: '#c3bee8',
    accent: '#a9a6ff',
    accentText: '#17123f',
    accent2: '#ffc56e',
    cellEmpty: '#574fa6',
    shadow: '12, 8, 46',
  }),
  // a hotel's pool at dusk, lit from below: the animals have it to themselves
  theme('after-hours', 'After Hours', 'semi', {
    premium: true,
    bg: '#0f5560',
    surface: '#18666f',
    surface2: '#257c84',
    text: '#f2fbf7',
    muted: '#b2dcd6',
    accent: '#3fe3cf',
    accentText: '#06302f',
    accent2: '#ffb48a',
    shadow: '2, 28, 34',
  }),
  // fresh-dyed silk hung up to dry, with the sun behind it: a young elephant and a cat are shadows on the cloth
  theme('silk-yard', 'Silk Yard', 'semi', {
    premium: true,
    bg: '#66194f',
    surface: '#7a2661',
    surface2: '#953a78',
    text: '#fff3f8',
    muted: '#efc2da',
    accent: '#ff7cc4',
    accentText: '#3d0630',
    accent2: '#ffc04d',
    cellEmpty: '#9c407c',
    shadow: '38, 4, 30',
  }),

  // ---------------- dark ----------------
  theme('midnight', 'Midnight', 'dark', {
    bg: '#0f1626',
    surface: '#1a2338',
    surface2: '#27324c',
    text: '#eef2fb',
    muted: '#8f9ab3',
    accent: '#5d8bff',
    accentText: '#ffffff',
    accent2: '#ffc145',
    cellEmpty: '#243049',
  }),
  theme('graphite', 'Graphite', 'dark', {
    bg: '#161618',
    surface: '#232326',
    surface2: '#323236',
    text: '#f2f2f0',
    muted: '#9a9a96',
    accent: '#f5b13d',
    accentText: '#1b1b1b',
    accent2: '#4fc3a1',
    cellEmpty: '#2d2d31',
  }),
  theme('plum', 'Plum', 'dark', {
    bg: '#1b1324',
    surface: '#271c34',
    surface2: '#362849',
    text: '#f4eefb',
    muted: '#a596b8',
    accent: '#c27dff',
    accentText: '#1b1324',
    accent2: '#ff8fab',
    cellEmpty: '#33264a',
  }),
  theme('forest', 'Forest', 'dark', {
    bg: '#0e1914',
    surface: '#182820',
    surface2: '#24382d',
    text: '#e9f5ee',
    muted: '#8fa99a',
    accent: '#3ecf8e',
    accentText: '#08170f',
    accent2: '#ffcf5c',
    cellEmpty: '#2b463a',
  }),
  theme('ember', 'Ember', 'dark', {
    bg: '#1a1210',
    surface: '#2a1d19',
    surface2: '#3b2b25',
    text: '#fbefe9',
    muted: '#b39b91',
    accent: '#ff7a45',
    accentText: '#1a1210',
    accent2: '#ffd166',
    cellEmpty: '#35261f',
  }),
  // a rainy street in an old film; mostly pure black, which saves battery on OLED phone screens
  theme('noir', 'Noir', 'dark', {
    bg: '#000000',
    surface: '#121212',
    surface2: '#232323',
    text: '#ffffff',
    muted: '#9a9a9a',
    accent: '#4dd0e1',
    accentText: '#00171a',
    accent2: '#ffd54f',
    cellEmpty: '#1c1c1c',
  }),
  // a spiral galaxy turning among nebulas
  theme('cosmos', 'Cosmos', 'dark', {
    premium: true,
    bg: '#080716',
    surface: '#13122a',
    surface2: '#201e3f',
    text: '#eceaff',
    muted: '#9b97c7',
    accent: '#9a7cff',
    accentText: '#ffffff',
    accent2: '#ffcf6b',
    cellEmpty: '#1c1a38',
  }),
  // far below the light: glowing jellyfish, an anglerfish, vents and a small submarine
  theme('deep-sea', 'Deep Sea', 'dark', {
    premium: true,
    bg: '#04141f',
    surface: '#0b2230',
    surface2: '#133243',
    text: '#e0f5fa',
    muted: '#84a8b6',
    accent: '#1fd1c1',
    accentText: '#022421',
    accent2: '#ff8fc7',
    cellEmpty: '#163c4d',
  }),
  // a circuit board with signals running along its traces
  theme('circuit', 'Circuit', 'dark', {
    premium: true,
    bg: '#090d0b',
    surface: '#121a15',
    surface2: '#1d2a22',
    text: '#e6f5ea',
    muted: '#88a393',
    accent: '#7dff5a',
    accentText: '#0a1a05',
    accent2: '#ffb547',
    cellEmpty: '#263f30',
  }),

  // a ringworld rising from a dark planet's horizon, under a holographic display
  theme('ringworld', 'Ringworld', 'dark', {
    premium: true,
    bg: '#050d16',
    surface: '#0c1a26',
    surface2: '#152838',
    text: '#e2f3ff',
    muted: '#86a1b5',
    accent: '#2fd6e0',
    accentText: '#021a1d',
    accent2: '#ff9a3c',
    cellEmpty: '#11222f',
  }),
  // cats in an alley on a rainy night, full of neon, in pixel art (js/backgrounds-alley.js)
  theme('alleycat', 'Alleycat', 'dark', {
    premium: true,
    bg: '#0b0b18',
    surface: '#17172a',
    surface2: '#272744',
    text: '#ebeafa',
    muted: '#9a98bd',
    accent: '#ff4f9a',
    accentText: '#1a0410',
    accent2: '#3fe0d0',
    cellEmpty: '#3a3566',
  }),
  // rain on a window at night, the city's lights blurred behind it
  theme('rainy-window', 'Rainy Window', 'dark', {
    premium: true,
    bg: '#0b111d',
    surface: '#141c2b',
    surface2: '#212b3f',
    text: '#e4eaf4',
    muted: '#8b97ad',
    accent: '#f0a44c',
    accentText: '#221303',
    accent2: '#72b8ea',
    cellEmpty: '#182133',
  }),
  // a headland at night: the lamp's beam sweeping, a moon on the water
  theme('lighthouse', 'Lighthouse', 'dark', {
    premium: true,
    bg: '#0a1424',
    surface: '#14243c',
    surface2: '#213655',
    text: '#eaf2fc',
    muted: '#8ea6c4',
    accent: '#f4c653',
    accentText: '#1c1503',
    accent2: '#ff7d66',
    cellEmpty: '#1c2f4b',
  }),
  // a wood at night lit by its mushrooms, spores drifting up
  theme('glowshrooms', 'Glowshrooms', 'dark', {
    premium: true,
    bg: '#120e26',
    surface: '#1c1738',
    surface2: '#2a2352',
    text: '#f0efff',
    muted: '#9f9bc9',
    accent: '#b9f15a',
    accentText: '#172006',
    accent2: '#63e0ff',
    cellEmpty: '#302a5e',
  }),
  // an old star chart: the figures drawn in star by star, a dial turning, a comet
  theme('constellations', 'Constellations', 'dark', {
    premium: true,
    bg: '#0a0e24',
    surface: '#141a3c',
    surface2: '#212a58',
    text: '#eef1ff',
    muted: '#949cc9',
    accent: '#cdd8ff',
    accentText: '#141a3a',
    accent2: '#ffcf7a',
    cellEmpty: '#1e2654',
  }),
  // a camp in the pines at night: the fire, a lit tent, mountains and stars
  theme('campfire', 'Campfire', 'dark', {
    premium: true,
    bg: '#0b1820',
    surface: '#15262f',
    surface2: '#213741',
    text: '#fbeedd',
    muted: '#9fb1b5',
    accent: '#ff9440',
    accentText: '#2a1200',
    accent2: '#7fd8c4',
    cellEmpty: '#29444f',
  }),
  // a display over a river at night: rockets bursting above the city, mirrored in the water
  theme('fireworks', 'Fireworks', 'dark', {
    premium: true,
    bg: '#0d0b1e',
    surface: '#191632',
    surface2: '#262248',
    text: '#f5f0ff',
    muted: '#a39dc4',
    accent: '#ff5d73',
    accentText: '#2a0510',
    accent2: '#ffd166',
    cellEmpty: '#2b2654',
  }),
  // a cavern of great crystals, glowing: a still pool, water dripping
  theme('crystal-cave', 'Crystal Cave', 'dark', {
    premium: true,
    bg: '#0d1226',
    surface: '#171d3a',
    surface2: '#232a52',
    text: '#eef3ff',
    muted: '#9aa5cc',
    accent: '#8fe4ff',
    accentText: '#06263a',
    accent2: '#c79bff',
    cellEmpty: '#2c3a78',
  }),
  // a great hall at twilight: stained glass, its colours on the floor, candles
  theme('temple', 'Temple', 'dark', {
    premium: true,
    bg: '#1a1735',
    surface: '#252046',
    surface2: '#332c5b',
    text: '#f1edff',
    muted: '#a9a2d1',
    accent: '#7fd8ff',
    accentText: '#06202c',
    accent2: '#ff9ee0',
    cellEmpty: '#2a2450',
  }),
  // a museum after closing: a T. rex's skeleton, portraits, a night guard and his flashlight
  theme('museum', 'Museum', 'dark', {
    premium: true,
    bg: '#1c0b0c',
    surface: '#2c1415',
    surface2: '#432121',
    text: '#fbeee2',
    muted: '#c4a496',
    accent: '#e9ba5e',
    accentText: '#2a1603',
    accent2: '#7fd0b5',
    cellEmpty: '#4c2627',
  }),
  // bright flowers and birds sewn on black cloth, and a needle adding stitches
  theme('embroidery', 'Embroidery', 'dark', {
    premium: true,
    bg: '#131011',
    surface: '#221c1d',
    surface2: '#362d2e',
    text: '#fbf3ea',
    muted: '#b8a8a1',
    accent: '#ff5a4d',
    accentText: '#2b0503',
    accent2: '#3fd0bf',
    cellEmpty: '#3a3031',
  }),
  // a painted tomb by torchlight: friezes that move, a jackal on its shrine, a golden coffin
  theme('pharaoh', 'Pharaoh', 'dark', {
    premium: true,
    bg: '#1b1109',
    surface: '#17393a',
    surface2: '#235250',
    text: '#fbf2dc',
    muted: '#c8bd9c',
    accent: '#ffc440',
    accentText: '#33210a',
    accent2: '#4fd6c4',
    cellEmpty: '#28605d',
    shadow: '12, 6, 1',
  }),
  theme('blanket-fort', 'Blanket Fort', 'dark', {
    premium: true,
    bg: '#240c19',
    surface: '#4a1b34',
    surface2: '#642a49',
    text: '#fff0e2',
    muted: '#d9b3b8',
    accent: '#ffdc9e',
    accentText: '#48182c',
    accent2: '#ff8fb0',
    cellEmpty: '#6a2d4d',
    shadow: '14, 3, 9',
  }),
  theme('haunted', 'Haunted', 'dark', {
    premium: true,
    bg: '#0f160f',
    surface: '#24301f',
    surface2: '#35452e',
    text: '#f1f8e9',
    muted: '#adbfa3',
    accent: '#a4f5b8',
    accentText: '#10291a',
    accent2: '#ff9f45',
    cellEmpty: '#3b4c35',
    shadow: '3, 7, 3',
  }),
  // a small bridge at night, and the road ahead bending off into the trees, in pixel art
  theme('night-walk', 'Night Walk', 'dark', {
    premium: true,
    bg: '#07111f',
    surface: '#0e1e31',
    surface2: '#1a3148',
    text: '#e4f3f6',
    muted: '#8caaba',
    accent: '#4ccfce',
    accentText: '#03191d',
    accent2: '#86b8ff',
    cellEmpty: '#21405c',
  }),
  // the same ship, below deck: a table with a map on it (js/backgrounds-ship.js)
  theme('chart-table', 'Chart Table', 'dark', {
    premium: true,
    bg: '#17110d',
    surface: '#2a1f17',
    surface2: '#3d2e22',
    text: '#f8ecd6',
    muted: '#bfa98a',
    accent: '#e9b45c',
    accentText: '#2a1804',
    accent2: '#7fc3d8',
    cellEmpty: '#453426',
    shadow: '6, 4, 2',
  }),
  // in a car at the drive-in, by night, across the road from the Diner (js/backgrounds-roadside.js)
  theme('drive-in', 'Drive-In', 'dark', {
    premium: true,
    bg: '#0f1530',
    surface: '#1b2447',
    surface2: '#2a3562',
    text: '#f3f6ff',
    muted: '#a9b6dc',
    accent: '#ff6f7d',
    accentText: '#38060f',
    accent2: '#ffd98a',
    cellEmpty: '#2c3869',
    shadow: '3, 5, 18',
  }),

  // ---------------- special ----------------
  // Maximum contrast: pure black and white with yellow, plus outlines on
  // everything (see [data-theme='contrast'] in css/style.css).
  theme('contrast', 'High contrast', 'special', {
    bg: '#000000',
    surface: '#000000',
    surface2: '#ffffff',
    text: '#ffffff',
    muted: '#ffffff',
    accent: '#ffe600',
    accentText: '#000000',
    accent2: '#ffe600',
    cellEmpty: '#000000',
    cellFilled: '#ffe600',
    cellText: '#000000',
    wheelBg: '#000000',
    scheme: 'dark',
  }),
  // Greys only.
  theme('mono', 'Monochrome', 'special', {
    bg: '#f0f0f0',
    surface: '#ffffff',
    surface2: '#d9d9d9',
    text: '#111111',
    muted: '#5e5e5e',
    accent: '#1a1a1a',
    accentText: '#ffffff',
    accent2: '#9a9a9a',
    cellEmpty: '#d4d4d4',
    shadow: '0, 0, 0',
    scheme: 'light',
  }),
  // For colour-blind players: blue and orange (told apart with every kind of
  // colour blindness), and found / hinted / empty squares that also differ by
  // pattern (css/themes-special.css). No background, to keep it clear.
  theme('color-safe', 'Color-safe', 'special', {
    bg: '#f7f7f2',
    surface: '#ffffff',
    surface2: '#d9dbe0',
    text: '#111418',
    muted: '#51586a',
    accent: '#0072b2',
    accentText: '#ffffff',
    accent2: '#e69f00',
    cellEmpty: '#ffffff',
    shadow: '17, 20, 24',
    scheme: 'light',
  }),
  // For playing in the dark: dim red on black, which is easy on eyes used to
  // the dark and doesn't light up the room. Its background (a camp under the
  // stars) keeps still, and its win is a dim one.
  theme('night-red', 'Night Red', 'special', {
    bg: '#000000',
    surface: '#120100',
    surface2: '#2c0603',
    text: '#e8443a',
    muted: '#c23b31',
    accent: '#d63a30',
    accentText: '#000000',
    accent2: '#ff5c33',
    cellEmpty: '#2b0603',
    // found squares: a dark fill with a bright letter (a bright fill would light up the room)
    cellFilled: '#5c110c',
    cellText: '#ff7a6b',
    wheelBg: '#0d0100',
    scheme: 'dark',
  }),
  // Castle and Treasure look like an old computer game: a 3D scene in big dots
  // (js/backgrounds-retro.js) behind squares, buttons and a wheel of cut stone
  // (css/themes-retro.css). Castle: a castle by day, in slate and banner red.
  theme('castle', 'Castle', 'special', {
    bg: '#2b3442',
    surface: '#434d5c',
    surface2: '#697484',
    text: '#f6f8ff',
    muted: '#cdd6e6',
    accent: '#ffc93c',
    accentText: '#1f1604',
    accent2: '#ffe23f',
    cellEmpty: '#323a47',
    cellFilled: '#697484',
    cellText: '#ffe23f',
    wheelBg: '#4b5563',
    wheelLetter: '#ffe23f',
    scheme: 'dark',
  }),
  // Treasure: a dragon asleep on its gold by night, in brown stone.
  theme('treasure', 'Treasure', 'special', {
    bg: '#2b241c',
    surface: '#4a3e2f',
    surface2: '#6b5b45',
    text: '#fff6d8',
    muted: '#dccda3',
    accent: '#ffb52e',
    accentText: '#241606',
    accent2: '#ffe23f',
    cellEmpty: '#3b3126',
    cellFilled: '#6b5b45',
    cellText: '#ffe23f',
    wheelBg: '#55483a',
    wheelLetter: '#ffe23f',
    scheme: 'dark',
  }),
  // The 1980s' idea of the future: deep purple, hot pink and electric cyan, with
  // glow (see [data-theme='neon'] in css/style.css). A sports car drives into a
  // striped sunset through a glowing grid (js/backgrounds-neon.js).
  theme('neon', 'Neon', 'special', {
    bg: '#14002e',
    surface: '#220a44',
    surface2: '#36135f',
    text: '#fdeaff',
    muted: '#bb9be0',
    accent: '#ff2bd6',
    accentText: '#1a0033',
    accent2: '#21e6ff',
    cellEmpty: '#2d0f55',
    wheelBg: '#1d0740',
    scheme: 'dark',
  }),
  // The other neons glow too (see [data-theme^='neon-'] in css/style.css).
  // A city by the water at night, mirrored in it (js/backgrounds-neon.js).
  theme('neon-blue', 'Neon Blue', 'special', {
    premium: true,
    bg: '#020a1c',
    surface: '#06173a',
    surface2: '#0c2654',
    text: '#e4f5ff',
    muted: '#7ea6cb',
    accent: '#1fb4ff',
    accentText: '#001526',
    accent2: '#00ffc8',
    cellEmpty: '#08204a',
    wheelBg: '#041431',
  }),
  // A concert: a robot at the decks, a great record and a wall of dancing lights
  // (js/backgrounds-neon.js).
  theme('neon-orange', 'Neon Orange', 'special', {
    premium: true,
    bg: '#170600',
    surface: '#2a0e02',
    surface2: '#3f1806',
    text: '#fff0e2',
    muted: '#cc9b79',
    accent: '#ff7a18',
    accentText: '#1f0800',
    accent2: '#ffd23f',
    cellEmpty: '#361404',
    wheelBg: '#200a01',
  }),
  // A neon pinball table, with a ball in play.
  theme('neon-yellow', 'Neon Yellow', 'special', {
    premium: true,
    bg: '#0e0d02',
    surface: '#1c1a06',
    surface2: '#2d2a0b',
    text: '#fffbe0',
    muted: '#bdb47a',
    accent: '#ffe81a',
    accentText: '#141200',
    accent2: '#4dfff3',
    cellEmpty: '#262409',
    wheelBg: '#161403',
  }),
  // The crossword in the daily paper: newsprint, black ink, a ruled grid with
  // black squares, serif letters and red pen for hints.
  theme('newspaper', 'Newspaper', 'special', {
    premium: true,
    bg: '#e9e5d9',
    surface: '#f4f1e7',
    surface2: '#d3cebf',
    text: '#1c1b19',
    muted: '#5f5b52',
    accent: '#1c1b19',
    accentText: '#f7f5ee',
    accent2: '#b3261e',
    cellEmpty: '#fbfaf5',
    cellFilled: '#fbfaf5',
    cellText: '#1c1b19',
    wheelBg: '#fbfaf5',
    shadow: '40, 36, 28',
    scheme: 'light',
  }),
  // A technical drawing: white lines on blueprint blue. Empty squares are
  // dashed outlines that turn solid when found.
  theme('blueprint', 'Blueprint', 'special', {
    premium: true,
    bg: '#173f8a',
    surface: '#1d4a9c',
    surface2: '#2b5cb3',
    text: '#eef5ff',
    muted: '#a9c3ea',
    accent: '#f4f8ff',
    accentText: '#173f8a',
    accent2: '#ffd84a',
    cellEmpty: '#1b4692',
    wheelBg: '#1a4490',
    shadow: '6, 20, 52',
    scheme: 'dark',
  }),
  // A white room with rainbows thrown across it by hanging crystals. Every
  // word found gets its own colour (css/themes-special.css).
  theme('prism', 'Prism', 'special', {
    premium: true,
    bg: '#f8f8fb',
    surface: '#ffffff',
    surface2: '#e4e6ef',
    text: '#1b1d2a',
    muted: '#666b82',
    accent: '#5a45d6',
    accentText: '#ffffff',
    accent2: '#ff9f1c',
    cellEmpty: '#dfe2ef',
    shadow: '40, 44, 80',
    scheme: 'light',
  }),
  // A snowy evening with strings of coloured lights. Snow settles on the
  // squares and the wheel has its own string of lights.
  theme('winter-lights', 'Winter Lights', 'special', {
    premium: true,
    bg: '#14233f',
    surface: '#1d3155',
    surface2: '#2b4570',
    text: '#f2f7ff',
    muted: '#a3b7d6',
    accent: '#8fd0ff',
    accentText: '#0c1a30',
    accent2: '#ffcf5a',
    cellEmpty: '#243a60',
    wheelBg: '#1a2c4e',
    scheme: 'dark',
  }),
  // A night parade in purple, green and gold: every word found takes one of the
  // three, and the wheel has a string of beads round it.
  theme('mardi-gras', 'Mardi Gras', 'special', {
    premium: true,
    bg: '#1c0c3a',
    surface: '#30175f',
    surface2: '#47267f',
    text: '#fcf6ff',
    muted: '#c6b0e8',
    accent: '#2fce7b',
    accentText: '#0a2417',
    accent2: '#ffc531',
    cellEmpty: '#43247f',
    wheelBg: '#291257',
    scheme: 'dark',
  }),
  // For St. Patrick's Day: a green coast after a shower, with a rainbow and animals that dance. Clover grows on
  // the squares, words turn to green, ivory and orange enamel in gold, and a gold braid
  // goes round the wheel.
  theme('emerald-jig', 'Emerald Jig', 'special', {
    premium: true,
    bg: '#0f3b2a',
    surface: '#17523a',
    surface2: '#226b4c',
    text: '#f7fff2',
    muted: '#acd6ba',
    accent: '#ffcf4a',
    accentText: '#1d3416',
    accent2: '#ff9d4a',
    cellEmpty: '#1f6145',
    wheelBg: '#12452f',
    scheme: 'dark',
  }),
  // A country evening: an opossum, a raccoon, a skunk and an armadillo play on an open-air
  // stage. Every word found is a patch of cloth, and the wheel is the head of a banjo.
  theme('bluegrass', 'Bluegrass', 'special', {
    premium: true,
    bg: '#0f2f39',
    surface: '#17434d',
    surface2: '#245c66',
    text: '#fff7e8',
    muted: '#aecfc9',
    accent: '#ffbf4d',
    accentText: '#2e1b07',
    accent2: '#ff8463',
    cellEmpty: '#56351f',
    wheelBg: '#f7e8c8',
    wheelLetter: '#40230f',
    scheme: 'dark',
  }),
  // A river at sundown on the fourteenth of February: the squares are paper cups that
  // words fill with chocolates, and the wheel lies on a lace doily.
  theme('valentine', 'Valentine', 'special', {
    premium: true,
    bg: '#47163f',
    surface: '#5e1f50',
    surface2: '#7d2f64',
    text: '#fff4f1',
    muted: '#f0b9c6',
    accent: '#ff7f9c',
    accentText: '#3d0b26',
    accent2: '#ffc978',
    cellEmpty: '#7a2f5c',
    cellFilled: '#8a4a2b',
    cellText: '#fff6ea',
    wheelBg: '#561a49',
    scheme: 'dark',
  }),
];

/**
 * The themes that Atmospheric Solitaire has no deck for yet, so there are no cards of them in gallery/cards/:
 * the Gallery and the menu's small card (js/menu-card.js) don't ask for those.
 */
export const WITHOUT_CARDS = [
  'codebreaker',
  'sky-whales',
  'bamboo',
  'tea-hills',
  'nautilus',
  'frosted-window',
  'sky-harbor',
  'after-hours',
  'silk-yard',
];

/**
 * Themes that aren't in the game: only the Gallery has them, under Extras
 * (gallery/gallery.js). So nobody can pick one, spend a token on it or get it from
 * Theme Shuffle. TOOLS.md ("The Gallery") says how to move a theme here.
 */
export const EXTRAS = [
  // a codebreaker's desk at night: a cipher machine, its wheels clicking round, dots and dashes on tape
  theme('codebreaker', 'Codebreaker', 'extra', {
    bg: '#13150c',
    surface: '#1f2315',
    surface2: '#303623',
    text: '#f4f3df',
    muted: '#abaf8f',
    accent: '#ffe07a',
    accentText: '#262002',
    accent2: '#ff8a5c',
    cellEmpty: '#363d27',
  }),
];

/** The themes unlocked with theme tokens (see js/unlocks.js). */
export const PREMIUM = THEMES.filter((t) => t.premium).map((t) => t.id);

// A code for each theme, sent with leaderboard scores and counted in Theme Stats
// (js/app.js). Two digits, and three from '100' on: the server takes nothing else
// (api/leaderboard.php). Fixed numbers: never reuse or change one.
const THEME_CODES = {
  daylight: '01',
  mint: '02',
  coral: '03',
  dusk: '04',
  sage: '05',
  clay: '06',
  lilac: '07',
  lagoon: '08',
  stone: '09',
  midnight: '10',
  graphite: '11',
  plum: '12',
  forest: '13',
  ember: '14',
  noir: '15',
  contrast: '16',
  mono: '17',
  neon: '18',
  blossom: '19',
  glacier: '20',
  sunflower: '21',
  aurora: '22',
  storm: '23',
  lantern: '24',
  cosmos: '25',
  'deep-sea': '26',
  circuit: '27',
  'neon-blue': '28',
  'neon-orange': '29',
  'neon-yellow': '30',
  ringworld: '31',
  temple: '32',
  plumage: '33',
  meadow: '34',
  swamp: '35',
  alleycat: '36',
  watercolor: '37',
  porcelain: '38',
  seaside: '39',
  notebook: '40',
  'rainy-window': '41',
  lavender: '42',
  'color-safe': '43',
  'night-red': '44',
  newspaper: '45',
  blueprint: '46',
  prism: '47',
  'winter-lights': '48',
  dunes: '49',
  autumn: '50',
  lighthouse: '51',
  citrus: '52',
  library: '53',
  glowshrooms: '54',
  origami: '55',
  canyon: '56',
  constellations: '57',
  greenhouse: '58',
  reef: '59',
  campfire: '60',
  fairground: '61',
  picnic: '62',
  clockwork: '63',
  volcano: '64',
  fireworks: '65',
  'crystal-cave': '66',
  castle: '67',
  treasure: '68',
  tavern: '69',
  theater: '70',
  'potion-shop': '71',
  burrow: '72',
  needlework: '73',
  shortwave: '74',
  airmail: '75',
  prehistoric: '76',
  sonata: '77',
  museum: '78',
  codebreaker: '79', // (one of EXTRAS now)
  embroidery: '80',
  pharaoh: '81',
  'blanket-fort': '82',
  haunted: '83',
  'lava-lamp': '84',
  'mardi-gras': '85',
  'night-walk': '86',
  starboard: '87',
  portbound: '88',
  'chart-table': '89',
  kayak: '90',
  'seaside-station': '91',
  'after-the-rain': '92',
  diner: '98',
  'drive-in': '94',
  balloons: '95',
  popup: '96',
  bakery: '97',
  bluegrass: '93',
  'emerald-jig': '99',
  valentine: '100',
  'sky-harbor': '104',
  'after-hours': '105',
  'silk-yard': '106',
  'sky-whales': '107',
  bamboo: '108',
  'tea-hills': '109',
  nautilus: '110',
  'frosted-window': '111',
};
/** The theme with this code (null if none has it). */
export function themeByCode(code) {
  const id = Object.keys(THEME_CODES).find((k) => THEME_CODES[k] === code);
  return id ? THEMES.find((t) => t.id === id) || null : null;
}
/** The theme's code ('00' if it has none). */
export function themeCode(id) {
  return THEME_CODES[getTheme(id).id] ?? '00';
}

/** A theme by id (an unknown one gives Midnight). */
export function getTheme(id) {
  // unknown id (e.g. a theme removed in an update): the default, Midnight
  return THEMES.find((t) => t.id === id) || THEMES.find((t) => t.id === 'midnight');
}

// ---------------- colours for text ----------------

/** How bright a colour ("#rrggbb") is to the eye, from 0 to 1. */
function brightness(hex) {
  const [r, g, b] = [1, 3, 5].map((at) => {
    // (each part of it as an amount of light: a screen's numbers aren't that)
    const part = parseInt(hex.slice(at, at + 2), 16) / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** The contrast between two colours, from 1 (the same) to 21 (black on white), as the web's guidelines (WCAG) work it out. */
function contrast(one, other) {
  const [dark, light] = [brightness(one), brightness(other)].sort((a, b) => a - b);
  return (light + 0.05) / (dark + 0.05);
}

/** A colour with some of another in it (`much`: 0 to 1). */
function blend(colour, other, much) {
  /** Its red, green or blue: the two digits from there on. */
  const part = (at) => {
    const [a, b] = [colour, other].map((hex) => parseInt(hex.slice(at, at + 2), 16));
    return Math.round(a + (b - a) * much)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${part(1)}${part(3)}${part(5)}`;
}

/**
 * A colour that small text can be read in on each of `behind`: the colour itself if it has the 4.5 to 1
 * that the guidelines ask for, or else with as little of the text colour in it as that takes.
 */
function toRead(colour, text, ...behind) {
  for (let much = 0; much < 1; much += 0.04) {
    const ink = blend(colour, text, much);
    if (behind.every((back) => contrast(ink, back) >= 4.5)) return ink;
  }
  return text;
}

/**
 * A colour for words that are switched off: the quiet one, faded toward a card's by a quarter of its
 * contrast, but not so far that it can't be read. (In High contrast by more, or it would look the same.)
 */
function toFade({ muted, surface }) {
  const least = Math.min(9, Math.max(3.6, contrast(muted, surface) * 0.75));
  let faint = muted;
  for (let much = 0; much < 1; much += 0.04) {
    const ink = blend(muted, surface, much);
    if (contrast(ink, surface) < least) break;
    faint = ink;
  }
  return faint;
}

/**
 * A colour deep enough for small light words on it: the colour itself if they have their 4.5 to 1 there, or
 * else with a little less light in it. (As much is taken from its red as from its green and blue, which
 * keeps it lively. Mixing in black makes an orange brown.)
 */
function deepen(colour, words) {
  for (let less = 0; less < 256; less += 2) {
    const parts = [1, 3, 5].map((at) => Math.max(0, parseInt(colour.slice(at, at + 2), 16) - less));
    const deep = `#${parts.map((part) => part.toString(16).padStart(2, '0')).join('')}`;
    if (contrast(deep, words) >= 4.5) return deep;
  }
  return '#000000';
}

/** What to write in on this colour: nearly black or white, whichever can be read best, and all black where neither is enough. */
function onFill(colour) {
  if (contrast(colour, '#1c1c1c') < contrast(colour, '#ffffff')) return '#ffffff';
  return contrast(colour, '#1c1c1c') >= 4.5 ? '#1c1c1c' : '#000000';
}

/**
 * The colours a theme's words are written in, where its own would be too faint. (Its own are chosen for
 * their looks: a yellow accent makes a fine button, but not a word on white.)
 *   muted        quiet text on a card or the page     muted-2      the same on surface-2
 *   muted-3      the same on cell-empty (a finished level's tile)
 *   accent-ink   a word in the accent on a card       accent-2-ink  one in the second accent
 *   accent-2-text  text drawn on accent-2             off          words that are switched off
 *   accent-deep  the accent behind small words in accent-text (a button, a badge), deep enough for them
 */
function textColours(vars) {
  const { bg, surface, text, muted, accent } = vars;
  const second = vars['accent-2'];
  return {
    muted: toRead(muted, text, bg, surface),
    'muted-2': toRead(muted, text, vars['surface-2']),
    'muted-3': toRead(muted, text, vars['cell-empty']),
    'accent-ink': toRead(accent, text, bg, surface),
    'accent-2-ink': toRead(second, text, surface),
    'accent-2-text': onFill(second),
    'accent-deep': deepen(accent, vars['accent-text']),
    off: toFade(vars),
  };
}

/**
 * Show a theme, given its id (an unknown one: Midnight) or, for one of EXTRAS, the theme itself: its
 * colours become CSS variables on <html> (--bg, --accent...), which the whole stylesheet uses. The
 * browser's own controls and, in the apps, the phone's bars are told as well. Returns the theme.
 */
export function applyTheme(which) {
  const theme = which?.vars ? which : getTheme(which);
  const root = document.documentElement;
  const colours = { ...theme.vars, ...textColours(theme.vars) };
  for (const [k, v] of Object.entries(colours)) root.style.setProperty('--' + k, v);
  root.style.colorScheme = theme.scheme; // browser widgets (scrollbars, inputs) match
  root.dataset.theme = theme.id; // lets CSS add extras for some themes (outlines, glow)
  root.toggleAttribute('data-premium', theme.premium); // the token themes: a lighter veil
  root.dataset.scheme = theme.scheme; // light or dark (a glow needs to be stronger on light)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.vars.bg);
  Native.setBarStyle(theme.scheme, theme.vars.bg); // Android app: status-bar icons, and the strips behind the bars
  return theme;
}
