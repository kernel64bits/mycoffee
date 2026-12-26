import type { Taste } from "./validation";

// Target extraction time, in seconds. Both limits are in range.
export const TARGET_MIN_S = 20;
export const TARGET_MAX_S = 30;

type HintShot = {
  clicks: number;
  nextClicks: number | null;
  duration: number | null;
  taste: Taste | null;
  inconclusive: boolean;
  isBest: boolean;
};

type Timed = HintShot & { duration: number };

const isTimed = (shot: HintShot): shot is Timed => !shot.inconclusive && shot.duration !== null;
const tooFast = (shot: Timed) => shot.duration < TARGET_MIN_S;
const tooSlow = (shot: Timed) => shot.duration > TARGET_MAX_S;

// The closest pair of a too slow shot at fewer clicks than a too fast one. Lower clicks = finer.
function bracket(shots: Timed[]) {
  let pair: { slow: number; fast: number } | null = null;
  for (const slow of shots.filter(tooSlow)) {
    for (const fast of shots.filter(tooFast)) {
      if (slow.clicks < fast.clicks && (!pair || fast.clicks - slow.clicks < pair.fast - pair.slow)) {
        pair = { slow: slow.clicks, fast: fast.clicks };
      }
    }
  }
  return pair;
}

// What to do next, from the shots of one coffee and one basket, newest first. Null without a conclusive shot.
export function hint(shots: HintShot[]): string | null {
  const timed = shots.filter(isTimed);
  const last = timed[0];
  if (!last) return null;

  if (timed.every((shot) => tooFast(shot) || tooSlow(shot))) {
    const pair = bracket(timed);
    if (pair) {
      // Adjacent clicks: the rounded midpoint would be a value already known to be out of range.
      return pair.fast - pair.slow === 1
        ? `${pair.slow} is too slow and ${pair.fast} too fast, with no click between: check dose and puck prep`
        : `Try ${Math.round((pair.slow + pair.fast) / 2)}`;
    }
  }

  if (tooFast(last)) return "Grind finer (fewer clicks)";
  if (tooSlow(last)) return "Grind coarser (more clicks)";
  if (last.taste === "sour") return "Try slightly finer";
  if (last.taste === "bitter") return "Try slightly coarser";
  return "Good: mark it as best if you like it";
}

// The line shown for a basket: what the latest shot said to try, else the hint unless that shot is the best.
export function nextStep(shots: HintShot[]): string | null {
  const latest = shots[0];
  if (!latest) return null;
  if (latest.nextClicks !== null) return `Try next: ${latest.nextClicks} clicks`;
  return latest.isBest ? null : hint(shots);
}
