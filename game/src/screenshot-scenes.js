// The screenshot scenes behind ?shot=howto|play|result|end. Each one plays real moves through the game's
// own rules from seed 1, answering rounds with the answers the round maker knows, so the frame is a real game.
import * as game from './game-state.js';

const SHOT_SEED = 1;

function typeWord(state, word) {
  for (const letter of word) game.typeLetter(state, letter);
}

/** Play the current round with the round maker's answer: one word when told to and one exists, else the pair. */
function solveRound(state, preferSingle) {
  const round = game.currentRound(state);
  const words = preferSingle && round.single ? [round.single] : round.pair;
  for (const word of words) {
    typeWord(state, word);
    game.placeWord(state);
  }
  if (state.screen === game.SCREEN_PLAY) game.giveUp(state);
}

/** A game started and played through `rounds` rounds, standing at the start of the next one. */
function playedThrough(rounds) {
  const state = game.newGame(SHOT_SEED);
  game.startPlaying(state);
  for (let i = 0; i < rounds; i += 1) {
    solveRound(state, i % 2 === 0);
    game.nextRound(state);
  }
  return state;
}

/** The state a screenshot scene shows, or null for normal play. */
export function sceneFor(shot) {
  if (shot === 'howto') return game.newGame(SHOT_SEED);
  if (shot === 'play') {
    const state = playedThrough(2);
    const round = game.currentRound(state);
    typeWord(state, round.pair[0]);
    game.placeWord(state);
    typeWord(state, round.pair[1]);
    return state;
  }
  if (shot === 'result') {
    const state = playedThrough(2);
    solveRound(state, false);
    return state;
  }
  if (shot === 'end') {
    const state = playedThrough(5);
    const round = game.currentRound(state);
    typeWord(state, round.pair[1]);
    game.placeWord(state);
    game.liftWord(state);
    solveRound(state, false);
    game.nextRound(state);
    return state;
  }
  return null;
}
