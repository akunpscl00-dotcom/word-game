// Which words count: anything of 3 to 8 letters in the ENABLE word list, which ships with the game.
import { ENABLE_WORDS } from '../vendor/enable-words.min.js';
import { COMMON_WORDS } from './common-words.js';

const DICTIONARY = new Set(ENABLE_WORDS.split(' '));
for (const word of COMMON_WORDS) DICTIONARY.add(word);

export const MIN_LETTERS = 3;
export const MAX_LETTERS = 8;

/** True when `word` (any case) is a real word the game accepts. */
export function isRealWord(word) {
  return DICTIONARY.has(word.toLowerCase());
}

/**
 * Why a word can't go on the pan this round, or null when it can.
 * @param {string} word the typed word, capitals
 * @param {{blotted: string}} mods the round's modifiers
 * @param {Set<string>} used every word already played this game
 */
export function rejectReason(word, mods, used) {
  if (word.length < MIN_LETTERS) return `Too short: words need ${MIN_LETTERS} letters or more`;
  if (mods.blotted && word.includes(mods.blotted)) return `${word} uses the blotted ${mods.blotted}`;
  if (used.has(word)) return `${word} is already on a pan this game`;
  if (!isRealWord(word)) return `${word} isn't in the dictionary`;
  return null;
}
