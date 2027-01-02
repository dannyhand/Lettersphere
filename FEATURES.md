# Lettersphere features

Everything the game, the server and the moderation page already do, in short.
**Check this list before suggesting a feature**, so ideas build on what's here
instead of repeating it. How each one works in detail is in README.md and the
comment at the top of each file. Keep this list up to date (see CLAUDE.md): add
a line when a feature goes in, change it when one changes, remove it when one
goes away.

## Playing

- Swipe letters on the wheel to spell words; words that fit fill the crossword,
  and finding them all wins the level. Keyboard play: type, Enter, Backspace,
  Esc clears, Space shuffles, ? opens Help; Tab goes to a button, and Enter or
  Space then presses it (`js/game.js`, `js/wheel.js`, `js/app.js`).
- Controllers: an Xbox one or a handheld's own buttons (Retroid), on the website
  and in the apps. A stick spells on the wheel; the bottom button enters the word,
  the right one takes a letter back or goes back, the top one shuffles, and the left
  one highlights Hint. The D-pad highlights everything else that can be tapped, on
  every page and pop-up and in the Gallery; the right stick scrolls. The first time,
  a card says what the buttons do and asks for the bottom one, so it knows if they're
  the other way round (a switch in Options turns them too) (`js/controller.js`).
- Shuffle button; word preview while spelling; "Already found" notice.
- Bonus words: real words not in the crossword. They earn points toward free
  hints (¼ point for 3-letter words). Bonus words list per level, with
  definitions and a ring filling toward the next free hint; words found on an
  earlier play of the level (no points again) are listed faded.
- Locked word lengths: if a puzzle has no 3-letter answers, 3-letter words
  don't count (lock bubble in the stats row), and so on for longer lengths.
- Stats row: timer, hints used, bonus words, stars if finished now, locked lengths.
  A star lost (to the clock, a hint or a rocket) falls away from the pill as a
  fading ghost; several lost together fall one after another.
- Timer starts at the first word, hint or clue, and pauses when leaving the level,
  switching apps or opening Help, and while the game asks something by itself
  (about an update, say).
- First steps, for someone who has never found a word: on Level 1 a line between the
  crossword and the wheel says how to spell a word (for a finger, a mouse and keys, or a
  controller) while a finger shows it on the wheel; then what wins the level, and what
  the light bulb does. Each goes by itself (`js/first-steps.js`).
- Nudges (on by default): after a while with no word, the wheel draws how an
  unfound word starts, as a see-through line.
- Tap a solved square for its word's meaning.
- Tap a square that isn't solved for a clue: the same meaning without the word
  itself, the word it's a form of ("plural of ___"), or their relatives, under the
  word's squares with the letters known so far. Where two words cross, both. Free:
  no stars, no hints.
- Prev/Next level arrows, Restart, and a prompt before leaving a started level
  (its progress is kept).
- Win card: stars, time, hints, new best, rank on the level, streak, tokens,
  achievements and rockets won, with Next, Retry, View (look at the solved
  board), Share and Main menu.
- Win celebration in each theme's background; Reduce motion turns it off.

## Levels and puzzles

- 2,000 levels in 40 packs; letters per level grow from 4 to 12
  (`LETTER_SCHEDULE` in `js/config.js`). Same letters and answers for everyone;
  no two levels share letters or word lists.
- Challenge levels: about 1 in 20 from level 15 has 1–2 letters more than the most
  in its range (12 from level 401 on, the most there can be), marked ◆.
- Daily Puzzle: 366 puzzles of 10 letters, the same for everyone each day,
  with streaks.
- Daily Puzzle calendar: play any day from January 1 of this year to today.
  Only today's counts toward the streak.
- Level Select grouped by letter count, with best stars. Options → Unlock all
  levels opens them all (and can lock them again): Play still goes on from
  where the player was, and a level that's been beaten stays open.
- `/solutions/`: every level shown solved (not linked from the game), and
  `solutions/words.html`: answer words ranked by how many puzzles use them
  (count and %, levels / Daily Puzzles / both, any of 9 level ranges, by
  length), each with links to its puzzles. The same ranking in the terminal:
  `tools/answer-words.mjs` (ranges, length, one word's puzzles, CSV).
- Level tools: `generate-levels.mjs --reroll` rebuilds chosen levels, or just
  enough to bring every answer down to `--max-uses N` levels (`--max-uses` also
  limits new packs); `tools/similar-levels.mjs` lists near-duplicate levels
  (most answers shared, or letters one apart).

## Stars, hints and rewards

- Up to 12 stars per level, set by finishing time (tiers scale with the level's
  size; Daily Puzzles have their own). Each hint or rocket takes a star off.
- A brand-new player starts with 5 free hints and 2 rockets
  (`CONFIG.STARTER_*`), given once.
- Hints show one letter. Free hints (from bonus points and light bulbs) are used
  first and cost no stars. Points per free hint: 10 until the player reaches
  level 15, then 25 on every level; always 25 on Daily Puzzles. Bonus words are 1 point (¼ with 3 letters,
  ½ on replays of won puzzles).
- Light bulbs: from level 15 and on every Daily Puzzle, one word gives a free
  hint when found by the player; puzzles with 9+ words have a second.
- Rockets: show the first letter of half the words, or all with Mega Rockets.
  They're won from rocket squares on long words, bought for 10 free hints, and
  carried into replays for 5 free hints. Replays can give duds, repaired for 5
  free hints.

## Themes, tokens and perks

- 107 themes: 32 light, 30 semi-dark, 27 dark and 18 special, with their own
  animated backgrounds and win effects (`js/themes.js`, `js/backgrounds*.js`);
  High contrast, Monochrome and Color-safe have none, to keep the game clear.
  Most are moving scenes (Daylight: a raccoon and a skunk flying kites above the clouds;
  Sage: a honeycomb with bees); Neon Yellow's is a pinball table that plays by
  itself. Airmail is brown paper, envelopes and stamps whose pictures move (win:
  they leap out), Prehistoric two long-necked dinosaurs and a nest (win: the eggs
  hatch), and Sonata the inside of a piano that plays the start of a Bach prelude,
  without sound (win: a mouse runs up the keys): `js/backgrounds-bright.js`.
  Three are
  rooms (`js/backgrounds-rooms.js`): Tavern (a hearth, a sleeping cat; win: the
  mugs on the table jump up and clink by themselves, two twenty-sided dice come
  down on 20, the fish on the wall sings and fireworks go off outside), Theater
  (velvet, gold boxes full of animals, a lion conductor; win: the curtain opens
  on a painted sea and roses fall) and Potion Shop (glowing bottles, a cauldron;
  win: it boils over and corks pop). Three more are seen close to
  (`js/backgrounds-cozy.js`):
  Burrow (a hillside cut open, animals at home in lamplit rooms, ants in the
  tunnels; win: acorns roll down to the store and moles pop up), Needlework
  (flowers, birds and hares sewn on cloth, and a needle that sews in one flower
  after another; win: reels of thread roll across and the birds fly off) and
  Shortwave (an old radio with glowing valves and a cat asleep on it, tuning
  from station to station, a lamp that says LETTERSPHERE in Morse code; win: it
  finds our station, and signals leap from city to city on a map of the world).
  Museum (a T. rex skeleton that only moves while the guard's flashlight is off
  it; the guard is a badger, and the portraits are two foxes, a hound, a goat and
  a sheep; win: it dances and the portraits clap) and Embroidery (silk
  flowers and birds on black cloth, and a needle that sews; win: a peacock is
  sewn and fans its tail) have files of their own (`js/backgrounds-museum.js`,
  `js/backgrounds-embroidery.js`), and so do the last four, each with
  LETTERSPHERE somewhere in it: Pharaoh (a tomb by torchlight whose wall
  paintings move: boats, a procession, a lion that plays a board game; win: the
  signs turn to gold and a winged scarab rises with the sun;
  `js/backgrounds-pharaoh.js`), Blanket Fort (quilts and fairy lights, and a
  flashlight's circle on a sheet where hands make the shadows of five animals;
  win: the shadows break loose and chase each other; `js/backgrounds-fort.js`),
  Haunted (a crooked old mansion by moonlight, friendly ghosts, a light that
  comes on in one window after another; win: every window lights up and couples
  of ghosts waltz round the house; `js/backgrounds-haunted.js`) and Lava Lamp
  (wax that rises, merges and splits, one big lamp on a phone and a row of them on
  wide screens; win: the lamp overheats and the blobs burst into hundreds of
  little ones; `js/backgrounds-lava.js`). Night Walk is a road at night in pixel art, seen
  from a small bridge with concrete guard rails: it bends off into misty woods, under a
  street lamp that flickers now and then, with clouds crossing the moon, fireflies, and a
  deer that looks round and grazes (win: a car comes round the bend, its headlights sweep
  over the trees, the rails and the road, the deer bounds off and comes back, and hundreds
  of fireflies go up). It's painted off the game's thread and played on one small canvas
  (`js/night-walk.js`, `js/backgrounds-night-walk.js`).
  Two light ones are painted in pixel art the same way. Seaside Station is the platform of
  a tiny station right beside the sea at midday: big clouds drift, the water glitters, gulls
  sit on the wall and glide by, the grass sways and a cat sleeps on the bench (win: a little
  train of two cars comes out of the tunnel, opens its doors for a moment and goes on past
  us, while the gulls scatter and the cat looks up; `js/station.js`,
  `js/backgrounds-station.js`). After the Rain is a country road whose puddles, wet surface
  and flooded rice fields mirror the sky, the power lines and all that moves: drops still
  fall from the wires and send rings over the water, and a heron stands in the field (win:
  the clouds open, a rainbow comes out, in the puddles too, and a fox in a yellow raincoat
  cycles through them; `js/after-rain.js`, `js/backgrounds-after-rain.js`).
  Alleycat is painted this way too: a narrow alley on a rainy night, between a pink and a
  green neon sign, with a fish shop still open at its end and all of it mirrored in the wet
  stones. Rain falls, steam comes out of a drain, washing hangs over the street, and nine
  cats sit, sleep, look out of a box and walk along a line in front of the moon (win: a big
  neon cat on a roof stutters, lights up and winks, windows come on, and neon fish and
  hearts swim out of it and down the alley, where the cats sit up and paw at them;
  `js/alley.js`, `js/alley-cats.js`, `js/backgrounds-alley.js`).
  Three semi-dark ones in pixel art each keep to one color and its shades. Sky Harbor
  (indigo) is a pier over a sea of clouds just after sunset: islands float there with a town, a
  lighthouse and a windmill on them, airships come and go, and a fox, a rabbit and a
  hedgehog watch them (win: every lamp comes on, and a whole fleet rises out of the clouds,
  its balloons glowing, and sets off; `js/sky-harbor.js`, `js/airships.js`,
  `js/sky-folk.js`, `js/backgrounds-sky-harbor.js`). After Hours (turquoise) is a hotel's
  pool at dusk that the animals have to themselves: an otter asleep on a doughnut, a
  crocodile reading on an air bed, a giraffe, a capybara, ducks, a penguin for a lifeguard,
  and a hippo up on the diving board; each dot of the water is worked out from how the
  ripples bend what's under it (win: the hippo jumps, the waves toss everybody about, the
  lamps turn violet and rose, and it comes up with the ducks on its head;
  `js/after-hours.js`, `js/pool-guests.js`, `js/backgrounds-after-hours.js`). Silk Yard
  (fuchsia) is a dyer's yard at sunset, where lengths of silk hang from bamboo poles before
  a gate with the sun in it: each dot of them is worked out from how the light goes through
  their folds, a young elephant behind one is a shadow on it (and looks round its edge now
  and then), a cat walks along a pole, and a goat chews on a corner (win: a gust blows all
  the silk up, the sun shines in, and the elephant blows clouds of bright powder;
  `js/silk.js`, `js/silk-cloth.js`, `js/silk-folk.js`, `js/backgrounds-silk-yard.js`).
  Three are aboard one big wooden ship
  (`js/backgrounds-ship.js`): Starboard Serenity (the deck by day, swells rolling by
  and an island whose treetops sway; win: the sail fills and dolphins leap),
  Portbound (the helm at dusk, a harbor ahead whose windows come on, and on a phone
  the ship's wheel goes round the letter wheel; win: the wheel spins and stars join up
  into a compass) and Chart Table (a map by lantern light below deck; win: the quill
  draws a course and the little ship sails off the map).
  Kayak is seen from the seat of a wooden kayak on a lake at first light: a rod with
  its line out, loons, fish deep down, and a bear by its tent on a sand bar (win: a
  trout leaps on the line and the sun comes up; `js/backgrounds-kayak.js`).
  Two face each other across a road (`js/backgrounds-roadside.js`): Diner (animals on the
  stools at sundown, a bear who tosses pancakes, and a jukebox whose record is right behind
  the letter wheel; win: the jukebox throws out its records and everybody spins round on
  their stool) and Drive-In (a silent cartoon on the big screen, seen over old cars full of
  animals from our own car, with a pair of D20s on its mirror; win: the cartoon's rocket flies
  out of the screen and loops over the cars, and our own dials swing round). Balloons is a ride
  at sunrise, with animals in the other baskets and patchwork fields below (win: our burner
  roars, every balloon lights up and dozens more rise; `js/backgrounds-balloons.js`). Pop-Up
  Book is a book on a desk whose page turns every 13 seconds: a sea, a wood and mountains fold
  up out of cut paper (win: its pages fly over, and out comes a giant paper tree with letters
  on its leaves, and paper birds; `js/backgrounds-popup.js`). Bakery is a cake shop's window:
  bread steams on the shelves, a sparrow pecks at crumbs, and a mouse pipes rosettes round the
  big cake behind the letter wheel (win: its layers pile up into a tall, wobbly tower while
  sprinkles rain; `js/backgrounds-bakery.js`).
  Five light ones have the colours of gems (`css/backgrounds-gems.css` and a `js/backgrounds-*.js` each).
  Three of those are in pixel art: Sky Whales (amethyst: a whale and her calf swim over a sea of clouds, past
  islands with a windmill and a cottage, and two rabbits in scarves watch; win: both dive, and leap
  out of the clouds close by; `js/sky-whales.js`, `js/whale.js`), Tea Hills (peridot: red pandas
  pick tea in the morning mist, and a little train crosses a viaduct; win: the mist lifts, and they throw
  their leaves in the air; `js/tea-hills.js`, `js/red-panda.js`) and Frosted Window (opal: a snowy garden with two
  cardinals that sing to each other, seen through ferns of ice; win: frost covers the
  glass and melts, and a flock of cardinals flies by; `js/frosted.js`, `js/cardinals.js`). Bamboo (peridot) is painted
  with brush and ink: a panda who munches, a cub on a stalk, another on its back, and a bamboo fountain that
  tips over (win: a gust bends the whole grove, the cubs roll down the hill and their mother laughs;
  `js/bamboo.js`, `js/ink.js`). Nautilus (opal) is the inside of a shell whose chambers go round the letter wheel,
  and the colours of mother-of-pearl flow over it (win: a shimmer runs along the spiral with a stream of pearls
  behind it; `js/nautilus.js`). In Nautilus and Frosted Window the letters of a found word are on squares of opal.
  A new background fades in a moment after the theme changes.
  Locked themes can be tried before unlocking.
- Special themes also change how the squares and wheel look
  (`css/themes-special.css`). Free: High contrast, Monochrome, Color-safe
  (blue/orange plus patterns, for colour-blind players), Night Red (dim red on
  black, for playing in the dark: its background, a camp under the stars, keeps
  still, and its win is dim too), Castle and Treasure (below), Neon (a sports car
  on the road to the sunset). Token: Neon Blue (a city by the water; win: a carp of
  light swims over it), Neon Orange (a concert; win: the bass drops), Neon Yellow
  (the pinball table), Newspaper (a printed crossword grid, and engravings that
  move), Blueprint (dashed outlines, and a rocket that's built and flies off at a
  win), Prism (each word its own colour, in a sunny room of crystals), Winter Lights
  (snow on the squares, lights round the wheel, a penguin and a cat skating, and a
  village whose lights come on at a win), Mardi Gras (squares of coloured glass, beads
  round the wheel, and a night parade between wrought-iron balconies: a band of
  animals, and a pelican king on his float; win: he flies up and shakes beads and coins out of his bill, and the
  band plays: `js/backgrounds-mardi-gras.js`), Emerald Jig (for St. Patrick's Day: clover on the empty
  squares, words in green, ivory and orange enamel with gold frames and shamrocks that
  come up on them, a gold braid round the wheel, and a green coast with a rainbow, five
  animals that dance in a line and four who play for them on a wall; win: a gosling, a
  lamb and a fox cub slide down the rainbow into the pot of gold:
  `js/backgrounds-emerald-jig.js`), Bluegrass (patches of cloth on wooden boards, the
  wheel a banjo, and an opossum, a raccoon, a skunk and an armadillo who play on an open-air stage
  by a country restaurant; win: they play twice as fast, the opossum hanging from the beam by his
  tail and the armadillo rolling across the stage: `js/backgrounds-bluegrass.js`),
  Valentine (squares are paper cups that each word
  fills with chocolates, in gold foil for a hint, and the wheel lies on a lace doily; a river at sundown with
  two cats on a bridge, otters, swans and roses; win: a barn owl dressed as Cupid shoots an arrow that draws a
  heart in stars, and lanterns rise off the river: `js/backgrounds-valentine.js`).
- Castle and Treasure (free) look like an old computer game: 3D scenes in big
  pixels (a castle by day with a windmill, sheep, ducks and waving flags; a dragon
  asleep on its gold, and a mouse that runs off with a coin now and then), with
  every page in cut stone and pixel lettering
  (`css/themes-retro.css`). Their wins: the gate opens and fireworks go up
  behind the castle; the dragon wakes and breathes fire while coins rain down.
  The scenes are painted once, off the game's thread, and played on one small
  canvas (`js/pixel-stage.js`, `js/backgrounds-retro.js`, `js/retro-scenes.js`, `js/lowpoly.js`).
- The Gallery (a button at the top of the Themes card in Themes & Perks, in every
  version; `/gallery/` on the website, kept out of search): a page to pick a
  theme, then the theme's whole moving background (a tap plays its win; taps
  while it plays do nothing) over a grid of everything in it. Each thing opens
  to fill the window, with arrows, swipes
  and arrow keys to the next one. Every theme that has a scene is there: 32 light,
  30 semi-dark, 27 dark and 15 special (all but High contrast, Monochrome and
  Color-safe, whose pages have only their cards). Under Extras, last, are themes that aren't in the game (`EXTRAS` in
  `js/themes.js`): Codebreaker, a cipher machine at work (win: its wheels stop at
  stars and tape flies out). Cosmos and Rainy Window also have their older scene there, as
  "Classic", and Seaside the beach things that aren't in its scene. Castle's and
  Treasure's things are 3D models that turn round. Below the things are the
  theme's cards from Atmospheric Solitaire (every theme but Codebreaker and the eight that have no deck there yet:
  `WITHOUT_CARDS` in `js/themes.js`): the back,
  the ace, the jack, the queen and the king. In the big view, a tap or the four
  buttons change the suit, and all of that theme's cards follow.
  Each theme is a JS and a CSS file of its own (`gallery/themes/`), and one for its
  cards (`gallery/cards/`), loaded when it's opened, that anyone can copy into a
  project of theirs; links at the bottom of its page download them, on the website only. In the apps it opens in a frame
  over the game, which is still there on the way back.
- In-app purchases in the store apps only (`js/purchases.js`,
  `docs/in-app-purchases.md`): a Shop card at the top of Themes & Perks with Unlock
  Everything (one-time, every token theme and perk), a Hint Pack (200 free
  hints + 20 rockets) and a Mega Hint Pack (500 + 50), and Restore
  purchases. Each has its own picture and chips saying what it gives; the
  bigger pack's "+25% BONUS!" is worked out from the store's prices ("Best
  value" marks the cheapest per hint if there's no such bonus). A
  Shop button among a level's stats opens it; with no free hints left it
  grows a little and glows, and its bag turns once every 30 seconds. A "More
  free hints" bubble hangs under it while it glows, filled in the glow's
  colour; where it would cover squares of the crossword it's see-through
  with a glowing outline and fades away after 5 seconds, and it's back each
  time the free hints run out. It steps aside while a word is spelled. The
  first hint of a play session that would cost a star asks first (Continue,
  Shop, Cancel; a tap outside cancels). With
  Unlock Everything, the Special Tokens card says tokens aren't needed, and
  Golden Letters and Neon Everywhere start switched off (the others start on). The
  Google Play
  .aab is built with them and without the donation links; the website and the
  GitHub APK keep the links. Not tried in a real store yet.
- Special tokens: 149 earned at level milestones up to 2000, quickest up to
  level 80 (`TOKEN_LEVELS`).
  82 themes cost 1 token each. Refund all tokens. Tokens survive Reset.
- Perks (`PERKS` in `js/unlocks.js`): Theme Shuffle (free, on by default: a new
  token theme every 2 levels and each day, with group filters: Light,
  Semi-dark, Dark, Neon, Special; the free Neon takes its turn in the Neon
  group; the first time through, Special themes wait until level 23), Double Free
  Hints, Streak Shield, Lucky Bulbs, Mega Rockets, Bonus Word Finder, Best-Time
  Pacer (on a level already beaten, the timer's chip also shows the time to
  beat, then how far ahead (−0:07) or behind (+0:04) the fastest run this
  attempt is, word for word; a tap says it in words, and the win card says how
  much faster or slower; every fastest run's word times are kept, perk or
  not: `Pace` in `js/progress.js`), Second Pet and Third Pet (1 token each: one
  more pet out at once; Third Pet can't be unlocked before Second Pet), Swipe
  Trails (a swipe leaves little pieces on the wheel that suit the theme: 41 looks shared by the 107 themes, such as
  bubbles on the sea themes, embers on the fire ones, stars on the night
  skies, leaves, petals, snow, confetti, cogs, little envelopes, notes of
  music, stitches that lie along the swipe, beads threaded on it, hearts, hieroglyphs,
  popcorn, little ghosts, balloons, sprinkles, a row of ducklings, airships, puffs of powder;
  drawn on a canvas over the wheel, thinner when frames come late, off with Reduce motion:
  `js/trails.js`), Golden
  Letters (the wheel's letters in glowing gold, in Art Deco lettering of fine
  parallel lines: `css/fonts/`), Neon Everywhere (the Neon themes' glow in any
  theme's own colours, round the line of a swipe too).
- A small playing card beside the menu's **?** sways: the back of Atmospheric Solitaire's
  deck for the theme that's on (`gallery/cards/`). It opens atmos.cards, with Danny's
  other games (`js/menu-card.js`), and isn't in the store apps yet. It's under the **?**
  where "Switch to English" or the logo is beside it, and never over the logo or a pet.
- Menu pills: total stars (opens Scores), tokens (opens Themes & Perks) and
  the Star Rank (opens Your Sky; just its badge where the name wouldn't fit).
- Debug mode: code 8675309 in the Player ID box gives 1000 test tokens. In
  it, a failed Play Games sign-in also shows the service's error and the
  keys the app is signed with.
- Pet debug mode: code 937 there gives every pet with every accessory and
  trick (`petsDebug`, apart from the player's own, which come back when it's
  turned off; wins meanwhile still count). Either mode can be on without the
  other, and a code typed again undoes only its own.

## Scores, stats and achievements

- Scores page: every level 1–2000 with its online Top 25 and the player's own
  rank (ranked by stars, then fewest hints, free ones too, then time); Today / This week / All time; device scores when offline; ↑ back to top.
- Stars leaderboard: total stars on numbered levels, with each player's
  highest level, 25 at a time up to 500th, own place always shown.
- Daily Scores: a page per year with each day's leaderboard and Play/Replay.
- Star Ranks (`js/ranks.js`): 13 ranks for the highest star total a player has
  had, at 50, 150, 300, 600, 1,000, 1,337, 2,000, 3,500, 5,000, 7,500, 10,000,
  15,000 and 20,000 stars (Spark to Universe), with badges in wax, bronze,
  silver, gold and crystal. Decoration only: no score, place, hint or rocket
  changes, and not a theme or perk (tokens and Unlock Everything don't touch
  it). A rank shows as: a badge beside the name on every leaderboard, seen by
  other players (the server sends each listed player's star total); a seal
  stamped on the win card (a tap says how far the next rank is) and a "New
  rank" note on the win that earns one; the rank at the end of shared results;
  and a look for the menu's star pill (a ring, then a breathing star,
  sparkles, a glow, and a circling comet). A rank reached away from a win
  (ranks are new, or a save was loaded) gets a card on the menu, once.
  Kept through Reset and in backups; an older save never lowers it.
- Your Sky (`js/sky.js`, from the menu's rank pill): each rank has a
  constellation, drawn one line at a time as stars are earned, so the next
  line is always close; new lines draw themselves in when the page is opened.
  A finished picture shows the day it was finished (worked out from the
  player's scores for stars earned before ranks existed).
- Pets (`js/pets.js`): 15 animals found by winning, one for each kind of place
  the themes show: octopus (sea), penguin (ice), hedgehog (woods), rabbit
  (garden), turtle (pond), snail (rain), snake (desert), dragon (fire), bat
  (caves), owl (night), mouse (town), parrot (bright lights), otter (the water's
  edge), skunk (sweet smells), goat (the farm). A win can find the pet of the
  theme showing; in High contrast, Monochrome, Color-safe and Night Red, any of
  them. Company only: no hints, rockets, points or stars, and nothing about them
  can be bought.
  - Chance by the win's stars: 3% (under 7), 5% (7–9), 7% (10–11), 10% (12),
    and 5% more of that for each Star Rank (16.5% at the top). After 24 wins in
    a row with none, the next always finds one. A replay counts if it beats the
    player's best stars; if not it has a 0.5% chance with 7 stars or more, else
    none, and isn't counted.
  - A new pet gets a card (over the win card, or on the menu) and comes along if
    there's room.
  - Hearts: every counted win gives 1 to each pet that's out, and a pet found
    again gets 5. Friendship from before hearts counts as 5 for each time found
    again. What a pet earns: its hat at 5, a trick at 15, its glasses at 30, a
    trick at 45, its scarf at 60, its best trick at 85 and a special item to ride
    at 100 (`CONFIG.PET_REWARDS`). It puts a new thing straight on if it has
    nothing of that kind. The win card shows the pet with its new thing on either
    way, and a dot on the menu's Pets button and "New" on the pages lead to it.
  - Hats, glasses, scarves and special items (15 of each: `js/pet-wear.js`,
    `js/pet-rides.js`) can be used by every pet once one has earned them. The 45
    tricks (`js/pet-tricks.js`) are each pet's own: the parrot says the last word
    found and the goat eats it, the snake spells WOW, the penguin builds an
    igloo...
  - Each pet's page (tap it on the Pets page): the pet, its hearts and the way to
    the next thing, everything to wear and ride (shadows for what isn't earned
    yet, saying who earns it), its tricks to see again, and the themes it lives
    in.
  - One is out at a time, three with the Second Pet and Third Pet perks. In a
    puzzle they stand on letter squares with nothing above them, never over a
    letter, and hop to others now and then; on the menu they stand on the
    game's name. Each breathes, blinks and fidgets, and has 4 tricks from the
    start, played in a shuffled order with the ones it learns and its ride (the
    widest, like the goat's mountain, only on words with room for them); a tap
    gets a trick and a heart, and a win gets a ride, or two jumps.
    With Reduce motion they hold still.
  - In the themes with only a few colours, pets wear those (`js/pet-colours.js`):
    black, yellow and white with a white outline in High contrast, greys in
    Monochrome and Newspaper, blue, orange and grey in Color-safe, dim reds with a
    dim outline in Night Red.
  - Pets page (from the menu): every pet with its hearts, the ones not found yet
    as shadows with the themes they live in; "Take along" chooses who's out.
  - Kept through Reset, in backups and cloud saves; an older save never loses
    one, or its hearts. The drawings are Google's Noto Emoji, taken apart to move
    (`tools/pet-art.mjs`), loaded only once a pet is shown.
- Scores played offline are sent once back online, dated when they were played
  (`js/leaderboard.js`).
- Share results (win card and Scores): "Lettersphere #212 · ★11 · 1:43".
- Stats page: totals across all play (stars, levels, times, words, hints,
  rockets…).
- Global Stats: everyone's play, for Today / This week / This month / All time,
  plus Theme Stats: each picked theme's share, and a Theme Shuffle row for
  games played with it on (themes it showed aren't counted as picked).
- 42 achievements with dates and progress bars, announced on the win card
  (`js/achievements.js`): levels and challenge levels beaten, stars, 12-star
  puzzles, puzzles without a hint, Daily Puzzles and streaks, bonus words,
  20% of a puzzle's bonus words (Clean Sweep), different words found (Wordsmith
  counts these, the Dictionary's number), light bulbs, rockets, time played and themes unlocked.

## Dictionary and definitions

- About 457,000 words from Wiktionary, filtered for offensive, sexual, suicide,
  illegal-drug, technical, obscure and dialect words (`tools/*_filter.py`,
  `tools/dictionary-remove.txt`). Slang and jargon are bonus-only. Countries,
  their adjectives and peoples are bonus words (`tools/proper-words.txt`).
- About 1,300 names from fantasy and sci-fi (races, creatures, items, spells:
  chocobo, tabaxi, wookiee) and a few short forms (org, evo) are bonus words,
  with meanings of our own (`tools/dictionary-add.txt`). No characters or places.
- Definitions for every word (up to two short senses, CC BY-SA), Wiktionary link.
- Under "plural of X", "past tense of X", "alternative spelling of X" and the like, the card shows what X
  means too. That normal meaning comes before odd ones ("dogs": plural of dog,
  not slang for feet).
- Dictionary page: search, filter by length, all words or found words only.
- Offline dictionary (website): Options saves every definition on the device
  and offers updates (`js/offline-dictionary.js`). The apps have them built in.

## Progress and saving

- Everything saves on the device as it happens.
- Saves through Google Play Games, in the Google Play build only
  (`js/game-saves.js`, `native/android/`, `docs/game-saves.md`): progress is
  also kept in the player's Google account, and a new phone on that account
  offers to load it, with no code. Options says so, with Sign in if needed.
- Cloud save (on by default): automatic, a private cloud code to move devices,
  and an older device can't overwrite newer progress (`js/cloud.js`, `api/cloud.php`).
  Switched off, the online copy is taken down and the server keeps it 30 days
  as a backup file (player's name, date and time), then deletes it
  (`api/cloud-saves.php`).
- Backup: export, share and import a `.json` file.
- The game can be open in two tabs: neither loses what was done in the other.
  Where the browser won't save anything, or has no room left, the game plays on
  and says so (`js/storage.js`).
- Player ID: 10 digits, can be typed in to use the same ID across devices.
- Reset everything (keeps settings, player ID, tokens, Star Ranks, pets, free hints and rockets).

## Options and accessibility

- Language: English, Español, Filipino and Tiếng Việt; defaults to the device's
  language. The puzzles and the words' meanings are always in English. In any
  language but English, a "Switch to English" button on the menu (beside the
  ?) goes back to English in one tap.
- Reduce motion, Left-handed layout, Big letters, Nudges, Vibration.
- Sound switch (the audio itself is waiting to be switched on: see below).
- Daily Puzzle reminder notification at a chosen time (Android app).
- Check for updates, and check when the app starts (Android and desktop apps).
  The Google Play build asks Google Play, and updates in place.
- Player name with a word filter (English + Spanish, leetspeak-aware, real
  names allowed, and the words removed from the dictionary), shown on the
  leaderboards.
- Feedback: "Send feedback" in Options (a problem, an idea or something else), and
  "Report this word" or "Report this clue" on a word's card, with a reason and room to
  write. It goes to the moderation page with the game's version and the kind of device.
  Written offline, it's sent later; what's typed isn't lost when the card is closed
  (`js/feedback.js`).
- Support links: PayPal, Cash App, Ko-fi, GitHub Sponsors (not in the store
  apps). Links to GitHub and dannyhand.us at the bottom of Options; the store apps
  say "by Danny Hand" there instead (and in Help), as both pages have donation links. Privacy page
  (`privacy/`; without those two links when a store app opens it: `?store`).
- How to play page (`how-to-play/`, website only): rules, tips and questions
  in plain HTML, for new players and search engines; linked from the Options
  footer and in the sitemap.
- Words can be read in every theme: quiet ones, links and what's switched off get
  a colour worked out from the theme's own (`textColours` in `js/themes.js`), and
  those right on a background get a soft veil behind them (`css/backgrounds.css`).
- On the menu, the logo and the game's name stand in a soft glow of the theme's own colour,
  and the logo and the buttons have a thin outline, so that no scene hides them.
- Layout fits every screen: phones from 280 px wide, landscape, tablets,
  desktops, foldables, split screen.
- Text keeps the game's sizes whatever the phone's text size setting (Android
  app and browsers), so it can't overflow; when Chrome zooms the whole page
  instead, everything still fits down to 256 px wide.

## Help and text

- Help page with topic chips (Basics, Game Board, Stars, Free hints, Light
  bulbs, Rockets, Daily Puzzle, Tokens & perks, Pets, More), opened with **?**. It
  pulses until first opened. Numbers come from `CONFIG`.
- All game text in `js/i18n/en-US.js`, with translations into Spanish (`es.js`),
  Filipino (`fil.js`) and Vietnamese (`vi.js`), and `tools/check-translations.mjs`.
  The names of the things in the Gallery are in the themes' own files (English and
  Spanish) and in `gallery/names/`.

## Events

- Set on the moderation page: dates, message, corner icon, and a gift of free
  hints and rockets, with a preview. Shown once per player ID, given before
  it shows (`js/events.js`).
- The gift on the card is a wrapped box that hops until it's tapped. Opened,
  the lid flies off with confetti and what was inside rises out: a light bulb
  for free hints, a rocket for rockets.
- While on, an event can double free hints and rockets won, halve rocket and
  repair prices, give a theme for good, or a free theme of the player's choice
  (`js/boosts.js`). The card lists what lasts only for the event first, with
  "Until the end of..." under it; the themes kept for good come after that,
  below a line.

## Server

- One leaderboard shared by lettersphere.net, dannyhand.us/lettersphere and the
  app: PHP + SQLite (`api/leaderboard.php`). Player IDs are stored hashed.
- Cheat check (too fast, too many stars, no such level, star totals for more
  levels than there are), rejected scores kept 30 days.
- Rate limits per address (an IPv6 address counts as its /64 network) on
  scores, claims, name changes, feedback, cloud saves and loads, and
  moderation sign-in.
- Security headers from `.htaccess`: the game's pages run only the game's own
  scripts (Content-Security-Policy), and the moderation page can't be framed.
- Database updates run themselves and copy the database first. Nightly
  backups (README).
- The server's own copy of Wiktionary for definitions of added words
  (`tools/build-server-definitions.py`).

## Moderation page (`admin/`)

- Password sign-in with lockout after wrong tries.
- Players: search by name or player ID; see what they last played on (an app or the
  website), scores, plays and rejected scores; rename to Player (the name stays
  blocked), hide from boards, delete scores, delete player.
- Feedback: players' messages, and the words and clues they reported (all the reports of
  a word together, with its meaning and where it's an answer). The tab has the number
  that's waiting. Done, Delete, or take the word out of the game right there; search by
  text, word, name or player ID. What's done is kept a year.
- Rejected scores, and a log of every sign-in and action.
- Words: remove words from or add words to the game, survive updates,
  import/export comma-separated lists, multi-select removal, definitions looked
  up automatically or typed in.
- Events: add, edit, delete, preview.
- Saves: find a player's cloud save by their name and download it as a backup
  file (for a player who lost their progress); saves switched off in the last
  30 days are listed too; delete either kind (a deletion request). Exports and
  deletions go in the log.

## Platforms

- Website as an installable PWA that works offline, with link previews
  (`sw.js`, `manifest.webmanifest`).
- New versions show as soon as the website is opened. A tab that stays open looks for one
  when the player comes back to it, and starts it on the main menu.
- Search: every copy names lettersphere.net as the original (canonical link);
  structured data, `robots.txt` and `sitemap.xml`; the beta, solutions, Gallery
  and moderation pages are kept out of search. dannyhand.us/lettersphere/
  and www.lettersphere.net redirect to lettersphere.net.
- Android app (Capacitor 8) with everything bundled, Back button handling and
  status bar colours (`js/native.js`).
- Desktop apps for Windows, macOS and Linux (Tauri / Rust, `desktop/`): the
  same files with everything bundled, so they play offline; installers and
  portable zips. Links open in the browser, Export backup asks where to save,
  F11 is full screen; donation links, no shop.
- Release workflow: tagged releases build the web zip, APK, AAB and the
  desktop apps, after level, translation and Gallery checks.

## Waiting or planned (not built yet)

- Game Center saves on iOS: the plugin is written (`native/ios/`) for a future
  iOS app.
- Audio: `FEATURES.audio` is off until sound files are added (`audio/README.md`).
- An iOS (App Store) version, bundled the same way as Android.
- The menu's playing card in the Google Play version: once Atmospheric Solitaire is on
  Google Play, it links to its page there (`CONFIG.GAMES_URL_STORE`).
- Mardi Gras is February 9 in 2027, Valentine's Day February 14, and St. Patrick's Day (Emerald Jig)
  March 17: their themes could be an event's gift then.
- Rare pets, a second one for each home (jellyfish, seal, raccoon, butterfly,
  crocodile, duck, camel, phoenix, spider, alien, black cat, peacock; none picked
  yet for the otter's, skunk's and goat's homes).
