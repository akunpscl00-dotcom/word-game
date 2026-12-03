// The daily set: everyone who plays on the same day gets the same six weights, and can share how they did
// without giving the words away.

/** Today's set number, e.g. 20261203, from the player's own calendar date. */
export function dailySeed(date = new Date()) {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

/** A shareable line per round: brass weight, stars, how many words. No words, so nothing is spoiled. */
export function shareText(state, label) {
  const lines = state.results.map((r) => {
    const marks = r.balanced ? '★'.repeat(r.stars) + '☆'.repeat(3 - r.stars) : '✗✗✗';
    return `${String(r.round.target).padStart(2, ' ')} ⚖ ${marks}${r.balanced ? ` ${r.words.length}w` : ''}`;
  });
  const stars = state.results.reduce((sum, r) => sum + r.stars, 0);
  return [`Heavy Ink ${label} · ${stars}/18 ★`, ...lines].join('\n');
}
