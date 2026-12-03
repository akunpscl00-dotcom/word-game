// The brass balance, drawn as SVG: the brass weight on the left pan, the player's words stacked on the right,
// and the beam tilting toward whichever side is heavier.

const PIVOT_X = 380;
const PIVOT_Y = 66;
const ARM = 250;
const STRING = 144;
const MAX_TILT = 14;

/** How far the beam tilts, in degrees: positive when the right pan (the words) is heavier. */
export function beamTilt(target, panWeight) {
  const tilt = (panWeight - target) * 1.4;
  return Math.max(-MAX_TILT, Math.min(MAX_TILT, tilt));
}

function escapeText(text) {
  return String(text).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
}

/** The bowl of a pan hanging at (x, y), its strings meeting at the beam end above. */
function panBowl(x, y) {
  const top = y + STRING;
  return `
    <line class="string" x1="${x}" y1="${y}" x2="${x - 92}" y2="${top}"/>
    <line class="string" x1="${x}" y1="${y}" x2="${x + 92}" y2="${top}"/>
    <path class="bowl" d="M ${x - 104} ${top} Q ${x} ${top + 46} ${x + 104} ${top} Z"/>`;
}

/** The brass weight sitting on the left pan, stamped with the round's target. */
function brassWeight(x, top, target) {
  return `
    <path class="brass" d="M ${x - 44} ${top} L ${x - 32} ${top - 66} L ${x + 32} ${top - 66} L ${x + 44} ${top} Z"/>
    <rect class="brass-knob" x="${x - 12}" y="${top - 80}" width="24" height="16" rx="5"/>
    <text class="brass-label" x="${x}" y="${top - 22}" text-anchor="middle">${target}</text>`;
}

/** The player's words stacked on the right pan, the newest on top, and a dashed ghost of the word being typed. */
function wordStack(x, top, pan, ghost) {
  let y = top;
  let out = '';
  for (const item of pan) {
    y -= 34;
    out += `<g class="word-block"><rect x="${x - 86}" y="${y}" width="172" height="30" rx="6"/>
      <text x="${x - 74}" y="${y + 21}">${escapeText(item.word)}</text>
      <text class="word-weight" x="${x + 74}" y="${y + 21}" text-anchor="end">${item.weight}</text></g>`;
  }
  if (ghost) {
    y -= 34;
    out += `<g class="word-ghost"><rect x="${x - 86}" y="${y}" width="172" height="30" rx="6"/>
      <text x="${x - 74}" y="${y + 21}">${escapeText(ghost.word)}</text>
      <text class="word-weight" x="${x + 74}" y="${y + 21}" text-anchor="end">+${ghost.weight}</text></g>`;
  }
  return out;
}

/**
 * The whole balance as an SVG string.
 * @param {{target: number, panWeight: number, pan: {word: string, weight: number}[], ghost: {word: string, weight: number}|null}} view
 */
export function renderBalance(view) {
  const tilt = beamTilt(view.target, view.panWeight);
  const rad = (tilt * Math.PI) / 180;
  const dx = ARM * Math.cos(rad);
  const dy = ARM * Math.sin(rad);
  const left = { x: PIVOT_X - dx, y: PIVOT_Y - dy };
  const right = { x: PIVOT_X + dx, y: PIVOT_Y + dy };
  const balanced = view.panWeight === view.target;
  return `<svg class="balance${balanced ? ' is-balanced' : ''}" viewBox="0 0 760 350" role="img"
      aria-label="Balance: brass weight ${view.target} against words weighing ${view.panWeight}">
    <rect class="base" x="290" y="324" width="180" height="18" rx="6"/>
    <rect class="post" x="372" y="${PIVOT_Y}" width="16" height="262"/>
    <path class="dial" d="M 330 ${PIVOT_Y - 8} A 50 50 0 0 1 430 ${PIVOT_Y - 8}"/>
    <line class="dial-zero" x1="380" y1="${PIVOT_Y - 58}" x2="380" y2="${PIVOT_Y - 46}"/>
    <g transform="rotate(${tilt.toFixed(2)} ${PIVOT_X} ${PIVOT_Y})">
      <rect class="beam" x="${PIVOT_X - ARM - 10}" y="${PIVOT_Y - 7}" width="${2 * ARM + 20}" height="14" rx="7"/>
      <line class="needle" x1="${PIVOT_X}" y1="${PIVOT_Y}" x2="${PIVOT_X}" y2="${PIVOT_Y - 52}"/>
    </g>
    <circle class="pivot" cx="${PIVOT_X}" cy="${PIVOT_Y}" r="11"/>
    ${panBowl(left.x, left.y)}
    ${brassWeight(left.x, left.y + STRING, view.target)}
    ${panBowl(right.x, right.y)}
    ${wordStack(right.x, right.y + STRING, view.pan, view.ghost)}
  </svg>`;
}
