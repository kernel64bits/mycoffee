import { describe, expect, it } from "vitest";
import { hint, nextStep, TARGET_MAX_S, TARGET_MIN_S } from "../../src/features/shots/hint";
import { elapsedSeconds } from "../../src/features/shots/timer";
import type { Taste } from "../../src/features/shots/validation";

const shot = (clicks: number, duration: number | null, extra: { taste?: Taste; inconclusive?: boolean; isBest?: boolean; nextClicks?: number } = {}) => ({
  clicks,
  duration,
  taste: null,
  inconclusive: false,
  isBest: false,
  nextClicks: null,
  ...extra,
});

const FINER = "Grind finer (fewer clicks)";
const COARSER = "Grind coarser (more clicks)";
const GOOD = "Good: mark it as best if you like it";

describe("hint from the last conclusive shot", () => {
  it("covers every row of the table", () => {
    expect(hint([shot(110, 15)])).toBe(FINER);
    expect(hint([shot(105, 40)])).toBe(COARSER);
    expect(hint([shot(108, 25, { taste: "sour" })])).toBe("Try slightly finer");
    expect(hint([shot(108, 25, { taste: "bitter" })])).toBe("Try slightly coarser");
    expect(hint([shot(108, 25, { taste: "balanced" })])).toBe(GOOD);
    expect(hint([shot(108, 25)])).toBe(GOOD);
  });
  it("puts time before taste when the time is out of range", () => {
    expect(hint([shot(110, 15, { taste: "bitter" })])).toBe(FINER);
    expect(hint([shot(105, 40, { taste: "sour" })])).toBe(COARSER);
  });
  it("counts exactly 20 s and 30 s as in range", () => {
    expect([TARGET_MIN_S, TARGET_MAX_S]).toEqual([20, 30]);
    expect(hint([shot(108, 20)])).toBe(GOOD);
    expect(hint([shot(108, 30)])).toBe(GOOD);
    expect(hint([shot(108, 19.9)])).toBe(FINER);
    expect(hint([shot(108, 30.1)])).toBe(COARSER);
  });
  it("skips inconclusive shots, and says nothing without a conclusive one", () => {
    expect(hint([])).toBeNull();
    expect(hint([shot(108, null, { inconclusive: true }), shot(107, 8, { inconclusive: true })])).toBeNull();
    expect(hint([shot(100, 8, { inconclusive: true }), shot(110, 15)])).toBe(FINER);
  });
});

describe("bracket", () => {
  it("suggests the rounded midpoint between too slow and too fast", () => {
    expect(hint([shot(112, 15), shot(104, 40)])).toBe("Try 108");
    expect(hint([shot(104, 40), shot(111, 15)])).toBe("Try 108");
  });
  it("takes the closest pair", () => {
    expect(hint([shot(115, 10), shot(110, 17), shot(100, 50), shot(106, 33)])).toBe("Try 108");
  });
  it("needs the slow shot at fewer clicks than the fast one", () => {
    expect(hint([shot(110, 40), shot(104, 15)])).toBe(COARSER);
    expect(hint([shot(108, 40), shot(108, 15)])).toBe(COARSER);
  });
  it("is not used once a shot has been in range", () => {
    expect(hint([shot(112, 15), shot(104, 40), shot(108, 25)])).toBe(FINER);
  });
  it("ignores inconclusive shots, so their clicks can be suggested again", () => {
    expect(hint([shot(108, 9, { inconclusive: true }), shot(112, 15), shot(104, 40)])).toBe("Try 108");
    expect(hint([shot(112, 15), shot(104, 40, { inconclusive: true })])).toBe(FINER);
  });
  it("does not suggest a tried value when the clicks are adjacent", () => {
    expect(hint([shot(108, 15), shot(107, 40)])).toBe("107 is too slow and 108 too fast, with no click between: check dose and puck prep");
    expect(hint([shot(109, 15), shot(107, 40)])).toBe("Try 108");
  });
});

describe("nextStep", () => {
  it("prefers the latest shot's try next over the hint", () => {
    expect(nextStep([shot(110, 15, { nextClicks: 106 })])).toBe("Try next: 106 clicks");
    expect(nextStep([shot(110, 25, { nextClicks: 109, isBest: true })])).toBe("Try next: 109 clicks");
    // An older "try next" was for an earlier shot.
    expect(nextStep([shot(106, 15), shot(110, 15, { nextClicks: 106 })])).toBe(FINER);
  });
  it("hides the hint when the latest shot is the best", () => {
    expect(nextStep([shot(108, 25, { isBest: true }), shot(110, 15)])).toBeNull();
    expect(nextStep([shot(110, 15), shot(108, 25, { isBest: true })])).toBe(FINER);
  });
  it("says nothing without shots", () => {
    expect(nextStep([])).toBeNull();
  });
});

describe("elapsedSeconds", () => {
  it("is the difference of the timestamps, with one decimal", () => {
    expect(elapsedSeconds(1000, 28_440)).toBe("27.4");
    expect(elapsedSeconds(1000, 1000)).toBe("0.0");
  });
});
