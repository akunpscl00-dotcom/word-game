// Points and ink stars. Balance the pans exactly in fewer words for more stars; every lift costs a little.
import { WORDS_PER_ROUND } from './rounds.js';

export const LIFT_PENALTY = 20;
const STAR_POINTS = { 3: 300, 2: 200, 1: 100 };

/** Stars for a balanced round: 3 for one word, 2 for two, 1 for three. 0 when it never balanced. */
export function starsFor(balanced, wordCount) {
  if (!balanced) return 0;
  return Math.max(1, WORDS_PER_ROUND + 1 - wordCount);
}

/** A round's points: its stars' worth (or a near-miss consolation), less the lifts, never below 0. */
export function roundPoints(balanced, wordCount, gap, lifts) {
  const stars = starsFor(balanced, wordCount);
  const base = balanced ? STAR_POINTS[stars] : Math.max(0, 60 - 15 * Math.abs(gap));
  return Math.max(0, base - lifts * LIFT_PENALTY);
}

/** The title a finished game earns, by its total stars out of 18. */
export function scribeTitle(totalStars) {
  if (totalStars >= 16) return 'Master of the Heavy Ink';
  if (totalStars >= 12) return 'Royal Calligrapher';
  if (totalStars >= 8) return 'Steady-Handed Scribe';
  if (totalStars >= 4) return 'Apprentice Inker';
  return 'Ink-Smudged Beginner';
}
