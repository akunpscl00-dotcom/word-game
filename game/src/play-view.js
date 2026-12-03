// The play screen around the balance: modifier cards, the word being typed with each letter's weight,
// the readout of what the pan still needs, the message line and the letter-weight chart.
import { ALPHABET, LETTER_LINES, letterWeight, weighWord } from './letter-weights.js';
import { renderBalance } from './balance-view.js';
import { currentRound, gapLeft, panWeight, totalPoints, totalStars } from './game-state.js';
import { ROUND_COUNT, WORDS_PER_ROUND } from './rounds.js';
import { isRealWord } from './dictionary.js';

/** The top bar: round, words left, stars and score. */
export function renderTopBar(state) {
  const round = currentRound(state);
  const slots = Array.from({ length: WORDS_PER_ROUND }, (_, i) => `<span class="slot${i < state.pan.length ? ' used' : ''}"></span>`).join('');
  return `
    <div class="brand"><span class="brand-mark">Heavy Ink</span><span class="brand-sub">every letter weighs the lines it takes to write</span></div>
    <div class="stats">
      <div class="stat"><b>Round</b><span>${round.index + 1} / ${ROUND_COUNT}</span></div>
      <div class="stat"><b>Words left</b><span class="slots">${slots}</span></div>
      <div class="stat"><b>Stars</b><span>${totalStars(state)} ★</span></div>
      <div class="stat"><b>Score</b><span>${totalPoints(state)}</span></div>
    </div>`;
}

/** The two rule-changing letters of this round. */
function renderModifiers(round) {
  const g = round.mods.gilded;
  const b = round.mods.blotted;
  return `<div class="mods">
    <div class="mod gilded"><span class="mod-tile">${g}<sub>${LETTER_LINES[g] * 2}</sub></span><span><b>Gilded ${g}</b> weighs double this round</span></div>
    <div class="mod blotted"><span class="mod-tile">${b}</span><span><b>Blotted ${b}</b> can't be used this round</span></div>
  </div>`;
}

/** The typed word as letter tiles, each showing its weight, with the running total. */
function renderTyped(state, round) {
  if (state.typed === '') return `<div class="typed empty"><span class="caret">Type a word…</span></div>`;
  const tiles = [...state.typed].map((letter) => {
    const cls = letter === round.mods.gilded ? ' gilded' : letter === round.mods.blotted ? ' blotted' : '';
    return `<span class="tile${cls}">${letter}<sub>${letterWeight(letter, round.mods)}</sub></span>`;
  }).join('');
  const total = weighWord(state.typed, round.mods).total;
  const gap = gapLeft(state);
  const known = state.typed.length >= 3 && isRealWord(state.typed);
  const forecast = state.typed.includes(round.mods.blotted) ? `<span class="forecast heavy">uses the blotted ${round.mods.blotted}</span>`
    : !known ? '<span class="forecast unknown">not a word yet</span>'
    : total === gap ? '<span class="forecast even">✓ this balances it!</span>'
    : total > gap ? `<span class="forecast heavy">✓ word, but ${total - gap} too heavy</span>`
    : `<span class="forecast light">✓ word, leaves ${gap - total} to go</span>`;
  return `<div class="typed">${tiles}<span class="typed-total">= ${total}</span>${forecast}</div>`;
}

/** What the pan needs, in words a player reads at a glance. */
function renderReadout(state, round) {
  const gap = gapLeft(state);
  const status = gap === 0 ? 'Balanced!' : gap > 0 ? `needs ${gap} more` : `${-gap} too heavy`;
  const tone = gap === 0 ? 'even' : gap > 0 ? 'light' : 'heavy';
  return `<div class="readout ${tone}"><span>Words <b>${panWeight(state)}</b></span><span class="vs">vs</span><span>Brass <b>${round.target}</b></span><span class="verdict">${status}</span></div>`;
}

/** This round's ledger: every word tried, in order, placed ones with their weight and refused ones with why. */
function renderLedger(state) {
  if (state.attempts.length === 0) return '<div class="ledger"><span class="ledger-label">Ledger</span><span class="ledger-empty">your words this round appear here</span></div>';
  const chips = state.attempts.slice(-6).map((a) => `<span class="entry ${a.ok ? 'ok' : 'no'}"><b>${a.word}</b> ${a.ok ? `${a.note} ✓` : `✗ ${a.note}`}</span>`).join('');
  return `<div class="ledger"><span class="ledger-label">Ledger</span>${chips}</div>`;
}

/** The letter chart: all 26 capitals and their weights, with this round's gilded and blotted letters marked. */
export function renderLetterChart(round) {
  const cells = ALPHABET.map((letter) => {
    const cls = letter === round.mods.gilded ? ' gilded' : letter === round.mods.blotted ? ' blotted' : '';
    return `<span class="chart-cell${cls}">${letter}<sub>${letterWeight(letter, round.mods)}</sub></span>`;
  }).join('');
  return `<h3>Letter weights</h3><div class="chart">${cells}</div>`;
}

/** The short rules beside the board, always on screen. */
export function renderRulesPanel() {
  return `<h3>How to play</h3>
    <ol class="mini-rules">
      <li>A letter weighs the lines you draw to write it: <b>I</b>=1, <b>L</b>=2, <b>A</b>=3, <b>E</b>=4.</li>
      <li>Type real words to drop them on the right pan.</li>
      <li>Match the brass weight exactly, in 3 words or fewer.</li>
      <li>Fewer words, more stars: 1 word ★★★, 2 ★★, 3 ★.</li>
    </ol>
    <p class="keys"><kbd>Enter</kbd> drop word <kbd>⌫</kbd> erase <kbd>Esc</kbd> lift last word (−20) <kbd>?</kbd> rules</p>`;
}

/** The whole play area: balance, readout, typing line, buttons and message. */
export function renderPlay(state) {
  const round = currentRound(state);
  const ghost = state.typed.length > 0 ? { word: state.typed, weight: weighWord(state.typed, round.mods).total } : null;
  return `
    ${renderModifiers(round)}
    <div class="balance-wrap">${renderBalance({ target: round.target, panWeight: panWeight(state), pan: state.pan, ghost })}</div>
    ${renderReadout(state, round)}
    ${renderTyped(state, round)}
    <p class="message ${state.message.tone}">${state.message.text}</p>
    ${renderLedger(state)}
    <div class="buttons">
      <button data-action="place">Drop word <kbd>Enter</kbd></button>
      <button data-action="lift" ${state.pan.length ? '' : 'disabled'}>Lift last <kbd>Esc</kbd></button>
      <button data-action="giveup" class="quiet">Give up round</button>
    </div>`;
}
