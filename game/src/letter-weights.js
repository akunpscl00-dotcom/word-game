// Heavy Ink's one rule of physics: a capital letter weighs as many lines as it takes to draw it.
// Straight lines and curves each count as one line. I is a single stroke, E takes four.

/** Lines needed to draw each capital letter, A to Z. */
export const LETTER_LINES = Object.freeze({
  A: 3, B: 3, C: 1, D: 2, E: 4, F: 3, G: 2, H: 3, I: 1, J: 1, K: 3, L: 2, M: 4,
  N: 3, O: 1, P: 2, Q: 2, R: 3, S: 1, T: 2, U: 1, V: 2, W: 4, X: 2, Y: 3, Z: 3,
});

export const ALPHABET = Object.keys(LETTER_LINES);

/**
 * The weight of one letter in a round: its line count, doubled when it is the round's gilded letter.
 * @param {string} letter one capital letter
 * @param {{gilded: string}} mods the round's modifiers
 */
export function letterWeight(letter, mods) {
  const base = LETTER_LINES[letter] ?? 0;
  return mods && letter === mods.gilded ? base * 2 : base;
}

/** Total weight of a word in a round, plus each letter's share for the readout. */
export function weighWord(word, mods) {
  const parts = [...word.toUpperCase()].map((letter) => ({ letter, weight: letterWeight(letter, mods) }));
  return { parts, total: parts.reduce((sum, p) => sum + p.weight, 0) };
}

/** "2+1+2 = 5": the sum a player sees under a word. */
export function weightSum(word, mods) {
  const { parts, total } = weighWord(word, mods);
  return `${parts.map((p) => p.weight).join('+')} = ${total}`;
}
