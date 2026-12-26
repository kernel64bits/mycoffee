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

// Which way to turn the grinder. Null when there is none.
export type Direction = "finer" | "coarser" | null;
export type Hint = { text: string; direction: Direction };

const towards = (clicks: number, from: number): Direction => (clicks < from ? "finer" : clicks > from ? "coarser" : null);

// What to do next, from the shots of one coffee, newest first. Null without a conclusive shot.
export function hint(shots: HintShot[]): Hint | null {
  const timed = shots.filter(isTimed);
  const last = timed[0];
  if (!last) return null;

  if (timed.every((shot) => tooFast(shot) || tooSlow(shot))) {
    const pair = bracket(timed);
    if (pair) {
      // Adjacent clicks: the rounded midpoint would be a value already known to be out of range.
      if (pair.fast - pair.slow === 1) {
        const text = `${pair.slow} is too slow and ${pair.fast} too fast, with no click between: check dose and puck prep`;
        return { text, direction: null };
      }
      const middle = Math.round((pair.slow + pair.fast) / 2);
      return { text: `Try ${middle}`, direction: towards(middle, last.clicks) };
    }
  }

  if (tooFast(last)) return { text: "Grind finer (fewer clicks)", direction: "finer" };
  if (tooSlow(last)) return { text: "Grind coarser (more clicks)", direction: "coarser" };
  if (last.taste === "sour") return { text: "Try slightly finer", direction: "finer" };
  if (last.taste === "bitter") return { text: "Try slightly coarser", direction: "coarser" };
  return { text: "Good: mark it as best if you like it", direction: null };
}

// The line shown for a coffee: what the latest shot said to try, else the hint unless that shot is the best.
export function nextStep(shots: HintShot[]): Hint | null {
  const latest = shots[0];
  if (!latest) return null;
  if (latest.nextClicks !== null) {
    return { text: `Try next: ${latest.nextClicks} clicks`, direction: towards(latest.nextClicks, latest.clicks) };
  }
  return latest.isBest ? null : hint(shots);
}
