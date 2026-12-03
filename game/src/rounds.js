// The round maker: six rounds, each a brass weight to balance, a gilded letter and a blotted one.
// Every weight is built from everyday words, so each round is known to be solvable.
import { COMMON_WORDS } from './common-words.js';
import { weighWord } from './letter-weights.js';
import { pick, seededRandom } from './rng.js';

export const ROUND_COUNT = 6;
export const WORDS_PER_ROUND = 3;

const GILDED_CHOICES = ['A', 'E', 'R', 'T', 'S', 'N', 'L', 'O', 'M', 'H', 'K', 'W'];
const BLOTTED_EARLY = ['B', 'C', 'D', 'F', 'G', 'P', 'Y', 'U', 'H'];
const BLOTTED_LATE = ['E', 'A', 'O', 'I', 'S', 'T', 'R'];
/** The brass weight's range in each round: the game grows heavier as it goes. */
const TARGET_RANGES = [[12, 18], [15, 22], [18, 26], [22, 30], [25, 34], [28, 40]];

/** Every common word the round allows, with its weight under the round's letters. */
function weighedWords(mods) {
  return COMMON_WORDS.filter((w) => !w.toUpperCase().includes(mods.blotted))
    .map((w) => ({ word: w.toUpperCase(), weight: weighWord(w, mods).total }));
}

/** One round: its modifiers, its brass weight and two known answers (two words, and one word when one exists). */
export function makeRound(random, index) {
  const gilded = pick(random, GILDED_CHOICES);
  let blotted = pick(random, index < 3 ? BLOTTED_EARLY : BLOTTED_LATE);
  while (blotted === gilded) blotted = pick(random, BLOTTED_LATE);
  const mods = { gilded, blotted };
  const words = weighedWords(mods);
  const [low, high] = TARGET_RANGES[index];
  for (let tries = 0; tries < 2000; tries += 1) {
    const a = pick(random, words);
    const b = pick(random, words);
    const target = a.weight + b.weight;
    if (a.word === b.word || target < low || target > high) continue;
    const single = words.filter((w) => w.weight === target).map((w) => w.word);
    return { index, mods, target, pair: [a.word, b.word], single: single.length ? pick(random, single) : null };
  }
  const [a, b] = words;
  return { index, mods, target: a.weight + b.weight, pair: [a.word, b.word], single: null };
}

/** The six rounds a seed deals. */
export function dealRounds(seed) {
  const random = seededRandom(seed);
  return Array.from({ length: ROUND_COUNT }, (_, index) => makeRound(random, index));
}
