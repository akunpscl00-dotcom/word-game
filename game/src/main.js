// Heavy Ink starts here: deal a game, draw it, and turn keys and clicks into moves.
import * as game from './game-state.js';
import { renderEnd, renderHowTo, renderResult } from './overlay-cards.js';
import { renderLetterChart, renderPlay, renderRulesPanel, renderTopBar } from './play-view.js';
import { sceneFor } from './screenshot-scenes.js';
import { dailySeed, shareText } from './daily.js';

const params = new URLSearchParams(location.search);
const els = {
  top: document.getElementById('topbar'),
  play: document.getElementById('play'),
  rules: document.getElementById('rules'),
  chart: document.getElementById('chart'),
  overlay: document.getElementById('overlay'),
  status: document.getElementById('status'),
};

// Without ?seed= the first game is today's daily set; "Weigh a new set" deals free-play sets after it.
const today = dailySeed();
let setLabel = params.get('seed') ? `set ${params.get('seed')}` : `daily ${today}`;
let state = sceneFor(params.get('shot')) ?? game.newGame(Number(params.get('seed')) || today);
if (params.get('shot')) setLabel = 'daily 20261203'; // a fixed label so screenshots never change

/** Redraw everything from the state; the overlay shows whichever card the screen calls for. */
function draw() {
  els.top.innerHTML = renderTopBar(state);
  els.play.innerHTML = renderPlay(state);
  els.rules.innerHTML = renderRulesPanel();
  els.chart.innerHTML = renderLetterChart(game.currentRound(state));
  const card = state.screen === game.SCREEN_HOWTO ? renderHowTo()
    : state.screen === game.SCREEN_RESULT ? renderResult(state)
    : state.screen === game.SCREEN_END ? renderEnd(state, shareText(state, setLabel)) : '';
  els.overlay.innerHTML = card;
  els.overlay.hidden = card === '';
  els.status.textContent = state.message.text;
}

/** The move each button or key stands for. */
const ACTIONS = {
  start: () => game.startPlaying(state),
  place: () => game.placeWord(state),
  lift: () => game.liftWord(state),
  giveup: () => game.giveUp(state),
  next: () => game.nextRound(state),
  again: () => {
    const seed = Math.floor(Math.random() * 1e9);
    setLabel = `set ${seed}`;
    state = game.newGame(seed);
    game.startPlaying(state);
  },
  share: () => {
    navigator.clipboard?.writeText(shareText(state, setLabel)).catch(() => {});
    state.message = { text: 'Result copied. Paste it to a friend.', tone: 'even' };
  },
  rules: () => { state.screen = state.screen === game.SCREEN_HOWTO ? game.SCREEN_PLAY : game.SCREEN_HOWTO; },
};

/** Enter means different things on each screen. */
function enterAction() {
  if (state.screen === game.SCREEN_HOWTO) return 'start';
  if (state.screen === game.SCREEN_RESULT) return 'next';
  if (state.screen === game.SCREEN_END) return 'again';
  return 'place';
}

function onKey(event) {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const key = event.key;
  if (/^[a-zA-Z]$/.test(key)) game.typeLetter(state, key);
  else if (key === 'Backspace') game.eraseLetter(state);
  else if (key === 'Enter') ACTIONS[enterAction()]();
  else if (key === 'Escape') ACTIONS.lift();
  else if (key === '?') ACTIONS.rules();
  else return;
  event.preventDefault();
  draw();
}

function onClick(event) {
  const button = event.target.closest('[data-action]');
  if (!button || button.disabled) return;
  ACTIONS[button.dataset.action]();
  draw();
}

document.addEventListener('keydown', onKey);
document.addEventListener('click', onClick);
draw();
