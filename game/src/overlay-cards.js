// The three cards that sit over the board: how to play, a round's result, and the end of the game.
import { LETTER_LINES, weightSum } from './letter-weights.js';
import { ROUND_COUNT } from './rounds.js';
import { scribeTitle } from './scoring.js';
import { totalPoints, totalStars } from './game-state.js';

const stars = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);

/** One letter drawn as its lines, each line in its own colour, with its weight beneath. */
function strokeDiagram(letter) {
  const shapes = {
    I: ['M30 10 L30 70'],
    L: ['M20 10 L20 70', 'M20 70 L50 70'],
    A: ['M10 70 L30 10', 'M30 10 L50 70', 'M18 48 L42 48'],
    E: ['M18 10 L18 70', 'M18 10 L48 10', 'M18 40 L42 40', 'M18 70 L48 70'],
    O: ['M30 10 C 5 10 5 70 30 70 C 55 70 55 10 30 10'],
  };
  const paths = shapes[letter].map((d, i) => `<path class="stroke s${i}" d="${d}"/>`).join('');
  return `<figure class="stroke-fig"><svg viewBox="0 0 60 80">${paths}</svg><figcaption>${letter} = ${LETTER_LINES[letter]}</figcaption></figure>`;
}

/** The how-to-play card: the twist, the rules and the controls. */
export function renderHowTo() {
  return `<div class="card howto">
    <h1>Heavy Ink</h1>
    <p class="lede">A word game where words are judged by <b>weight</b>, not meaning. Every capital letter weighs exactly as many lines as it takes to write it.</p>
    <div class="stroke-row">${['I', 'L', 'A', 'E', 'O'].map(strokeDiagram).join('')}</div>
    <ol class="rules">
      <li>A brass weight sits on the left pan. Type real words to drop them on the right pan.</li>
      <li>Balance the beam <b>exactly</b>, using at most <b>3 words</b>. Words of 3 to 8 letters, no repeats.</li>
      <li>Each round one letter is <span class="chip gilded">Gilded</span>: it weighs double. One is <span class="chip blotted">Blotted</span>: words using it are refused.</li>
      <li>One word ★★★ 300 · two words ★★ 200 · three ★ 100. A near miss earns a little; each lift costs 20.</li>
    </ol>
    <p class="example">Example: <b>LIT</b> weighs ${weightSum('LIT', null)}. <b>TOAST</b> weighs ${weightSum('TOAST', null)}.</p>
    <p class="example">The first set each day is the <b>daily set</b>: the same six weights for everyone, with a spoiler-free result to share.</p>
    <p class="keys"><kbd>A–Z</kbd> type · <kbd>Enter</kbd> drop word · <kbd>⌫</kbd> erase · <kbd>Esc</kbd> lift last word · <kbd>?</kbd> these rules</p>
    <button data-action="start" class="primary">Start weighing <kbd>Enter</kbd></button>
  </div>`;
}

/** A round's result: balanced or not, the words used, and an answer the game knew. */
export function renderResult(state) {
  const r = state.results[state.results.length - 1];
  const mods = r.round.mods;
  const headline = r.balanced ? 'Balanced!' : r.gap > 0 ? `Short by ${r.gap}` : `Over by ${-r.gap}`;
  const words = r.words.length
    ? r.words.map((w) => `<li><b>${w}</b> <span>${weightSum(w, mods)}</span></li>`).join('')
    : '<li class="none">No words placed</li>';
  const answer = r.round.single
    ? `One word would do it: <b>${r.round.single}</b> (${weightSum(r.round.single, mods)})`
    : `Two words that do it: <b>${r.round.pair[0]}</b> + <b>${r.round.pair[1]}</b>`;
  const last = r.round.index + 1 >= ROUND_COUNT;
  return `<div class="card result ${r.balanced ? 'win' : 'miss'}">
    <p class="round-tag">Round ${r.round.index + 1} of ${ROUND_COUNT} · brass weight ${r.round.target}</p>
    <h2>${headline}</h2>
    <p class="big-stars">${stars(r.stars)}</p>
    <ul class="placed">${words}</ul>
    <p class="answer">${answer}</p>
    <p class="points">+${r.points} points${r.lifts ? ` (${r.lifts} lift${r.lifts > 1 ? 's' : ''})` : ''}</p>
    <button data-action="next" class="primary">${last ? 'See final score' : 'Next weight'} <kbd>Enter</kbd></button>
  </div>`;
}

/** The end of the game: every round's words and stars, the total and the title earned. */
export function renderEnd(state, share) {
  const rows = state.results.map((r) => `<tr class="${r.balanced ? 'win' : 'miss'}">
      <td>${r.round.index + 1}</td><td>${r.round.target}</td>
      <td>${r.words.join(' + ') || '—'}</td><td class="st">${stars(r.stars)}</td><td>${r.points}</td></tr>`).join('');
  const starCount = totalStars(state);
  return `<div class="card end">
    <p class="round-tag">The ink has dried</p>
    <h2>${scribeTitle(starCount)}</h2>
    <p class="final">${totalPoints(state)} points · ${starCount} of ${ROUND_COUNT * 3} stars</p>
    <table class="summary"><thead><tr><th>#</th><th>Brass</th><th>Your words</th><th>Stars</th><th>Points</th></tr></thead><tbody>${rows}</tbody></table>
    <div class="share-row">
      <pre class="share">${share}</pre>
      <div class="end-buttons">
        <button data-action="share">${state.message.text.startsWith('Result copied') ? 'Copied ✓' : 'Copy result'}</button>
        <button data-action="again" class="primary">Weigh a new set <kbd>Enter</kbd></button>
      </div>
    </div>
  </div>`;
}
