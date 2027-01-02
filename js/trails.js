// Swipe Trails (a perk): little pieces a swipe leaves on the wheel, one look
// for each family of themes. Bubbles rise on the sea themes, embers on the
// fire ones, stars on the night skies, leaves, snow, confetti...
//
// The wheel (js/wheel.js) keeps a layer for them between its line and its
// letters, and js/game.js tells this file what the swipe does:
//   Trails.pick(layer, spot, radius)   a letter was picked (swiped over, or typed)
//   Trails.move(layer, spot)           the finger moved
// A spot is { x, y } in the wheel's own measure, 0-100 across and down (1 is
// 1% of the wheel); a picked letter's radius is in the same measure, and so
// are a piece's size and how far it travels ("em" below).
//
// A picked letter is a filled circle, drawn over the layer. So a pick's
// pieces start at the circle's edge, on the side they're heading for, and a
// ring that spreads from a letter starts as big as the circle: nothing is
// thrown out only to stay hidden behind the letter.
//
// The layer is a canvas, and the pieces are drawn on it frame by frame while
// any are flying (see "the pieces in flight" below). Each has a shape
// (SHAPES), a size, a colour, and a journey of its own worked out as it's
// made (spawn): where it flies to, how it turns, how long it lasts.
// (They were small page elements at first, each animated by the browser. A
// letter pick makes six or eight at once, and setting each one up cost the
// page several times more work than drawing them all does.)
//
// Adding a look: a new entry in FAMILIES (what a pick throws out, what a
// swipe leaves behind) and the themes that use it in THEMES. A new theme
// needs only a line in THEMES; without one it gets 'sparkles'.
//
// Off with Reduce motion, and unless Trails.on (js/app.js applyPerks).

// Colours a family can name instead of a fixed one: the theme's own.
const ACCENT = 'var(--accent)';
const ACCENT2 = 'var(--accent-2)';
const TEXT = 'var(--text)';
const PALE = 'color-mix(in srgb, var(--accent) 55%, #fff)'; // the theme's colour, paler
const DEEP = 'color-mix(in srgb, var(--accent) 70%, #000)'; // ...and deeper

// How long a piece lasts: its family's number of ms times this. A piece left
// along the swipe starts out under the finger, so it has to still be there
// when the finger has moved on or lifted: twice its family's number. A
// letter's burst flies out from under the finger, and needs less.
// (On a phone that's struggling, lingering is cut back along with the number
// of pieces: see lasting(), under "keeping up".)
const LINGER = { pick: 1.4, move: 2 };
// The most pieces on the wheel at once: a swipe that would make more just
// leaves fewer (a pick's pieces still come, up to a second limit). Enough for
// a long word's whole trail to be there at once, now that pieces linger.
const MAX_PIECES = 44;
const MAX_WITH_PICKS = 64;
// What lies along the line (stitches, dashes) is counted by itself, or the bursts
// would use up its share and leave the end of a long word's line bare. When
// there are this many, the oldest goes.
const MAX_ALONG = 64;
// Every piece's size is its family's number times this (one place to make
// them all bolder or finer).
const SCALE = 1.3;

/**
 * One kind of piece: piece(shape, how, n, size, life, reach, more).
 *   shape   one of SHAPES, below
 *   how     the way it moves:
 *             burst   out in any direction      rise / fall   up / down, quick
 *             up / down   floating up / down, swaying (bubbles, leaves)
 *             wind    blown to the right        twinkle / spread   on its spot
 *   n       how many a letter pick throws out (a swipe leaves one at a time)
 * then numbers, each a range [from, to] a piece takes a random value from:
 *   size    em across       life    ms it lasts       reach   em it travels
 *   (a piece's life on the wheel is this number times LINGER, above)
 * and in `more`, where a piece needs them:
 *   spread  em it may wander sideways    sway   em it swings out halfway
 *   spin    degrees it turns, either way
 *   s       its size at the start and at the end, as a share of `size`
 *   o       how solid it is              face   true: it points the way it flies
 *   turn    degrees it's turned from the start (a flame's point up)
 *   along   true: it lies along the line, the way the finger went, in the space
 *           it has just crossed (a stitch, a dash)
 *   ring    true: a pick's pieces fly out evenly all round, like a firework
 *   wide    for a piece that spreads round a picked letter: how big it ends,
 *           as a share of the letter's circle (in place of `size`)
 *   jumpy   true: it moves in jumps, like old game graphics
 */
const piece = (shape, how, n, size, life, reach = 0, more = {}) => ({
  shape,
  how,
  n,
  size,
  life,
  reach,
  ...more,
});

// ---------- the looks ----------
// colours: one list, or { dark, light } where a look needs different ones on
// a light wheel. pick: thrown out where a letter is picked. move: left behind
// along a swipe, one (picked at random) every `step` em of the way.
// oneColour: a pick's pieces are all the same colour. thread: and so is what
// the swipe leaves behind, until the next letter. overLine: other colours for
// what a swipe leaves behind, where that lies right on the wheel's line. The
// line's own (ACCENT) isn't one: with Neon Everywhere the line is nearly solid,
// and nothing in its colour shows on it. strung: what the swipe leaves is evenly
// spaced however fast the finger goes, and takes the colours by turns.
const FAMILIES = {
  // glints in the theme's own colours: the look for any theme without another
  sparkles: {
    colours: [ACCENT, ACCENT2, PALE],
    pick: [piece('spark', 'burst', 5, [3, 5.6], [460, 760], [7, 13], { spin: [60, 170] })],
    move: [piece('spark', 'twinkle', 1, [2.2, 4], [400, 650], 0, { spin: [45, 130] })],
  },
  // night skies: stars and stardust
  stars: {
    colours: { dark: ['#ffffff', '#ffe9a8', ACCENT2], light: [ACCENT, ACCENT2, DEEP] },
    pick: [
      piece('star', 'burst', 3, [3, 5], [520, 820], [6, 11], { spin: [40, 150] }),
      piece('dot', 'burst', 3, [0.9, 1.6], [450, 750], [8, 15], { s: [1, 0.4] }),
    ],
    move: [
      piece('spark', 'twinkle', 1, [2.2, 3.8], [450, 720], 0, { spin: [45, 120] }),
      piece('dot', 'fall', 1, [0.8, 1.4], [500, 800], [4, 8], { spread: 2, s: [1, 0.5] }),
    ],
  },
  // the sea, the reef, the swamp: bubbles going up
  bubbles: {
    colours: { dark: ['#e6fbff', '#a9ecff', ACCENT2], light: [ACCENT, DEEP, ACCENT2] },
    pick: [
      piece('ring', 'up', 5, [2.2, 5], [800, 1300], [10, 20], {
        spread: 5,
        sway: [1.5, 3.5],
        s: [0.5, 1.1],
        o: 0.9,
      }),
    ],
    move: [piece('ring', 'up', 1, [1.4, 3], [650, 1000], [7, 13], { spread: 2, sway: [1, 2.5], o: 0.85 })],
    step: 6,
  },
  // rain and still water: rings spreading, drops jumping
  ripples: {
    colours: { dark: ['#e3f1ff', '#a9cff2', ACCENT2], light: [ACCENT, DEEP] },
    pick: [
      piece('ripple', 'spread', 2, [9, 14], [600, 950], 0, { wide: [1.25, 1.75], s: [0.6, 1], o: 0.85 }),
      piece('drop', 'burst', 3, [1.3, 2.2], [380, 600], [5, 9], { face: true, s: [1, 0.6] }),
    ],
    move: [piece('ripple', 'spread', 1, [4, 7], [450, 700], 0, { s: [0.2, 1], o: 0.6 })],
    step: 8,
  },
  // fire: embers going up, and a flame at each letter
  embers: {
    colours: ['#ffe08a', '#ffb347', '#ff7a3d', '#ff5630'],
    pick: [
      piece('orb', 'rise', 6, [2.4, 4.2], [550, 950], [9, 18], { spread: 6, s: [1, 0.3] }),
      piece('flame', 'rise', 1, [4.2, 6], [420, 620], [4, 7], { spread: 1, turn: 45, s: [0.5, 1.1] }),
    ],
    move: [piece('orb', 'rise', 1, [1.8, 3.2], [450, 800], [6, 12], { spread: 3, s: [1, 0.2] })],
  },
  // soft lights drifting up: fireflies, lanterns, spores, dust in a sunbeam
  glow: {
    colours: [ACCENT, ACCENT2, PALE],
    pick: [
      piece('orb', 'up', 4, [3, 6], [900, 1500], [6, 12], { spread: 6, sway: [2, 4], s: [0.4, 1.1], o: 0.9 }),
    ],
    move: [piece('orb', 'up', 1, [2.2, 4], [800, 1200], [4, 8], { spread: 2, sway: [1, 3], o: 0.8 })],
    step: 7,
  },
  // leaves (and feathers) fluttering down
  leaves: {
    colours: { dark: ['#8fe36b', '#58c45c', '#c3ec7a'], light: ['#4c9f3f', '#2f8a4b', '#7fb83a'] },
    pick: [
      piece('leaf', 'down', 4, [3.2, 5], [900, 1400], [9, 17], {
        spread: 8,
        sway: [2, 5],
        spin: [120, 320],
        s: [0.6, 1],
      }),
    ],
    move: [
      piece('leaf', 'down', 1, [2.4, 3.6], [750, 1100], [6, 11], {
        spread: 3,
        sway: [1.5, 4],
        spin: [90, 260],
      }),
    ],
    step: 7,
  },
  // petals, in the theme's own colours (pink blossom, purple lavender, blue porcelain)
  petals: {
    colours: [ACCENT, ACCENT2, PALE],
    pick: [
      piece('petal', 'down', 5, [2.6, 4.2], [900, 1400], [8, 15], {
        spread: 9,
        sway: [2, 5],
        spin: [100, 280],
        s: [0.6, 1],
      }),
    ],
    move: [
      piece('petal', 'down', 1, [2, 3.2], [750, 1100], [6, 10], {
        spread: 3,
        sway: [1.5, 4],
        spin: [90, 240],
      }),
    ],
    step: 7,
  },
  // snow
  snow: {
    colours: { dark: ['#ffffff', '#dff1ff'], light: ['#5fa8e0', '#8cc3ee', ACCENT] },
    pick: [
      piece('flake', 'down', 3, [3, 4.8], [1000, 1500], [7, 13], {
        spread: 7,
        sway: [2, 4],
        spin: [40, 120],
      }),
      piece('dot', 'down', 3, [1, 1.9], [900, 1400], [8, 14], { spread: 8, sway: [1.5, 3.5] }),
    ],
    move: [
      piece('dot', 'down', 1, [0.9, 1.7], [800, 1200], [5, 9], { spread: 2, sway: [1, 3] }),
      piece('flake', 'down', 1, [2.2, 3.2], [900, 1300], [5, 9], { spread: 2, sway: [1, 3], spin: [30, 90] }),
    ],
    step: 6,
  },
  // crystals and coloured glass: shards and glints
  crystals: {
    colours: { dark: [ACCENT, ACCENT2, '#ffffff'], light: [ACCENT, ACCENT2, DEEP] },
    pick: [
      piece('shard', 'burst', 4, [3, 5.6], [520, 820], [6, 11], { spin: [20, 90], s: [0.3, 1] }),
      piece('spark', 'twinkle', 1, [5, 7.5], [450, 650], 0, { spin: [45, 90] }),
    ],
    move: [
      piece('shard', 'twinkle', 1, [2.6, 4.2], [450, 700], 0, { spin: [20, 70] }),
      piece('spark', 'twinkle', 1, [2, 3.4], [400, 600], 0, { spin: [45, 120] }),
    ],
  },
  // sand and dust on the wind
  sand: {
    colours: { dark: ['#f3cf95', '#e3aa66', ACCENT2], light: ['#c98f3f', '#b3772c', '#dba85c'] },
    pick: [piece('dot', 'wind', 9, [1.1, 2.3], [520, 920], [8, 18], { spread: 6, s: [1, 0.6] })],
    move: [piece('dot', 'wind', 1, [0.9, 1.9], [450, 800], [6, 12], { spread: 3, s: [1, 0.6] })],
    step: 3.5,
  },
  // a fair, a picnic: confetti
  confetti: {
    colours: ['#ff5d73', '#ffc93c', '#3ec1d3', '#7bd389', '#b28dff'],
    pick: [
      piece('strip', 'burst', 6, [2, 3.4], [650, 1000], [8, 16], { spin: [180, 540], s: [1, 1] }),
      piece('dot', 'burst', 2, [1.1, 1.8], [550, 850], [7, 13], { s: [1, 0.7] }),
    ],
    move: [
      piece('strip', 'fall', 1, [1.6, 2.6], [600, 900], [5, 10], { spread: 4, spin: [120, 360], s: [1, 1] }),
    ],
    step: 6,
  },
  // each letter sets off a firework, all one colour
  fireworks: {
    colours: ['#ff5d73', '#ffd166', '#5ee6ff', '#8dff9a', '#c9a3ff'],
    pick: [
      piece('dot', 'burst', 10, [1.8, 3], [600, 950], [10, 18], { ring: true, s: [1, 0.35] }),
      piece('spark', 'twinkle', 1, [5, 7], [300, 450], 0, { spin: [45, 90] }),
    ],
    move: [piece('spark', 'twinkle', 1, [1.8, 3.2], [450, 680], 0, { spin: [45, 120] })],
    oneColour: true,
  },
  // the neon themes: a pulse at each letter, and streaks of light
  neon: {
    colours: [ACCENT, ACCENT2, '#ffffff'],
    pick: [
      piece('ripple', 'spread', 1, [10, 14], [450, 680], 0, { wide: [1.35, 1.7], s: [0.6, 1], o: 0.9 }),
      piece('dash', 'burst', 5, [4.5, 7.5], [340, 600], [8, 15], { face: true, s: [1, 0.5] }),
    ],
    move: [piece('dash', 'burst', 1, [3, 5], [440, 650], [4, 8], { face: true, s: [1, 0.4] })],
  },
  // pixel art: square bits, moving in jumps
  pixels: {
    colours: [ACCENT, ACCENT2, TEXT],
    pick: [piece('square', 'burst', 6, [1.6, 2.7], [450, 720], [7, 13], { s: [1, 1], jumpy: true })],
    move: [piece('square', 'fall', 1, [1.3, 2.1], [420, 650], [4, 8], { spread: 2, s: [1, 1], jumpy: true })],
  },
  // blocks tumbling (Stone)
  blocks: {
    colours: [ACCENT, ACCENT2, PALE],
    pick: [piece('square', 'burst', 5, [2, 3.6], [520, 820], [7, 13], { spin: [90, 270], s: [0.5, 1] })],
    move: [piece('square', 'twinkle', 1, [1.8, 3], [420, 660], 0, { spin: [45, 135] })],
  },
  // paper: folded corners and scraps
  paper: {
    colours: [ACCENT, ACCENT2, DEEP],
    pick: [
      piece('tri', 'burst', 4, [2.6, 4.4], [560, 860], [7, 13], { spin: [120, 360], s: [0.6, 1] }),
      piece('square', 'burst', 2, [1.5, 2.4], [500, 780], [6, 11], { spin: [90, 270] }),
    ],
    move: [
      piece('tri', 'down', 1, [2, 3.2], [650, 950], [5, 10], { spread: 3, sway: [1, 3], spin: [90, 270] }),
    ],
    step: 7,
  },
  // the post: little envelopes flying off, and scraps of their striped edges
  post: {
    colours: [ACCENT, ACCENT2, '#b98a52'],
    pick: [
      piece('envelope', 'burst', 3, [4.2, 6.2], [700, 1000], [8, 14], { spin: [20, 80], s: [0.5, 1] }),
      piece('strip', 'burst', 3, [1.8, 2.8], [520, 820], [7, 13], { spin: [120, 360], s: [1, 1] }),
    ],
    move: [
      piece('envelope', 'down', 1, [3, 4.2], [750, 1100], [5, 10], {
        spread: 3,
        sway: [1, 3],
        spin: [20, 90],
      }),
    ],
    step: 8,
  },
  // music: notes floating up
  notes: {
    colours: [ACCENT, ACCENT2, DEEP],
    pick: [
      piece('note', 'up', 4, [4.6, 6.8], [850, 1300], [9, 18], {
        spread: 7,
        sway: [1.5, 3.5],
        spin: [8, 30],
      }),
    ],
    move: [
      piece('note', 'up', 1, [3.4, 4.8], [700, 1050], [6, 11], {
        spread: 2.5,
        sway: [1, 2.5],
        spin: [6, 24],
      }),
    ],
    step: 8,
  },
  // hieroglyphs: signs floating up, and grains of gold
  glyphs: {
    colours: [ACCENT, ACCENT2, TEXT],
    overLine: [ACCENT2, TEXT],
    pick: [
      piece('ankh', 'up', 2, [5.4, 7], [900, 1300], [8, 15], { spread: 8, sway: [1, 2.4], spin: [4, 16] }),
      piece('wedjat', 'up', 2, [6, 7.6], [900, 1300], [8, 15], { spread: 8, sway: [1, 2.4], spin: [4, 14] }),
      piece('dot', 'burst', 6, [0.8, 1.7], [440, 760], [7, 14], { s: [1, 0.3] }),
    ],
    move: [
      piece('ankh', 'up', 1, [4, 5.2], [760, 1080], [3, 7], { spread: 2, spin: [4, 14] }),
      piece('wedjat', 'up', 1, [4.6, 5.8], [760, 1080], [3, 7], { spread: 2, spin: [4, 12] }),
      piece('reed', 'up', 1, [4, 5.2], [760, 1080], [3, 7], { spread: 2, spin: [4, 14] }),
    ],
    step: 7.6,
  },
  // the blanket fort: popcorn, and patches of cloth
  patches: {
    colours: [ACCENT2, '#c9476f', '#e3a548', '#5f9a9a'],
    pick: [piece('popcorn', 'burst', 5, [4.2, 6], [600, 950], [8, 16], { spin: [60, 260], s: [0.6, 1] })],
    move: [piece('patch', 'twinkle', 1, [3.8, 5.2], [650, 980], 0, { spin: [6, 28] })],
    step: 6.6,
  },
  // the haunted house: little ghosts floating up, and bats
  spooks: {
    colours: [ACCENT2, '#ffc588', ACCENT2],
    pick: [
      piece('spook', 'up', 2, [5.4, 7], [900, 1300], [8, 15], { spread: 8, sway: [1, 2.8], spin: [4, 16] }),
      piece('bat', 'burst', 3, [4.6, 6.2], [560, 900], [9, 17], { spin: [4, 24], s: [0.5, 1] }),
    ],
    move: [
      piece('spook', 'up', 1, [4, 5.4], [760, 1100], [4, 8], { spread: 2, sway: [0.6, 1.8], spin: [4, 14] }),
      piece('spook', 'up', 1, [4, 5.4], [760, 1100], [4, 8], { spread: 2, sway: [0.6, 1.8], spin: [4, 14] }),
      piece('bat', 'up', 1, [3.8, 5], [640, 940], [4, 9], { spread: 3, spin: [4, 20] }),
    ],
    step: 7.6,
  },
  // the lava lamp: drops of warm wax, rising
  wax: {
    colours: ['#ff2f78', '#ff4a5e', '#f0257f'],
    pick: [piece('wax', 'up', 6, [2.4, 5.4], [900, 1400], [7, 17], { spread: 8, sway: [1, 3], s: [1, 0.7] })],
    move: [
      piece('wax', 'up', 1, [2.2, 4.4], [800, 1200], [4, 9], { spread: 2, sway: [0.8, 2.2], s: [1, 0.7] }),
    ],
    step: 5.6,
  },
  // the kayak: minnows that dart off, and swim along behind the finger
  minnows: {
    colours: ['#cfe6f7', '#8fd3ea', ACCENT2],
    pick: [
      piece('minnow', 'burst', 5, [4.4, 6.4], [620, 980], [9, 17], { face: true, s: [0.7, 1] }),
      piece('ripple', 'spread', 1, [9, 13], [560, 860], 0, { wide: [1.25, 1.6], s: [0.6, 1], o: 0.7 }),
    ],
    move: [piece('minnow', 'twinkle', 1, [4, 5.6], [620, 900], 0, { along: true, s: [0.8, 1] })],
    step: 7.4,
  },
  // the drive-in: popcorn that pops out of each letter, and falls
  popcorn: {
    colours: ['#fff6dc', '#ffe9b0', '#fffaf0'],
    pick: [piece('popcorn', 'burst', 6, [3.6, 5.6], [560, 900], [7, 15], { spin: [90, 300], s: [0.5, 1] })],
    move: [
      piece('popcorn', 'down', 1, [2.8, 4.2], [700, 1050], [6, 11], {
        spread: 2.5,
        sway: [1, 2.5],
        spin: [90, 260],
      }),
    ],
    step: 6.4,
  },
  // the sky harbor: little airships that set off from each letter, and a row of their lamps
  airships: {
    colours: ['#ffc46b', '#b9b2ff', '#ff9a7a'],
    overLine: ['#ffe6a6', '#ffc46b'],
    pick: [
      piece('airship', 'wind', 3, [6, 8.6], [1050, 1550], [10, 19], { spread: 11, s: [0.5, 1] }),
      piece('square', 'twinkle', 3, [1, 1.7], [420, 760], 0, { spread: 9 }),
    ],
    move: [
      piece('lamp', 'twinkle', 1, [3, 3.8], [700, 1000], 0, {}),
      piece('lamp', 'twinkle', 1, [3.8, 4.6], [800, 1100], 0, {}),
    ],
    step: 6.4,
    strung: true,
  },
  // the hotel pool: a row of ducklings behind the finger, and a splash at each letter
  ducklings: {
    colours: ['#e2fffa', '#86f0e2', '#ffd0b4'],
    overLine: ['#ffd74a'],
    pick: [
      piece('ripple', 'spread', 2, [9, 14], [600, 950], 0, { wide: [1.25, 1.75], s: [0.6, 1], o: 0.85 }),
      piece('drop', 'burst', 5, [1.5, 2.6], [400, 680], [5, 11], { face: true, s: [1, 0.6] }),
    ],
    move: [piece('duckling', 'down', 1, [6, 6], [1000, 1000], 0, { along: true, s: [1, 1] })],
    step: 8.2,
    strung: true,
  },
  // the silk yard: puffs of bright powder
  powder: {
    colours: ['#ff4fa6', '#ffb52e', '#b45cff', '#ff7d4a'],
    pick: [
      piece('powder', 'spread', 2, [9, 13.5], [700, 1050], 0, { spread: 6, s: [0.35, 1] }),
      piece('dot', 'burst', 3, [1, 2], [450, 820], [7, 15], { s: [1, 0.5] }),
    ],
    move: [piece('powder', 'spread', 1, [6.5, 9], [600, 800], 0, { s: [0.45, 1] })],
    step: 6.2,
    strung: true,
  },
  // the bakery: sprinkles in all colours
  sprinkles: {
    colours: ['#d13a6c', '#f0a92e', '#4fa878', '#7f8fdc', '#f58ca8', '#a97fd6'],
    pick: [piece('sprinkle', 'burst', 9, [2.6, 3.8], [520, 860], [6, 15], { spin: [60, 300], s: [0.7, 1] })],
    move: [
      piece('sprinkle', 'down', 1, [2.4, 3.4], [700, 1000], [5, 10], {
        spread: 3,
        sway: [0.6, 1.8],
        spin: [60, 240],
      }),
    ],
    step: 4.4,
  },
  // high up: little clouds
  puffs: {
    colours: ['#b692ea', '#cfb3f4', '#f5ae8c', '#a47fe0'],
    pick: [
      piece('puff', 'up', 4, [5, 7.6], [800, 1200], [6, 12], { spread: 7, sway: [0.8, 2], s: [0.5, 1.1] }),
      piece('dot', 'burst', 3, [0.9, 1.6], [480, 760], [8, 14], { s: [1, 0.4] }),
    ],
    move: [
      piece('puff', 'up', 1, [3.4, 5.2], [750, 1100], [3, 7], {
        spread: 2,
        sway: [0.6, 1.6],
        s: [0.6, 1.15],
      }),
    ],
    step: 7,
  },
  // little balloons that rise, with their baskets
  balloons: {
    colours: ['#e8594c', '#f0a92e', '#2f93b5', '#7d6bc9', '#35a07f', '#ea6f92'],
    pick: [
      piece('balloon', 'up', 4, [5, 7.6], [1000, 1500], [9, 18], { spread: 8, sway: [1, 2.5], s: [0.5, 1] }),
    ],
    move: [
      piece('balloon', 'up', 1, [3.8, 5.6], [950, 1350], [6, 12], { spread: 2, sway: [0.8, 2], s: [0.6, 1] }),
    ],
    step: 8,
  },
  // the jig: shamrocks that flutter down, and glints of gold
  shamrocks: {
    colours: ['#5fdc7c', '#35b85a', '#8df0a0'],
    pick: [
      piece('shamrock', 'burst', 4, [4.6, 6.8], [700, 1050], [8, 14], { spin: [60, 260], s: [0.4, 1] }),
      piece('spark', 'twinkle', 1, [5, 7], [450, 650], 0, { spin: [45, 90] }),
    ],
    move: [
      piece('shamrock', 'down', 1, [3.6, 5.2], [800, 1150], [6, 11], {
        spread: 3,
        sway: [1.5, 4],
        spin: [60, 200],
        s: [0.7, 1],
      }),
    ],
    step: 7,
  },
  // clockwork: little cogs
  gears: {
    colours: ['#e8be68', '#c99245', '#f4d894', ACCENT2],
    pick: [
      piece('cog', 'burst', 3, [4, 6.6], [700, 1000], [6, 11], { spin: [180, 420], s: [0.5, 1] }),
      piece('spark', 'burst', 2, [2, 3.2], [420, 650], [7, 12], { spin: [60, 160] }),
    ],
    move: [
      piece('cog', 'down', 1, [2.8, 4.2], [700, 1000], [5, 9], {
        spread: 2,
        sway: [1, 2.5],
        spin: [120, 300],
      }),
    ],
    step: 8,
  },
  // a technical drawing: compass circles and plus marks
  drafting: {
    colours: [ACCENT, ACCENT2, TEXT],
    pick: [
      piece('ripple', 'spread', 1, [9, 12], [520, 760], 0, { wide: [1.3, 1.6], s: [0.62, 1], o: 0.75 }),
      piece('cross', 'burst', 4, [2.2, 3.6], [480, 740], [7, 12], { spin: [0, 90], s: [0.6, 1] }),
    ],
    move: [piece('cross', 'twinkle', 1, [2, 3.2], [420, 640], 0, { spin: [45, 90] })],
    step: 7,
  },
  // printer's ink: spatters
  ink: {
    colours: [TEXT, TEXT, ACCENT2],
    pick: [piece('dot', 'burst', 7, [0.9, 2.5], [450, 720], [5, 12], { s: [1, 1], o: 0.85 })],
    move: [piece('dot', 'spread', 1, [1.2, 2.7], [400, 650], 0, { s: [0.4, 1], o: 0.7 })],
    step: 5,
  },
  // watercolour: blots that spread
  paint: {
    colours: [ACCENT, ACCENT2, '#e884a8', '#6fbfdc', '#f0c04a'],
    pick: [piece('blot', 'spread', 3, [7, 12], [800, 1200], 0, { s: [0.25, 1], o: 0.95, spread: 3 })],
    move: [piece('blot', 'spread', 1, [4.5, 7.5], [650, 950], 0, { s: [0.3, 1], o: 0.85 })],
    step: 6.5,
  },
  // digging: crumbs of earth flying out
  crumbs: {
    colours: ['#d9ab64', '#a87b3d', '#7d5a28', ACCENT],
    pick: [piece('dot', 'burst', 9, [1, 2.8], [480, 820], [5, 13], { s: [1, 0.7] })],
    move: [piece('dot', 'fall', 1, [1.2, 2.8], [520, 820], [4, 9], { spread: 3.5, s: [1, 0.7] })],
    step: 3.2,
  },
  // sewing: a running stitch along the swipe, and a flower of stitches round each letter
  stitches: {
    colours: [ACCENT, ACCENT2, PALE],
    pick: [
      piece('stitch', 'burst', 9, [3.4, 3.4], [620, 780], [3.4, 3.4], { ring: true, face: true, s: [1, 1] }),
    ],
    move: [piece('stitch', 'down', 1, [4.4, 4.4], [850, 850], 0, { along: true, s: [1, 1] })],
    step: 7,
    oneColour: true,
    thread: true,
  },
  // Mardi Gras: the swipe threads beads on the line, and each letter throws coins and paper
  beads: {
    colours: ['#a55cff', '#2bbd6c', '#ffc531'],
    pick: [
      piece('coin', 'burst', 2, [3.6, 5], [700, 1000], [8, 14], { spin: [20, 90], s: [0.6, 1] }),
      piece('bead', 'burst', 2, [2, 2.8], [600, 900], [8, 15], { spin: [0, 0], s: [1, 0.8] }),
      piece('strip', 'burst', 4, [1.7, 2.7], [600, 950], [7, 15], { spin: [180, 540], s: [1, 1] }),
    ],
    move: [piece('bead', 'down', 1, [3.5, 3.5], [900, 900], 0, { along: true, s: [1, 1] })],
    step: 4.9,
    strung: true,
  },
  // Valentine: hearts float up off the swipe, and rose petals come down from each letter
  hearts: {
    colours: ['#ff5c80', '#ffb3c4', '#fff1e6', '#ffc978'],
    pick: [
      piece('heart', 'up', 4, [2.6, 4.4], [800, 1200], [8, 15], {
        spread: 9,
        sway: [1, 3],
        spin: [0, 30],
        s: [0.5, 1],
      }),
      piece('petal', 'down', 3, [2.4, 3.6], [900, 1300], [7, 13], {
        spread: 9,
        sway: [2, 5],
        spin: [100, 280],
        s: [0.6, 1],
      }),
    ],
    move: [
      piece('heart', 'up', 1, [2.2, 3.4], [700, 1000], [5, 9], {
        spread: 3,
        sway: [0.6, 2],
        spin: [0, 26],
        s: [0.6, 1],
      }),
    ],
    step: 6,
  },
  // the radio: a wave from each letter, and dots and dashes along the swipe
  signals: {
    colours: [ACCENT, ACCENT2, TEXT],
    overLine: [ACCENT2, TEXT],
    pick: [
      piece('ripple', 'spread', 1, [9, 12], [480, 640], 0, { wide: [1.3, 1.45], s: [0.6, 1], o: 0.95 }),
      piece('ripple', 'spread', 1, [12, 16], [800, 1000], 0, { wide: [1.7, 1.95], s: [0.5, 1], o: 0.7 }),
    ],
    move: [
      piece('dash', 'down', 1, [5, 5], [800, 1000], 0, { along: true, s: [1, 1] }),
      piece('dot', 'down', 1, [1.2, 1.2], [800, 1000], 0, { along: true, s: [1, 1] }),
    ],
    step: 6,
  },
};

// ---------- which theme gets which look ----------
// A theme's look, or [look, its own colours] where the family's don't suit it.
const THEMES = {
  // light
  daylight: ['paper', ['#3d6df2', '#ffb020', '#f2605a', '#22b8a6']], // (scraps of kite)
  mint: 'leaves',
  coral: 'bubbles', // (its waves)
  blossom: 'petals',
  glacier: 'snow',
  sunflower: ['petals', ['#f2b705', '#ffd84d', '#e08a00']],
  meadow: ['leaves', ['#4c9f3f', '#7fb83a', '#ee9a2a', '#e8627d']], // (grass and its flowers)
  watercolor: 'paint',
  porcelain: 'petals',
  seaside: 'bubbles',
  notebook: 'paper',
  lavender: 'petals',
  dunes: 'sand',
  citrus: ['bubbles', ['#f08a1c', '#e0a800', '#6fae14']], // (fizz)
  origami: 'paper',
  greenhouse: 'leaves',
  fairground: 'confetti',
  picnic: ['confetti', ['#d9434e', '#f4a23a', '#3f9a4a', '#e9c46a']],
  airmail: 'post',
  prehistoric: ['leaves', ['#8fb23c', '#cdb62e', '#5b8f2f', '#a9c84e']], // (off its ginkgos)
  sonata: 'notes',
  starboard: ['bubbles', ['#1f9dbd', '#5cc3d4', '#0c7793', '#d98a2b']], // (sea spray, with the sun in it)
  'seaside-station': ['petals', ['#e0638a', '#f19ab3', '#d2523f']], // (off the hedge, in the train's wind)
  'after-the-rain': ['ripples', ['#5560c4', '#3b86c8', '#8a5cc0']], // (drops in a puddle)
  balloons: 'balloons',
  popup: ['paper', ['#f2664b', '#f6b93b', '#2f9aa0', '#7ab55c', '#f49ab0']], // (cut from its pages)
  bakery: 'sprinkles',
  'sky-whales': 'puffs',
  nautilus: ['bubbles', ['#e9a9c8', '#a99be6', '#7fc4de', '#f3b995']], // (pearls)
  'frosted-window': ['snow', ['#6fb0e6', '#a98fe6', '#ee93bd', '#5cc4c4']], // (the colours in its ice)
  'tea-hills': ['leaves', ['#86b82a', '#b4d943', '#5d8f1f', '#d6ec6e']], // (young tea)
  bamboo: ['ink', ['#1b2012', '#587f1e', '#8fae2a', '#c43d2c']], // (off the brush)
  // semi-dark
  dusk: 'stars',
  sage: ['petals', ['#b9adff', '#f6c26b', '#8fdcb4']], // (sage flowers and honey)
  clay: ['sand', ['#ff9d82', '#8fd3c7', '#f6dcc3', '#d98a94']], // (crumbs of clay)
  lilac: 'petals',
  lagoon: 'ripples',
  stone: 'blocks',
  aurora: ['stars', ['#7dffb2', '#c9a8ff', '#ffffff']],
  storm: 'ripples',
  lantern: ['glow', ['#ffd27a', '#ffae5c', '#ff8c5a']],
  swamp: ['bubbles', ['#d6f7b0', '#a5e284', '#f1ffd9']],
  plumage: ['leaves', ['#ffd24a', '#ffb000', '#ffe9a0']], // (feathers)
  autumn: ['leaves', ['#f5a742', '#f2c14e', '#e2603a', '#d98b3a']],
  library: ['glow', ['#ffe2a8', '#ffc978', '#fff1cf']], // (dust in the lamplight)
  canyon: 'sand',
  reef: 'bubbles',
  clockwork: 'gears',
  volcano: 'embers',
  tavern: ['bubbles', ['#fff0d2', '#f7c878', '#f0a040']], // (foam off the mugs)
  theater: ['petals', ['#ff8395', '#d3263d', '#f7d98b']], // (roses thrown onto the stage)
  'potion-shop': ['bubbles', ['#8df0a0', '#f58be0', '#a98bff']], // (the cauldron's)
  burrow: 'crumbs',
  needlework: ['stitches', ['#ffc64a', '#ff8d9c', '#7cc6f5', '#8fe08a', '#fff0da']], // (its threads)
  shortwave: 'signals',
  'lava-lamp': 'wax',
  kayak: 'minnows',
  diner: ['notes', ['#ff8573', '#ffd27a', '#8ff0dc', '#ff9ac0']], // (off the jukebox)
  portbound: ['glow', ['#ffd27a', '#ff9a68', '#7fe0b4', '#ff8478']], // (lanterns, and the harbor's lights)
  'sky-harbor': 'airships',
  'after-hours': 'ducklings',
  'silk-yard': 'powder',
  // dark
  midnight: 'stars',
  graphite: 'drafting',
  plum: ['leaves', ['#9a7bff', '#d08bff', '#6fbf9f', '#ff8fab']],
  forest: ['glow', ['#e6ff7a', '#b8f24a', '#fff59d']], // (fireflies)
  ember: 'embers',
  noir: ['ripples', ['#dffaff', '#4dd0e1', '#ffd54f']], // (rain on the street)
  cosmos: 'stars',
  'deep-sea': 'bubbles',
  circuit: 'pixels',
  ringworld: 'stars',
  alleycat: 'pixels',
  'rainy-window': 'ripples',
  lighthouse: 'ripples',
  glowshrooms: ['glow', ['#b9f15a', '#63e0ff', '#c58bff']], // (spores)
  constellations: 'stars',
  campfire: 'embers',
  fireworks: 'fireworks',
  'crystal-cave': 'crystals',
  temple: ['crystals', ['#ff7b7b', '#ffd166', '#6cbcff', '#c3a6ff', '#7be08c']], // (stained glass)
  museum: ['glow', ['#fff1cf', '#ffd98a', '#e9ba5e']], // (dust in the flashlight's beam)
  embroidery: ['stitches', ['#fff4dc', '#ffcd55', '#46d6c6', '#ff86b0']], // (its silks)
  pharaoh: 'glyphs',
  'blanket-fort': 'patches',
  haunted: 'spooks',
  'night-walk': ['glow', ['#e8ffe0', '#6fe8c8', '#8fd8ff']], // (fireflies)
  'chart-table': ['ink', ['#ffd277', '#fff1cf', '#e9b45c', '#7fc3d8']], // (off the quill: its ink is gold)
  'drive-in': 'popcorn',
  // special
  castle: ['pixels', ['#ffd84a', '#e0483a', '#5f9bea', '#ffffff']], // (its flags)
  treasure: ['pixels', ['#ffd84a', '#ffb52e', '#fff0a8']], // (coins)
  neon: 'neon',
  'neon-blue': 'neon',
  'neon-orange': 'neon',
  'neon-yellow': 'neon',
  newspaper: 'ink',
  blueprint: 'drafting',
  prism: ['crystals', ['#e5484d', '#f59e0b', '#22a559', '#2b82d9', '#7c4ddb']],
  'winter-lights': 'snow',
  'mardi-gras': 'beads',
  'emerald-jig': 'shamrocks',
  bluegrass: ['notes', ['#d23a2c', '#a9651f', '#2f6a72']],
  valentine: 'hearts',
  // (High contrast, Monochrome, Color-safe, Night Red: 'sparkles', in their own colours)
};

/** A random number from a range [from, to] (or the number itself). */
const within = (range) => (Array.isArray(range) ? range[0] + Math.random() * (range[1] - range[0]) : range);
/** One of a list, at random. */
const any = (list) => list[Math.floor(Math.random() * list.length)];
/** +1 or -1. */
const eitherWay = () => (Math.random() < 0.5 ? -1 : 1);

// ---------- the look for the theme showing ----------
// The look last worked out, and the theme it was for (asked on every piece).
let lookFor = '';
let look = null;
let probe = null; // an unseen element the browser works a colour out on (settle)

/**
 * A colour as the canvas needs it, "rgb(r,g,b)": a family may name one of the
 * theme's own (var(--accent)) or a mix of it, which only the browser can
 * work out, on an element in the page.
 */
function settle(colour) {
  if (!probe) {
    probe = document.createElement('i');
    probe.hidden = true;
    document.body.appendChild(probe);
  }
  probe.style.color = '';
  probe.style.color = colour;
  const got = getComputedStyle(probe).color; // "rgb(1, 2, 3)", or "color(srgb 0.1 0.2 0.3)" for a mix
  const n = (got.match(/[\d.]+/g) || [128, 128, 128]).map(Number);
  const rgb = got.startsWith('color(') ? n.slice(0, 3).map((v) => Math.round(v * 255)) : n.slice(0, 3);
  return `rgb(${rgb.join(',')})`;
}

/**
 * The look for the theme showing now: its family (see FAMILIES), with `colours`
 * settled for this theme (its own list, or the family's for a light or a dark
 * wheel), and `overLine` the same as `colours` where the family has none. The
 * shapes drawn for the last theme are dropped: their colours were that theme's.
 */
function currentLook() {
  const root = document.documentElement;
  const key = `${root.dataset.theme}/${root.dataset.scheme}`;
  if (key === lookFor) return look;
  const entry = THEMES[root.dataset.theme] || 'sparkles';
  const [name, own] = Array.isArray(entry) ? entry : [entry, null];
  const family = FAMILIES[name];
  const listed =
    own ||
    (Array.isArray(family.colours)
      ? family.colours
      : family.colours[root.dataset.scheme] || family.colours.dark);
  lookFor = key;
  const colours = listed.map(settle);
  look = { ...family, colours, overLine: family.overLine?.map(settle) || colours };
  stamps.clear();
  return look;
}

// ---------- the shapes ----------
// Each shape is drawn once per colour on a small canvas of its own (a
// "stamp"), then stamped onto the wheel's layer wherever a piece is, turned
// and sized: far less work each frame than drawing its outline again.
const STAMP = 96; // a stamp's size in pixels
const stamps = new Map(); // "shape|colour" -> its canvas
const TAU = Math.PI * 2;

/** Trace a closed outline through points [[x, y], ...] (0-1 across the stamp). */
function outline(c, points) {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
}

/** Points written as "x,y x,y ..." (0-1 across the stamp) as [[x, y], ...]. */
const points = (text) => text.split(' ').map((pair) => pair.split(',').map(Number));
// a four-pointed glint; a five-pointed star; a plus sign
const SPARK = points('.5,0 .59,.41 1,.5 .59,.59 .5,1 .41,.59 0,.5 .41,.41');
const STAR = points('.5,.02 .62,.36 .98,.38 .69,.59 .79,.94 .5,.74 .21,.94 .31,.59 .02,.38 .38,.36');
const CROSS = points('.44,0 .56,0 .56,.44 1,.44 1,.56 .56,.56 .56,1 .44,1 .44,.56 0,.56 0,.44 .44,.44');
// a folded corner of paper and its shadowed side; a crystal and its lit side
const TRI = points('.5,.04 1,.96 0,.96');
const TRI_SHADE = points('.5,.04 1,.96 .56,.96');
const SHARD = points('.5,0 .8,.36 .5,1 .2,.36');
const SHARD_LIT = points('.5,0 .8,.36 .5,1');
// a cog's eight teeth
const COG = Array.from({ length: 32 }, (_, i) => {
  // (two points on each tooth's tip, two in each gap between teeth)
  const tooth = i % 4 < 2;
  const turn = ((Math.floor(i / 4) + [-0.16, 0.16, 0.34, 0.66][i % 4]) / 8) * TAU;
  const r = tooth ? 0.5 : 0.37;
  return [0.5 + Math.cos(turn) * r, 0.5 + Math.sin(turn) * r];
});

// an airship flying to the right (o: its balloon, ^ in the light and _ in the shade; b: its cabin, w: a window)
const AIRSHIP = [
  'o...oooooo....',
  'oo^^^^^^^^oo..',
  'oo^oooooooooo.',
  '.ooooooooooooo',
  'oo_oooooooooo.',
  'oo_________o..',
  'o...______....',
  '.....b..b.....',
  '....bwbwbb....',
  '.....bbbb.....',
];
// a puff of powder: the balls it's made of, as [x, y, how wide]
const PUFF = [
  [0.5, 0.5, 0.38],
  [0.31, 0.38, 0.25],
  [0.48, 0.26, 0.24],
  [0.7, 0.36, 0.26],
  [0.73, 0.6, 0.23],
  [0.53, 0.74, 0.24],
  [0.3, 0.62, 0.26],
];

/**
 * How each shape is drawn on its stamp: (c, colour), with c scaled so the
 * stamp is 1 across. A drop's and a flame's point is the top-left corner.
 */
const SHAPES = {
  // a block (pixels, blocks, scraps of paper)
  square(c) {
    c.fillRect(0, 0, 1, 1);
  },
  // a round speck: stardust, sand, snow, ink
  dot(c) {
    c.beginPath();
    c.arc(0.5, 0.5, 0.5, 0, TAU);
    c.fill();
  },
  // a soft glowing ball: fireflies, lanterns, spores, embers
  orb(c, colour) {
    const g = c.createRadialGradient(0.5, 0.5, 0, 0.5, 0.5, 0.5);
    g.addColorStop(0, colour);
    g.addColorStop(0.34, colour);
    g.addColorStop(0.6, colour.replace('rgb(', 'rgba(').replace(')', ',0.5)'));
    g.addColorStop(1, colour.replace('rgb(', 'rgba(').replace(')', ',0)'));
    c.fillStyle = g;
    c.fillRect(0, 0, 1, 1);
  },
  // a blot of paint: solid in the middle, soft at the edge
  blot(c, colour) {
    const g = c.createRadialGradient(0.5, 0.5, 0, 0.5, 0.5, 0.5);
    g.addColorStop(0, colour);
    g.addColorStop(0.62, colour);
    g.addColorStop(0.82, colour.replace('rgb(', 'rgba(').replace(')', ',0.45)'));
    g.addColorStop(1, colour.replace('rgb(', 'rgba(').replace(')', ',0)'));
    c.fillStyle = g;
    c.fillRect(0, 0, 1, 1);
  },
  // a bubble: an outline with a glint
  ring(c) {
    c.lineWidth = 0.09;
    c.beginPath();
    c.arc(0.5, 0.5, 0.45, 0, TAU);
    c.stroke();
    c.globalAlpha = 0.8;
    c.beginPath();
    c.arc(0.33, 0.31, 0.085, 0, TAU);
    c.fill();
  },
  // a little cloud: round above, and flat below
  puff(c) {
    c.beginPath();
    for (const [x, y, r] of [
      [0.24, 0.6, 0.2],
      [0.5, 0.45, 0.28],
      [0.77, 0.59, 0.21],
    ]) {
      c.moveTo(x + r, y);
      c.arc(x, y, r, 0, TAU);
    }
    c.rect(0.24, 0.55, 0.53, 0.25);
    c.fill();
  },
  // a snowflake: three bars crossing
  flake(c) {
    c.lineWidth = 0.13;
    c.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      const turn = (k / 3) * Math.PI;
      c.beginPath();
      c.moveTo(0.5 - Math.cos(turn) * 0.43, 0.5 - Math.sin(turn) * 0.43);
      c.lineTo(0.5 + Math.cos(turn) * 0.43, 0.5 + Math.sin(turn) * 0.43);
      c.stroke();
    }
  },
  // a glint with four points
  spark(c) {
    outline(c, SPARK);
    c.fill();
  },
  // a star with five points
  star(c) {
    outline(c, STAR);
    c.fill();
  },
  // a plus sign
  cross(c) {
    outline(c, CROSS);
    c.fill();
  },
  // a leaf or a feather: pointed at two corners, lighter on one side of its rib
  leaf(c) {
    c.beginPath();
    c.moveTo(0.03, 0.03);
    c.quadraticCurveTo(0.95, 0.05, 0.97, 0.97);
    c.quadraticCurveTo(0.05, 0.95, 0.03, 0.03);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.3)';
    c.beginPath();
    c.moveTo(0.03, 0.03);
    c.quadraticCurveTo(0.05, 0.95, 0.97, 0.97);
    c.closePath();
    c.fill();
  },
  // a shamrock: three hearts round the middle, and a stem
  shamrock(c, colour) {
    c.translate(0.5, 0.5);
    c.strokeStyle = colour;
    c.lineWidth = 0.075;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(0.02, 0.25, 0.14, 0.44);
    c.stroke();
    c.fillStyle = colour;
    for (const turn of [0, -1.95, 1.95]) {
      c.save();
      c.rotate(turn);
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(-0.05, -0.12, -0.26, -0.15, -0.27, -0.32);
      c.bezierCurveTo(-0.27, -0.47, -0.09, -0.5, 0, -0.38);
      c.bezierCurveTo(0.09, -0.5, 0.27, -0.47, 0.27, -0.32);
      c.bezierCurveTo(0.26, -0.15, 0.05, -0.12, 0, 0);
      c.fill();
      c.restore();
    }
  },
  // a petal: round at one end, pointed at the other, paler toward the point
  petal(c) {
    c.beginPath();
    c.moveTo(0.94, 0.06);
    c.bezierCurveTo(0.98, 0.62, 0.66, 0.96, 0.3, 0.93);
    c.bezierCurveTo(0.04, 0.9, 0, 0.6, 0.12, 0.38);
    c.bezierCurveTo(0.26, 0.14, 0.6, 0.03, 0.94, 0.06);
    c.fill();
    const g = c.createLinearGradient(0.94, 0.06, 0.2, 0.8);
    g.addColorStop(0, 'rgba(255,255,255,0.42)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fill();
  },
  // a heart, with a glint
  heart(c) {
    c.beginPath();
    c.moveTo(0.5, 0.95);
    c.bezierCurveTo(0.25, 0.75, 0, 0.56, 0, 0.32);
    c.bezierCurveTo(0, 0.14, 0.13, 0.04, 0.25, 0.04);
    c.bezierCurveTo(0.37, 0.04, 0.46, 0.11, 0.5, 0.22);
    c.bezierCurveTo(0.54, 0.11, 0.63, 0.04, 0.75, 0.04);
    c.bezierCurveTo(0.87, 0.04, 1, 0.14, 1, 0.32);
    c.bezierCurveTo(1, 0.56, 0.75, 0.75, 0.5, 0.95);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.6)';
    c.beginPath();
    c.ellipse(0.24, 0.24, 0.07, 0.11, 0.6, 0, TAU);
    c.fill();
  },
  // confetti: a strip
  strip(c) {
    c.fillRect(0, 0.26, 1, 0.48);
    c.fillStyle = 'rgba(255,255,255,0.22)';
    c.fillRect(0, 0.26, 1, 0.2);
  },
  // a folded corner of paper, one side in shadow
  tri(c) {
    outline(c, TRI);
    c.fill();
    c.fillStyle = 'rgba(0,0,0,0.25)';
    outline(c, TRI_SHADE);
    c.fill();
  },
  // a crystal: a kite, lit on one side
  shard(c) {
    outline(c, SHARD);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.4)';
    outline(c, SHARD_LIT);
    c.fill();
  },
  // an envelope, its flap closed
  envelope(c) {
    c.fillRect(0.02, 0.19, 0.96, 0.64);
    c.strokeStyle = 'rgba(255,255,255,0.85)';
    c.lineWidth = 0.075;
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(0.06, 0.24);
    c.lineTo(0.5, 0.57);
    c.lineTo(0.94, 0.24);
    c.stroke();
  },
  // a note of music: its head, its stem and its tail
  note(c) {
    c.beginPath();
    c.ellipse(0.32, 0.81, 0.23, 0.165, -0.35, 0, TAU);
    c.fill();
    c.fillRect(0.46, 0.04, 0.085, 0.74);
    c.beginPath();
    c.moveTo(0.5, 0.03);
    c.bezierCurveTo(0.54, 0.24, 0.96, 0.27, 0.77, 0.63);
    c.bezierCurveTo(0.82, 0.42, 0.66, 0.35, 0.5, 0.32);
    c.fill();
  },
  // a sprinkle: a short bar, round at its ends, with light along it
  sprinkle(c, colour) {
    c.lineCap = 'round';
    c.strokeStyle = colour;
    c.lineWidth = 0.32;
    c.beginPath();
    c.moveTo(0.18, 0.5);
    c.lineTo(0.82, 0.5);
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.45)';
    c.lineWidth = 0.09;
    c.beginPath();
    c.moveTo(0.2, 0.42);
    c.lineTo(0.7, 0.42);
    c.stroke();
  },
  // a hot-air balloon: its skin with a pale stripe, and the basket
  balloon(c, colour) {
    c.beginPath();
    c.moveTo(0.42, 0.72);
    c.bezierCurveTo(0.36, 0.58, 0.14, 0.52, 0.14, 0.34);
    c.bezierCurveTo(0.14, 0.14, 0.3, 0.02, 0.5, 0.02);
    c.bezierCurveTo(0.7, 0.02, 0.86, 0.14, 0.86, 0.34);
    c.bezierCurveTo(0.86, 0.52, 0.64, 0.58, 0.58, 0.72);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.55)';
    c.beginPath();
    c.moveTo(0.47, 0.72);
    c.bezierCurveTo(0.34, 0.5, 0.36, 0.14, 0.5, 0.02);
    c.bezierCurveTo(0.64, 0.14, 0.66, 0.5, 0.53, 0.72);
    c.closePath();
    c.fill();
    c.fillStyle = colour;
    c.fillRect(0.43, 0.82, 0.14, 0.14);
  },
  // an airship, dot by dot (AIRSHIP): its balloon lit from above, and the cabin under it with its windows lit
  airship(c, colour) {
    const over = { '^': 'rgba(255,255,255,0.5)', _: 'rgba(30,20,80,0.42)', b: '#5b3a2c', w: '#fff0b0' };
    const dot = 1 / AIRSHIP[0].length;
    for (const [y, row] of AIRSHIP.entries())
      for (const [x, sign] of [...row].entries()) {
        if (sign === '.') continue;
        for (const fill of [colour, over[sign] || colour]) {
          c.fillStyle = fill;
          c.fillRect(x * dot, (y + 2) * dot, dot * 1.02, dot * 1.02);
        }
      }
  },
  // a lamp, dot by dot, in its own light
  lamp(c, colour) {
    const g = c.createRadialGradient(0.5, 0.5, 0.1, 0.5, 0.5, 0.5);
    g.addColorStop(0, colour.replace('rgb(', 'rgba(').replace(')', ',0.6)'));
    g.addColorStop(1, colour.replace('rgb(', 'rgba(').replace(')', ',0)'));
    c.fillStyle = g;
    c.fillRect(0, 0, 1, 1);
    c.fillStyle = colour;
    c.fillRect(0.3, 0.4, 0.4, 0.2);
    c.fillRect(0.4, 0.3, 0.2, 0.4);
    c.fillStyle = '#fffbe6';
    c.fillRect(0.4, 0.4, 0.2, 0.2);
  },
  // a duckling seen from above, swimming to the right: its tail, its wings, its head and its beak
  duckling(c, colour) {
    c.fillStyle = 'rgba(6,56,62,0.34)'; // (the water round it is darker, which also sets it off on the line)
    c.beginPath();
    c.ellipse(0.46, 0.5, 0.45, 0.35, 0, 0, TAU);
    c.fill();
    c.fillStyle = '#ff8a3c';
    c.beginPath();
    c.ellipse(0.9, 0.5, 0.095, 0.075, 0, 0, TAU);
    c.fill();
    c.fillStyle = colour;
    c.beginPath();
    c.moveTo(0.02, 0.5);
    c.quadraticCurveTo(0.14, 0.24, 0.4, 0.23);
    c.quadraticCurveTo(0.62, 0.24, 0.64, 0.5);
    c.quadraticCurveTo(0.62, 0.76, 0.4, 0.77);
    c.quadraticCurveTo(0.14, 0.76, 0.02, 0.5);
    c.fill();
    c.fillStyle = 'rgba(190,104,0,0.42)';
    for (const side of [-1, 1]) {
      c.beginPath();
      c.ellipse(0.35, 0.5 + side * 0.17, 0.17, 0.075, side * -0.22, 0, TAU);
      c.fill();
    }
    c.fillStyle = colour;
    c.beginPath();
    c.arc(0.68, 0.5, 0.185, 0, TAU);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.5)';
    c.beginPath();
    c.ellipse(0.66, 0.43, 0.1, 0.06, 0, 0, TAU);
    c.fill();
    c.fillStyle = '#4a2c10';
    for (const side of [-1, 1]) {
      c.beginPath();
      c.arc(0.76, 0.5 + side * 0.1, 0.032, 0, TAU);
      c.fill();
    }
  },
  // a puff of powder: a little cloud of soft balls, paler on top
  powder(c, colour) {
    /** The colour, as solid as this (0 to 1). */
    const faint = (share) => colour.replace('rgb(', 'rgba(').replace(')', `,${share})`);
    for (const [x, y, r] of PUFF) {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, faint(1));
      g.addColorStop(0.6, faint(0.8));
      g.addColorStop(1, faint(0));
      c.fillStyle = g;
      c.fillRect(0, 0, 1, 1);
    }
    const light = c.createRadialGradient(0.42, 0.32, 0, 0.42, 0.32, 0.26);
    light.addColorStop(0, 'rgba(255,255,255,0.4)');
    light.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = light;
    c.fillRect(0, 0, 1, 1);
  },
  // three hieroglyphs: the sign for life
  ankh(c, colour) {
    c.strokeStyle = colour;
    c.lineCap = 'round';
    c.lineWidth = 0.13;
    c.beginPath();
    c.ellipse(0.5, 0.26, 0.145, 0.19, 0, 0, TAU);
    c.moveTo(0.25, 0.54);
    c.lineTo(0.75, 0.54);
    c.moveTo(0.5, 0.48);
    c.lineTo(0.5, 0.92);
    c.stroke();
  },
  // the eye of Horus, painted round and with its tear
  wedjat(c, colour) {
    c.strokeStyle = colour;
    c.lineCap = 'round';
    c.lineWidth = 0.085;
    c.beginPath();
    c.moveTo(0.08, 0.26);
    c.quadraticCurveTo(0.46, 0.05, 0.93, 0.25);
    c.moveTo(0.07, 0.47);
    c.quadraticCurveTo(0.48, 0.2, 0.93, 0.44);
    c.quadraticCurveTo(0.5, 0.68, 0.07, 0.47);
    c.moveTo(0.44, 0.62);
    c.lineTo(0.44, 0.84);
    c.moveTo(0.6, 0.6);
    c.bezierCurveTo(0.64, 0.78, 0.82, 0.86, 0.9, 0.76);
    c.bezierCurveTo(0.95, 0.68, 0.86, 0.6, 0.8, 0.67);
    c.stroke();
    c.beginPath();
    c.arc(0.49, 0.44, 0.115, 0, TAU);
    c.fill();
  },
  // and a reed leaf
  reed(c, colour) {
    c.strokeStyle = colour;
    c.lineCap = 'round';
    c.lineWidth = 0.07;
    c.beginPath();
    c.moveTo(0.5, 0.94);
    c.lineTo(0.5, 0.7);
    c.stroke();
    c.beginPath();
    c.moveTo(0.5, 0.78);
    c.bezierCurveTo(0.3, 0.62, 0.3, 0.26, 0.46, 0.04);
    c.bezierCurveTo(0.68, 0.22, 0.72, 0.58, 0.5, 0.78);
    c.fill();
  },
  // a piece of popcorn (always its own colour), with an edge that shows on a line as pale as it is
  popcorn(c) {
    const lobes = [
      [0.3, 0.62, 0.23],
      [0.7, 0.66, 0.22],
      [0.3, 0.33, 0.24],
      [0.68, 0.32, 0.25],
      [0.5, 0.52, 0.24],
    ];
    // (each lobe three times: first all their edges, then their shaded sides, then what's in the light)
    for (const [colour, grow, up] of [
      ['#8a4f1c', 0.035, 0],
      ['#f0c06a', 0, 0],
      ['#fff3d4', -0.03, 0.035],
    ]) {
      c.fillStyle = colour;
      for (const [x, y, q] of lobes) {
        c.beginPath();
        c.arc(x, y - up, q + grow, 0, TAU);
        c.fill();
      }
    }
  },
  // a patch of cloth, with its stitches
  patch(c) {
    c.fillRect(0.08, 0.08, 0.84, 0.84);
    c.lineJoin = 'round';
    c.lineWidth = 0.07;
    c.strokeStyle = 'rgba(30,4,16,0.5)';
    c.strokeRect(0.07, 0.07, 0.86, 0.86);
    c.lineWidth = 0.075;
    c.strokeStyle = 'rgba(255,250,240,0.95)';
    c.setLineDash([0.13, 0.09]);
    c.strokeRect(0.19, 0.19, 0.62, 0.62);
    c.setLineDash([]);
  },
  // a little ghost (always pale), with an edge that shows on a line as pale as it is
  spook(c) {
    c.beginPath();
    c.moveTo(0.5, 0.05);
    c.bezierCurveTo(0.78, 0.05, 0.86, 0.3, 0.86, 0.5);
    c.lineTo(0.9, 0.88);
    c.quadraticCurveTo(0.8, 0.98, 0.7, 0.86);
    c.quadraticCurveTo(0.6, 0.76, 0.5, 0.88);
    c.quadraticCurveTo(0.4, 1, 0.3, 0.86);
    c.quadraticCurveTo(0.2, 0.76, 0.1, 0.88);
    c.lineTo(0.14, 0.5);
    c.bezierCurveTo(0.14, 0.3, 0.22, 0.05, 0.5, 0.05);
    c.lineJoin = 'round';
    c.lineWidth = 0.09;
    c.strokeStyle = 'rgba(8,22,13,0.55)';
    c.stroke();
    c.fillStyle = '#e9ffea';
    c.fill();
    c.fillStyle = '#16251b';
    for (const [x, y, w, h] of [
      [0.37, 0.38, 0.075, 0.11],
      [0.63, 0.38, 0.075, 0.11],
      [0.5, 0.58, 0.06, 0.07],
    ]) {
      c.beginPath();
      c.ellipse(x, y, w, h, 0, 0, TAU);
      c.fill();
    }
  },
  // a bat, its wings out
  bat(c) {
    c.beginPath();
    c.moveTo(0.5, 0.7);
    c.quadraticCurveTo(0.42, 0.6, 0.36, 0.66);
    c.quadraticCurveTo(0.26, 0.52, 0.17, 0.62);
    c.quadraticCurveTo(0.14, 0.42, 0.01, 0.3);
    c.quadraticCurveTo(0.24, 0.2, 0.41, 0.44);
    c.lineTo(0.42, 0.28);
    c.lineTo(0.47, 0.35);
    c.lineTo(0.53, 0.35);
    c.lineTo(0.58, 0.28);
    c.lineTo(0.59, 0.44);
    c.quadraticCurveTo(0.76, 0.2, 0.99, 0.3);
    c.quadraticCurveTo(0.86, 0.42, 0.83, 0.62);
    c.quadraticCurveTo(0.74, 0.52, 0.64, 0.66);
    c.quadraticCurveTo(0.58, 0.6, 0.5, 0.7);
    c.fill();
  },
  // a drop of wax, glowing in its middle
  wax(c, colour) {
    const g = c.createRadialGradient(0.5, 0.56, 0, 0.5, 0.5, 0.5);
    g.addColorStop(0, '#ffc057');
    g.addColorStop(0.4, '#ff8a45');
    g.addColorStop(0.72, colour);
    g.addColorStop(1, colour);
    c.fillStyle = g;
    c.beginPath();
    c.arc(0.5, 0.5, 0.5, 0, TAU);
    c.fill();
  },
  // a little fish, facing right: its tail, its body, a dark back and an eye
  minnow(c, colour) {
    c.fillStyle = colour;
    c.beginPath();
    c.moveTo(0.3, 0.5);
    c.quadraticCurveTo(0.14, 0.44, 0.02, 0.28);
    c.quadraticCurveTo(0.1, 0.5, 0.02, 0.72);
    c.quadraticCurveTo(0.14, 0.56, 0.3, 0.5);
    c.fill();
    c.beginPath();
    c.moveTo(0.98, 0.5);
    c.quadraticCurveTo(0.66, 0.2, 0.22, 0.48);
    c.quadraticCurveTo(0.2, 0.5, 0.22, 0.52);
    c.quadraticCurveTo(0.66, 0.8, 0.98, 0.5);
    c.fill();
    c.fillStyle = 'rgba(16,40,72,0.3)';
    c.beginPath();
    c.moveTo(0.98, 0.5);
    c.quadraticCurveTo(0.66, 0.2, 0.22, 0.48);
    c.quadraticCurveTo(0.62, 0.36, 0.98, 0.5);
    c.fill();
    c.fillStyle = '#10243f';
    c.beginPath();
    c.arc(0.83, 0.47, 0.035, 0, TAU);
    c.fill();
  },
  // a cog: eight teeth round a hub with a hole
  cog(c) {
    outline(c, COG);
    c.moveTo(0.67, 0.5);
    c.arc(0.5, 0.5, 0.17, 0, TAU, true);
    c.fill('evenodd');
  },
  // a drop: a ball drawn out to a point
  drop(c) {
    c.beginPath();
    c.moveTo(0.04, 0.04);
    c.arc(0.58, 0.58, 0.4, -1.13, 2.7);
    c.closePath();
    c.fill();
  },
  // a flame: a drop, pale at its heart
  flame(c, colour) {
    const g = c.createRadialGradient(0.62, 0.62, 0, 0.62, 0.62, 0.46);
    g.addColorStop(0, '#fff6c8');
    g.addColorStop(0.3, '#fff6c8');
    g.addColorStop(1, colour);
    c.fillStyle = g;
    SHAPES.drop(c);
  },
  // a stitch of thread: a bar with round ends, paler along its top. Its dark edge
  // is what shows a gold one on the wheel's gold line (nearly solid with Neon Everywhere)
  stitch(c, colour) {
    c.lineCap = 'round';
    for (const [wide, from, y, shade] of [
      [0.42, 0.21, 0.5, 'rgba(0,0,0,0.42)'],
      [0.27, 0.17, 0.5, colour],
      [0.07, 0.2, 0.43, 'rgba(255,255,255,0.45)'],
    ]) {
      c.lineWidth = wide;
      c.strokeStyle = shade;
      c.beginPath();
      c.moveTo(from, y);
      c.lineTo(1 - from, y);
      c.stroke();
    }
  },
  // a bead, with a glint. (Its dark edge is what shows a green one on Mardi Gras' green line.)
  bead(c, colour) {
    for (const [r, x, y, shade] of [
      [0.5, 0.5, 0.5, 'rgba(18,6,43,0.55)'],
      [0.41, 0.48, 0.47, colour],
      [0.12, 0.35, 0.32, 'rgba(255,255,255,0.85)'],
    ]) {
      c.fillStyle = shade;
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.fill();
    }
  },
  // a coin with a mask on it
  coin(c, colour) {
    SHAPES.dot(c);
    c.strokeStyle = 'rgba(255,255,255,0.6)';
    c.lineWidth = 0.07;
    c.beginPath();
    c.arc(0.5, 0.5, 0.4, 0, TAU);
    c.stroke();
    c.fillStyle = 'rgba(18,6,43,0.6)';
    c.beginPath();
    c.moveTo(0.2, 0.42);
    c.quadraticCurveTo(0.34, 0.3, 0.5, 0.4);
    c.quadraticCurveTo(0.66, 0.3, 0.8, 0.42);
    c.quadraticCurveTo(0.8, 0.66, 0.64, 0.64);
    c.quadraticCurveTo(0.54, 0.62, 0.5, 0.54);
    c.quadraticCurveTo(0.46, 0.62, 0.36, 0.64);
    c.quadraticCurveTo(0.2, 0.66, 0.2, 0.42);
    c.fill();
    c.fillStyle = colour;
    c.beginPath();
    c.ellipse(0.36, 0.48, 0.065, 0.045, 0, 0, TAU);
    c.ellipse(0.64, 0.48, 0.065, 0.045, 0, 0, TAU);
    c.fill();
  },
  // a streak of light (the neon themes, Shortwave), glowing: it lies along the way it flies
  dash(c, colour) {
    c.shadowColor = colour;
    c.shadowBlur = STAMP * 0.12;
    c.lineWidth = 0.13;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(0.2, 0.5);
    c.lineTo(0.8, 0.5);
    c.stroke();
  },
};

/** The stamp for a shape in a colour (drawn the first time it's wanted). */
function stamp(shape, colour) {
  const key = `${shape}|${colour}`;
  let made = stamps.get(key);
  if (!made) {
    made = document.createElement('canvas');
    made.width = made.height = STAMP;
    const c = made.getContext('2d');
    c.scale(STAMP, STAMP);
    c.fillStyle = c.strokeStyle = colour;
    SHAPES[shape](c, colour);
    stamps.set(key, made);
  }
  return made;
}

// ---------- the pieces in flight ----------
// The wheel's layer is a canvas. `stage` is the one in use: its drawing
// context, how many of its pixels make 1% of the wheel (`unit`), and the
// pieces flying. A frame is drawn only while there are pieces: when the last
// one has gone, the drawing stops until the next swipe.
const stage = { canvas: null, c: null, unit: 0, pieces: [], drawing: false, sized: null };

/**
 * Make `canvas` (the wheel's layer) the stage, with as many pixels as it
 * takes up on the screen (up to 2 for each CSS pixel: more would only cost
 * time). Kept in step when the wheel changes size. False if it isn't showing.
 */
function setStage(canvas) {
  if (stage.canvas !== canvas) {
    stage.sized?.disconnect();
    Object.assign(stage, { canvas, c: canvas.getContext('2d'), unit: 0, pieces: [] });
    if (typeof ResizeObserver === 'function') {
      stage.sized = new ResizeObserver(([entry]) => fit(entry.contentRect.width));
      stage.sized.observe(canvas);
    }
  }
  if (!stage.unit) fit(canvas.clientWidth);
  return stage.unit > 0;
}

/**
 * Give the stage's canvas the pixels for a wheel `width` CSS pixels across
 * (changing them also wipes it). A width of 0 is the wheel off screen: it's
 * measured again when next used.
 */
function fit(width) {
  const { canvas } = stage;
  if (!canvas) return;
  const pixels = Math.round(width * Math.min(window.devicePixelRatio || 1, 2));
  // (a new canvas is 300 by 150 until told otherwise, so both sides are checked)
  if (pixels && (canvas.width !== pixels || canvas.height !== pixels)) canvas.width = canvas.height = pixels;
  stage.unit = pixels / 100;
}

// How far along its journey a piece is, from the share of its life gone (0-1):
// a burst is quick, then slows; what falls gathers speed; what floats goes
// steadily.
const PROGRESS = {
  burst: (t) => 1 - (1 - t) ** 3, // thrown out: most of the way at once
  wind: (t) => 1 - (1 - t) ** 3, // a gust: the same
  rise: (t) => 1 - (1 - t) ** 2, // floats up, slower and slower
  fall: (t) => t * (0.35 + 0.65 * t), // drops, faster and faster
  spread: (t) => 1 - (1 - t) ** 2.4, // opens out, then hangs there
};

/** Draw one piece `q` at the share `t` (0-1) of its life gone. */
function draw(q, t) {
  const { c, unit } = stage;
  let far = PROGRESS[q.how] ? PROGRESS[q.how](t) : t; // how far along its journey
  if (q.jumpy) far = Math.floor(far * 5) / 5; // (in jumps, like old game graphics)
  let x = q.x + q.dx * far;
  const y = q.y + q.dy * far;
  let size = q.s0 + (q.s1 - q.s0) * far;
  let solid; // 0-1: how much of the piece's own solidness (q.o) shows
  // A piece is at its full strength for the first part of its life, then
  // fades for the rest: over half of it, so a trail thins out along its
  // length and its oldest pieces go gently.
  if (q.how === 'twinkle') {
    // on its spot: it grows quickly, stays a while, then shrinks away
    const up = t < 0.15 ? t / 0.15 : t < 0.45 ? 1 : (1 - t) / 0.55;
    size = q.s1 * (0.1 + 0.9 * up);
    solid = up;
  } else if (q.how === 'spread') {
    solid = (1 - t) ** 0.7; // (it fades as it grows, most of it near the end)
  } else {
    if (q.sway) x += Math.sin(far * Math.PI) * q.sway; // out to one side and back
    const fadeFrom = q.sway === undefined ? 0.45 : 0.55;
    solid = t < 0.08 ? t / 0.08 : t > fadeFrom ? (1 - t) / (1 - fadeFrom) : 1;
  }
  c.globalAlpha = solid * q.o;
  if (q.shape === 'ripple') {
    // a ring that spreads is drawn as a circle each time: a stamp stretched that far would blur
    c.setTransform(1, 0, 0, 1, x * unit, y * unit);
    c.lineWidth = Math.max(1, q.size * unit * 0.04);
    c.strokeStyle = q.colour;
    c.beginPath();
    c.arc(0, 0, (q.size * unit * size) / 2, 0, TAU);
    c.stroke();
    return;
  }
  const turn = ((q.r0 + (q.r1 - q.r0) * far) * Math.PI) / 180;
  const k = (q.size * unit * size) / STAMP;
  const cos = Math.cos(turn) * k;
  const sin = Math.sin(turn) * k;
  c.setTransform(cos, sin, -sin, cos, x * unit, y * unit);
  c.drawImage(q.stamp, -STAMP / 2, -STAMP / 2);
}

// ---------- keeping up ----------
// A trail must never be what makes a swipe stutter. While a swipe is under
// way, every frame is timed, a second's worth of them (WINDOW) at a time.
// When too many of those came late (a slow phone, or a busy moment), the
// trail thins out: fewer pieces at each letter, further apart along the
// swipe. When swipes have been smooth again for a while it's tried richer
// once more, waiting twice as long each time that fails.
// (Frames between swipes, while the last pieces fade, aren't counted: the
// page has little to do then, and they'd make a struggling phone look fine.)
const RICHNESS = [1, 0.6, 0.35]; // the share of pieces made at each level (0: all of them)
const WINDOW = 60; // frames of swiping judged together
const LATE_MS = 24; // a frame this long after the one before came late (60 a second are 16.7 apart)
const TOO_MANY = 0.1; // over this share of a window late: thin the trail
const FEW = 0.02; // no more than this share: smooth
// level: the place in RICHNESS. frames, late: the window being counted.
// smooth: the last whole window was. seen: the last frame's time. touched:
// when the swipe last did anything. changed: when the level last moved.
// wait: how long before trying a richer level again.
const pace = { level: 0, frames: 0, late: 0, smooth: false, seen: 0, touched: 0, changed: 0, wait: 5000 };

/** A frame of swiping came `gap` ms after the one before: counted, and a full window judged. */
function timeFrame(gap) {
  pace.frames++;
  if (gap > LATE_MS) pace.late++;
  if (pace.frames < WINDOW) return;
  const share = pace.late / pace.frames;
  pace.frames = pace.late = 0;
  pace.smooth = share <= FEW;
  if (share > TOO_MANY && pace.level < RICHNESS.length - 1) {
    const now = performance.now();
    // (thinned again soon after being made richer: wait longer before the next try)
    if (pace.changed && now - pace.changed < pace.wait * 3) pace.wait = Math.min(pace.wait * 2, 80000);
    pace.level++;
    pace.changed = now;
  }
}

/**
 * The share of pieces to make now (one of RICHNESS); made richer again here,
 * once swipes have been smooth for long enough.
 */
function richness() {
  const now = performance.now();
  pace.touched = now;
  if (pace.smooth && pace.level > 0 && now - pace.changed > pace.wait) {
    pace.level--;
    pace.changed = now;
    pace.smooth = false; // (to be shown again at the new level)
  }
  return RICHNESS[pace.level];
}

/**
 * How many times its family's life a piece lasts now: `linger` (one of
 * LINGER) when all the pieces are being made (`share` 1), and nearer to 1 the
 * more the trail has been thinned. Pieces that last longer mean more of them
 * to draw in every frame, which a phone that's behind can do without.
 */
const lasting = (linger, share) => 1 + (linger - 1) * share;

/** One frame: the layer wiped, every piece still alive drawn where it has got to, the rest dropped. */
function frame(now) {
  const { c, canvas, pieces } = stage;
  // (a frame while a swipe is under way is timed; a long gap is the app set aside, not a slow frame)
  if (pace.seen && now - pace.seen < 200 && now - pace.touched < 150) timeFrame(now - pace.seen);
  pace.seen = now;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, canvas.width, canvas.height);
  let alive = 0;
  for (const q of pieces) {
    const t = (now - q.born) / q.life;
    if (t >= 1) continue;
    pieces[alive++] = q;
    draw(q, Math.max(0, t));
  }
  pieces.length = alive;
  stage.drawing = alive > 0;
  if (alive) requestAnimationFrame(frame);
  else pace.seen = 0; // (the next frame comes with the next swipe: not a gap to time)
}

/**
 * Add one piece of kind `p` at (x, y), in `colour`. `i` of `n`: its place
 * among the pieces thrown out together (for a firework's even ring; 0 of 1
 * otherwise). `radius`: of the picked letter it comes from (0 for a piece
 * left along the swipe): it starts on that circle's edge. `stay`: how many
 * times its family's life it lasts (see LINGER and lasting()). `way`: which way
 * the finger is going (degrees, 0 is right), for pieces that lie along it.
 * Its whole journey is settled here: where it flies to (dx, dy), how it turns
 * (r0 to r1), how it grows (s0 to s1), how long it lives.
 */
function spawn(p, x, y, colour, i = 0, n = 1, radius = 0, stay = 1, way = 0) {
  const reach = within(p.reach);
  const wander = (p.spread || 0) * (Math.random() * 2 - 1);
  // any direction at all
  const anyWay = () => Math.random() * TAU;
  // an angle within `half` radians either side of `mid` (0: right, PI/2: down, -PI/2: up)
  const toward = (mid, half) => mid + (Math.random() * 2 - 1) * half;
  let dx = 0;
  let dy = 0;
  let angle = 0; // the way it flies, for a piece that points that way
  let edge = null; // where on the letter's circle it starts (an angle); null: at the middle
  let size = within(p.size) * SCALE;
  let how = p.how;
  switch (p.how) {
    case 'rise':
      [dx, dy, edge] = [wander, -reach, toward(-Math.PI / 2, 1.35)];
      break;
    case 'fall':
      [dx, dy, edge] = [wander, reach, toward(Math.PI / 2, 1.35)];
      break;
    case 'up': // floating: a steady journey, with a sway
      [dx, dy, edge, how] = [wander, -reach, toward(-Math.PI / 2, 1.35), 'float'];
      break;
    case 'down':
      [dx, dy, edge, how] = [wander, reach, toward(Math.PI / 2, 1.35), 'float'];
      break;
    case 'wind':
      [dx, dy, edge] = [reach, wander * 0.6 + reach * 0.12, toward(0, 1.3)];
      break;
    case 'twinkle':
      edge = anyWay();
      break;
    case 'spread':
      if (radius && p.wide)
        size = radius * 2 * within(p.wide); // (a ring round the letter)
      else edge = anyWay(); // (a blot beside it)
      // (pieces that spread on their spot can still start a little apart: paint blots)
      x += wander;
      y += (p.spread || 0) * (Math.random() * 2 - 1);
      break;
    default: // burst: any direction, or evenly round a ring
      angle = p.ring ? ((i + Math.random() * 0.5) / n) * TAU : anyWay();
      [dx, dy, edge] = [Math.cos(angle) * reach, Math.sin(angle) * reach, angle];
  }
  if (radius && edge !== null) {
    x += Math.cos(edge) * radius * 0.92;
    y += Math.sin(edge) * radius * 0.92;
  }
  // its turn: fixed, facing the way it flies, or spinning by a random amount
  let r0 = p.turn || 0;
  let r1 = r0;
  if (p.face)
    r0 = r1 = (angle * 180) / Math.PI - (p.shape === 'drop' ? 225 : 0); // (a drop's point is its top-left corner)
  else if (p.along) r0 = r1 = way;
  else if (p.spin) r1 = r0 + within(p.spin) * eitherWay();
  else if (p.shape === 'spark' || p.shape === 'shard' || p.shape === 'star')
    r0 = r1 = Math.random() * 40 - 20;
  const [s0, s1] = p.s || [0.5, 1];
  stage.pieces.push({
    shape: p.shape,
    how,
    jumpy: !!p.jumpy,
    colour,
    stamp: p.shape === 'ripple' ? null : stamp(p.shape, colour),
    along: !!p.along, // (it lies on the line: see lying)
    x,
    y,
    dx,
    dy,
    r0,
    r1,
    s0,
    s1,
    size,
    o: p.o ?? 1,
    // (only what floats has a sway: draw() tells by it being there at all)
    sway: how === 'float' ? (p.sway ? within(p.sway) * eitherWay() : 0) : undefined,
    born: performance.now(),
    life: within(p.life) * stay,
  });
  if (!stage.drawing) {
    stage.drawing = true;
    requestAnimationFrame(frame);
  }
}

/** May a trail be drawn on `layer` now? (the perk on, motion not reduced, the wheel on screen) */
const ready = (layer) =>
  Trails.on &&
  !!layer?.isConnected &&
  !document.documentElement.classList.contains('reduce-motion') &&
  setStage(layer);

/** The pieces in flight that lie along the line (true), or all the others. */
const lying = (along) => stage.pieces.filter((q) => q.along === along);

// where the swipe last left a piece (pieces are spaced along the way, not timed)
let last = null;
// the colour of the last letter's pieces, for a family whose trail keeps to it (`thread`)
let threadColour = null;
// how many beads a `strung` trail has had: whose turn it is among its colours
let beaded = 0;

/** A piece of kind `p` that lies along the line, at (x, y). When there are as many as there may be, the oldest makes way. */
function lay(p, x, y, colour, share, way) {
  const others = lying(true);
  if (others.length >= MAX_ALONG * share) stage.pieces.splice(stage.pieces.indexOf(others[0]), 1);
  spawn(p, x, y, colour, 0, 1, 0, lasting(LINGER.move, share), way);
}

export const Trails = {
  /** The Swipe Trails perk is owned and switched on (set by js/app.js applyPerks). */
  on: false,

  /** A letter at `spot` was picked (`radius`: its circle's): its burst of pieces. */
  pick(layer, spot, radius = 0) {
    last = { ...spot };
    if (!ready(layer) || lying(false).length >= MAX_WITH_PICKS) return;
    const { pick, colours, oneColour } = currentLook();
    const one = oneColour ? any(colours) : null;
    threadColour = one;
    const share = richness();
    const stay = lasting(LINGER.pick, share);
    for (const p of pick) {
      const n = Math.max(1, Math.round(p.n * share));
      for (let i = 0; i < n; i++) spawn(p, spot.x, spot.y, one || any(colours), i, n, radius, stay);
    }
  },

  /** The finger is at `spot` now: a piece is left for every `step` of the way since the last one. */
  move(layer, spot) {
    if (!ready(layer)) return;
    const { move, overLine, step = 5.5, thread, strung } = currentLook();
    if (!last) last = { ...spot };
    const far = Math.hypot(spot.x - last.x, spot.y - last.y);
    const share = richness();
    const gap = step / share;
    if (far < gap) return;
    const from = last;
    last = { ...spot };
    // (off the wheel's square, where nothing shows; or too many already)
    if (spot.x < -4 || spot.x > 104 || spot.y < -4 || spot.y > 104) return;
    const p = any(move);
    const way = (Math.atan2(spot.y - from.y, spot.x - from.x) * 180) / Math.PI;
    if (strung) {
      // beads: one for every gap since the last one, not one for every report of where the finger is
      const [across, down] = [((spot.x - from.x) * gap) / far, ((spot.y - from.y) * gap) / far];
      last = { ...from };
      for (let n = Math.floor(far / gap); n > 0; n--) {
        last = { x: last.x + across, y: last.y + down };
        lay(p, last.x, last.y, overLine[beaded++ % overLine.length], share, way);
      }
      return;
    }
    // (a colour kept from another theme's look isn't one of these: then any will do)
    const colour = thread && overLine.includes(threadColour) ? threadColour : any(overLine);
    // (what lies along the line goes half way back to the last one)
    if (p.along) lay(p, (spot.x + from.x) / 2, (spot.y + from.y) / 2, colour, share, way);
    else if (lying(false).length < MAX_PIECES * share)
      spawn(p, spot.x, spot.y, colour, 0, 1, 0, lasting(LINGER.move, share), way);
  },

  /** Drop every piece in flight (a new level is put up). */
  clear() {
    stage.pieces.length = 0;
  },

  /** How many pieces are in flight now. */
  get flying() {
    return stage.pieces.length;
  },

  /** The share of pieces being made (1: all; less when frames have been coming late). */
  get richness() {
    return RICHNESS[pace.level];
  },
};
