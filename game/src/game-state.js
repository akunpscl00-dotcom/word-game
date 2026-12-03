// The game's state and every move a player can make. No drawing here: the view reads this state.
import { MAX_LETTERS, rejectReason } from './dictionary.js';
import { weighWord, weightSum } from './letter-weights.js';
import { dealRounds, ROUND_COUNT, WORDS_PER_ROUND } from './rounds.js';
import { LIFT_PENALTY, roundPoints, starsFor } from './scoring.js';

export const SCREEN_HOWTO = 'howto';
export const SCREEN_PLAY = 'play';
export const SCREEN_RESULT = 'result';
export const SCREEN_END = 'end';

/** A fresh game dealt from `seed`, opening on the how-to-play screen. */
export function newGame(seed) {
  return {
    seed,
    rounds: dealRounds(seed),
    roundIndex: 0,
    screen: SCREEN_HOWTO,
    typed: '',
    pan: [],
    lifts: 0,
    used: new Set(),
    message: { text: 'Type a word, then press Enter to drop it on the right pan.', tone: 'hint' },
    attempts: [],
    results: [],
  };
}

export function currentRound(state) {
  return state.rounds[state.roundIndex];
}

/** What the right pan weighs now. */
export function panWeight(state) {
  return state.pan.reduce((sum, item) => sum + item.weight, 0);
}

/** Target minus pan: positive means the pan still needs that much more ink. */
export function gapLeft(state) {
  return currentRound(state).target - panWeight(state);
}

export function startPlaying(state) {
  state.screen = SCREEN_PLAY;
}

export function typeLetter(state, letter) {
  if (state.screen !== SCREEN_PLAY || state.typed.length >= MAX_LETTERS) return;
  state.typed += letter.toUpperCase();
}

export function eraseLetter(state) {
  if (state.screen === SCREEN_PLAY) state.typed = state.typed.slice(0, -1);
}

/** Drop the typed word on the right pan, or say why it can't go there. */
export function placeWord(state) {
  if (state.screen !== SCREEN_PLAY || state.typed === '') return;
  const round = currentRound(state);
  const word = state.typed;
  const reason = rejectReason(word, round.mods, state.used);
  if (reason) {
    state.message = { text: reason, tone: 'bad' };
    state.attempts.push({ word, ok: false, note: shortReason(reason) });
    return;
  }
  const weight = weighWord(word, round.mods).total;
  state.pan.push({ word, weight });
  state.attempts.push({ word, ok: true, note: String(weight) });
  state.used.add(word);
  state.typed = '';
  const gap = gapLeft(state);
  if (gap === 0) return finishRound(state, true);
  const left = WORDS_PER_ROUND - state.pan.length;
  const how = gap > 0 ? `${gap} too light` : `${-gap} too heavy`;
  state.message = { text: `${word} weighs ${weightSum(word, round.mods)}. The pan is ${how}.`, tone: gap > 0 ? 'light' : 'heavy' };
  if (left === 0) finishRound(state, false);
}

/** The few words a ledger chip has room for: why a word was refused. */
function shortReason(reason) {
  if (reason.includes('blotted')) return 'blotted letter';
  if (reason.includes('dictionary')) return 'not a word';
  if (reason.includes('already')) return 'used already';
  return 'too short';
}

/** Take the last word back off the pan, for a small cost. */
export function liftWord(state) {
  if (state.screen !== SCREEN_PLAY || state.pan.length === 0) return;
  const item = state.pan.pop();
  state.used.delete(item.word);
  state.lifts += 1;
  state.attempts.push({ word: item.word, ok: false, note: 'lifted' });
  state.message = { text: `Lifted ${item.word} off the pan (-${LIFT_PENALTY} points).`, tone: 'hint' };
}

export function giveUp(state) {
  if (state.screen === SCREEN_PLAY) finishRound(state, false);
}

function finishRound(state, balanced) {
  const gap = gapLeft(state);
  const words = state.pan.map((p) => p.word);
  state.results.push({
    round: currentRound(state),
    words,
    balanced,
    gap,
    lifts: state.lifts,
    stars: starsFor(balanced, words.length),
    points: roundPoints(balanced, words.length, gap, state.lifts),
  });
  state.screen = SCREEN_RESULT;
}

/** On from a round's result: the next round, or the end of the game. */
export function nextRound(state) {
  if (state.screen !== SCREEN_RESULT) return;
  if (state.roundIndex + 1 >= ROUND_COUNT) {
    state.screen = SCREEN_END;
    return;
  }
  state.roundIndex += 1;
  state.pan = [];
  state.typed = '';
  state.lifts = 0;
  state.attempts = [];
  state.message = { text: 'A new weight. Type a word and press Enter.', tone: 'hint' };
  state.screen = SCREEN_PLAY;
}

export function totalPoints(state) {
  return state.results.reduce((sum, r) => sum + r.points, 0);
}

export function totalStars(state) {
  return state.results.reduce((sum, r) => sum + r.stars, 0);
}
