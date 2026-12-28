// Clues: what the word behind a blank square means, without giving the word
// away (a tap on the square: showClues in js/app.js). The definitions are the ones
// the player sees once the word is found (js/definitions.js), with some words left
// out of them: the word itself, the one it's a form of ("plural of ___"), and
// their relatives, as in "A person who ___, especially one employed in a school"
// for "teacher".
import { Definitions } from './definitions.js';

/** A list of words, written as one text. */
const list = (words) => words.split(' ');

// Words that others start or end with by chance ("the" and "then", "act" and
// "actual"): only left out where they are the word itself.
const COMMON = new Set(
  list(
    'the and for not but nor all any are was has had her his him its our out one own off per she who how can may use ' +
      'used uses using act they them their then than that this thee with when what will into onto over some more most ' +
      'much many each very also only just from been does done did both other under about after before able through'
  )
);

// Relatives that don't look it.
const FAMILIES = [
  'alive life live',
  'bear bore born borne birth',
  'begin began begun',
  'best better good',
  'bought buy',
  'choir choral',
  'clarify clarity clear',
  'dead death dice die dying',
  'deed did do does doing done undo undoes undid undone',
  'drive driven drove',
  'elder eldest old',
  'emperor empire empress',
  'fall fallen fell',
  'flew flies flight flown fly',
  'forget forgot forgotten',
  'gave gift give given',
  'laid lay',
  'lain lay lie lies lying',
  'light lit',
  'lose loss lost',
  'omission omit',
  'paid pay',
  'poem poet poetry',
  'proof prove',
  'sale sell sold',
  'send sent',
  'steal stole stolen theft',
  'strength strong',
  'strike stroke struck',
  'tear tore torn',
  'think thought',
  'third three',
  'win won',
].map((family) => new Set(list(family)));

// Endings that relatives differ in, the longest first.
const ENDINGS = list(
  'ifications ification ications ication ization ations ation itions ition lessness fulness ousness ingly edly iness ' +
    'fully ously ically ments ment ness ions ion ings ing ives ive ists ist isms ism ances ance ences ence ancy ency ' +
    'ants ant ents ent ities ity ables able ibles ible ably ibly ally als al ical ic ics ious ous ful less ish ied ies ' +
    'iers ier iest ers er ors or est ed es s ly y e'
).sort((a, b) => b.length - a.length);

/** What's left of a word without its endings (two of them at most): "teach" for "teachers", "stop" for "stopping". */
function root(word) {
  let w = word;
  for (let i = 0; i < 2; i++) {
    const end = ENDINGS.find((e) => {
      // does it end like this, with enough of a word left without it: a few letters, and a vowel?
      const rest = w.slice(0, -e.length);
      return w.endsWith(e) && rest.length >= (e.length === 1 ? 2 : 3) && /[aeiouy]/.test(rest);
    });
    if (!end) break;
    w = w.slice(0, -end.length);
  }
  return w.replace(/(..)([^aeiou])\2$/, '$1$2').replace(/(..)i$/, '$1');
}

/** Would `word`, read in a clue, give `secret` away: is it the same word, or a relative of it? (Both in lower case.) */
function tells(word, secret) {
  if (word === secret) return true;
  const a = root(word);
  const b = root(secret);
  const alike = Math.min(word.length, secret.length) > 2 && a === b;
  if (alike || FAMILIES.some((family) => family.has(word) && family.has(secret))) return true;
  if (word.length < 3 || secret.length < 3 || COMMON.has(word)) return false;
  // "art" and "artist", "decide" and "decision"
  if (word.startsWith(secret) || secret.startsWith(word)) return true;
  const shorter = Math.min(a.length, b.length);
  let same = 0;
  while (same < shorter && a[same] === b[same]) same++;
  if (same === shorter ? same > 2 : same > 3 && same >= shorter * 0.65) return true;
  // a part of it: "ground" of "underground", "take" of "undertaking", "accept" of "unacceptable"
  const part =
    secret.endsWith(word) || (a.length > 2 && b.endsWith(a)) || (a.length > 3 && secret.includes(a));
  if (word.length > 3 && part) return true;
  // or it's a part of this one: "shipmate" for "mate"
  return secret.length > 3 && (word.endsWith(secret) || (b.length > 3 && a.endsWith(b)));
}

const WORD = /\p{L}+(?:['’]\p{L}+)*/gu;

/** A text with every word that would give one of `secrets` away cut out of it: ['plural of ', null]. */
function cut(text, secrets) {
  const parts = [];
  let from = 0;
  for (const { 0: word, index } of text.matchAll(WORD)) {
    const plain = word.toLowerCase().replace(/['’]s$/, '');
    if (!secrets.some((secret) => tells(plain, secret))) continue;
    parts.push(text.slice(from, index), null);
    from = index + word.length;
  }
  return [...parts, text.slice(from)].filter((part) => part !== '');
}

// Words that say nothing by themselves: "The act of ___", "Something that is ___".
const EMPTY = new Set([
  ...COMMON,
  ...list(
    'a an of to in on at by as or if so is be are it its into without being having no none these those which whose such ' +
      'another every either usually especially often generally typically sometimes something someone somebody anything ' +
      'anyone thing things person people one ones act action activity process state quality condition fact way manner ' +
      'instance result practice sense verb noun degree extent form kind type sort relating pertaining related made make ' +
      'makes making become becomes becoming get gets getting capable tending characterized characterised resembling like ' +
      'see compare said given certain particular various'
  ),
]);

/** How many words of a cut text say something. (tools/claude/clues.mjs asks it too.) */
export const weight = (parts) =>
  (parts.filter(Boolean).join(' ').match(WORD) || []).filter((word) => !EMPTY.has(word.toLowerCase())).length;

/** Verbs that a form could be from: "decide" and "decid" for "deciding", "stop" and "stopp" for "stopped". */
function verbs(form) {
  const [, stem] = /^(.{2,}?)(?:ing|ed|es|s|er|or)$/.exec(form) || [];
  if (!stem) return [];
  return [`${stem}e`, stem, stem.replace(/(.)\1$/, '$1'), stem.replace(/i$/, 'y')];
}

/**
 * The clue to a word: [{ pos: 'noun', parts: ['A person who ', null, …], below: […] }, …], a line for
 * each of its definitions, with null for a word that's left out. `below`: what the word it's a form of
 * means, in lines like these. Null if the word has no definitions.
 */
export async function clueTo(word) {
  const defs = await Definitions.get(word);
  if (!defs) return null;
  const secrets = [word.toLowerCase()];
  /** Leave these words out too (one can be more than a word: "fig leaf"). */
  const hide = (names) => secrets.push(...names.flatMap((name) => name.toLowerCase().split(' ')));

  /** A text without its secrets. For a form of a word, only after "of": "present participle of ___" for "presenting". */
  const parts = ({ text, form }) => {
    const from = form ? text.indexOf(' of ') + 1 : 0;
    const [first, ...rest] = cut(text.slice(from), secrets);
    return first
      ? [text.slice(0, from) + first, ...rest]
      : [text.slice(0, from), first, ...rest].filter((p) => p !== '');
  };

  /** How many words of it still say something. All of them if nothing was left out: "To get." is short, but it's all there. */
  const says = (def) => {
    const left = parts(def);
    return left.includes(null) ? weight(left) : Infinity;
  };

  /** The first of these definitions that says something, if there's one (more than a single word, if possible). */
  const best = (list) => list.find((def) => says(def) > 1) ?? list.find((def) => says(def));

  /** What a word left out of a definition means, or the word it's a form of: [one definition], or []. */
  const meaningOf = async ({ pos, text }) => {
    // ("Not ___." for "unstable": steady, rather than where horses live)
    const describes = pos === 'adverb' || /^not /i.test(text);
    for (const [name] of text.toLowerCase().matchAll(WORD)) {
      if (!secrets.some((secret) => tells(name, secret))) continue;
      const own = (await Definitions.get(name)) || [];
      const forms = [own, ...verbs(name).map((verb) => [{ pos: 'verb', text: `past of ${verb}` }])];
      for (const form of forms) {
        const behind = await Definitions.behind(form, new Set([name]));
        // (behind what's only a guess at its verb, only verbs count)
        const found = behind.at(-1)?.defs.filter((def) => form === own || def.pos === 'verb') ?? own;
        const known = secrets.length;
        hide([name, ...behind.map((base) => base.word)]);
        const good = (describes && best(found.filter((def) => def.pos === 'adjective'))) || best(found);
        if (good) return [good];
        secrets.length = known;
      }
    }
    return [];
  };

  const seen = new Set(secrets);
  const lines = [];
  for (const def of defs) {
    const behind = await Definitions.behind([def], seen);
    // ("Synonym of freeway" is a fine clue to "expressway", as it is)
    if (!/^synonym /i.test(def.text)) hide(behind.map((base) => base.word));
    lines.push({ ...def, form: behind.length > 0, below: behind.flatMap((base) => base.defs) });
  }
  // The main meaning often says next to nothing without the word: "The act of ___." for "payment". Then
  // what the word left out of it means goes under it. Other meanings like that aren't needed.
  for (const group of [lines, ...lines.map((line) => line.below)]) {
    const [main] = group;
    if (main && !main.below?.length && says(main) < 2) main.below = await meaningOf(main);
  }
  /** These lines as they're shown, and the ones under them: the first one, and the others that say something. */
  const shown = (group) =>
    group
      .filter((def, i) => !i || def.below?.length || says(def))
      .map((def) => ({ pos: def.pos, text: def.text, parts: parts(def), below: shown(def.below || []) }));
  return shown(lines);
}
