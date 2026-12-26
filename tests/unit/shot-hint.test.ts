import { describe, expect, it } from "vitest";
import { hint, nextStep, TARGET_MAX_S, TARGET_MIN_S } from "../../src/features/shots/hint";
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

const finer = (text: string) => ({ text, direction: "finer" });
const coarser = (text: string) => ({ text, direction: "coarser" });
const none = (text: string) => ({ text, direction: null });
const FINER = finer("Grind finer (fewer clicks)");
const COARSER = coarser("Grind coarser (more clicks)");
const GOOD = none("Good: mark it as best if you like it");

describe("hint from the last conclusive shot", () => {
  it("covers every row of the table", () => {
    expect(hint([shot(110, 15)])).toEqual(FINER);
    expect(hint([shot(105, 40)])).toEqual(COARSER);
    expect(hint([shot(108, 25, { taste: "sour" })])).toEqual(finer("Try slightly finer"));
    expect(hint([shot(108, 25, { taste: "bitter" })])).toEqual(coarser("Try slightly coarser"));
    expect(hint([shot(108, 25, { taste: "balanced" })])).toEqual(GOOD);
    expect(hint([shot(108, 25)])).toEqual(GOOD);
  });
  it("puts time before taste when the time is out of range", () => {
    expect(hint([shot(110, 15, { taste: "bitter" })])).toEqual(FINER);
    expect(hint([shot(105, 40, { taste: "sour" })])).toEqual(COARSER);
  });
  it("counts exactly 20 s and 30 s as in range", () => {
    expect([TARGET_MIN_S, TARGET_MAX_S]).toEqual([20, 30]);
    expect(hint([shot(108, 20)])).toEqual(GOOD);
    expect(hint([shot(108, 30)])).toEqual(GOOD);
    expect(hint([shot(108, 19.9)])).toEqual(FINER);
    expect(hint([shot(108, 30.1)])).toEqual(COARSER);
  });
  it("skips inconclusive shots, and says nothing without a conclusive one", () => {
    expect(hint([])).toBeNull();
    expect(hint([shot(108, null, { inconclusive: true }), shot(107, 8, { inconclusive: true })])).toBeNull();
    expect(hint([shot(100, 8, { inconclusive: true }), shot(110, 15)])).toEqual(FINER);
  });
});

describe("bracket", () => {
  it("suggests the rounded midpoint between too slow and too fast", () => {
    expect(hint([shot(112, 15), shot(104, 40)])).toEqual(finer("Try 108"));
    expect(hint([shot(104, 40), shot(111, 15)])).toEqual(coarser("Try 108"));
  });
  it("takes the closest pair", () => {
    expect(hint([shot(115, 10), shot(110, 17), shot(100, 50), shot(106, 33)])).toEqual(finer("Try 108"));
  });
  it("needs the slow shot at fewer clicks than the fast one", () => {
    expect(hint([shot(110, 40), shot(104, 15)])).toEqual(COARSER);
    expect(hint([shot(108, 40), shot(108, 15)])).toEqual(COARSER);
  });
  it("is not used once a shot has been in range", () => {
    expect(hint([shot(112, 15), shot(104, 40), shot(108, 25)])).toEqual(FINER);
  });
  it("ignores inconclusive shots, so their clicks can be suggested again", () => {
    expect(hint([shot(108, 9, { inconclusive: true }), shot(112, 15), shot(104, 40)])).toEqual(finer("Try 108"));
    expect(hint([shot(112, 15), shot(104, 40, { inconclusive: true })])).toEqual(FINER);
  });
  it("does not suggest a tried value when the clicks are adjacent", () => {
    expect(hint([shot(108, 15), shot(107, 40)])).toEqual(none("107 is too slow and 108 too fast, with no click between: check dose and puck prep"));
    expect(hint([shot(109, 15), shot(107, 40)])).toEqual(finer("Try 108"));
  });
});

describe("nextStep", () => {
  it("prefers the latest shot's try next over the hint", () => {
    expect(nextStep([shot(110, 15, { nextClicks: 106 })])).toEqual(finer("Try next: 106 clicks"));
    expect(nextStep([shot(110, 25, { nextClicks: 109, isBest: true })])).toEqual(finer("Try next: 109 clicks"));
    expect(nextStep([shot(106, 25, { nextClicks: 108 })])).toEqual(coarser("Try next: 108 clicks"));
    expect(nextStep([shot(108, 25, { nextClicks: 108 })])).toEqual(none("Try next: 108 clicks"));
    // An older "try next" was for an earlier shot.
    expect(nextStep([shot(106, 15), shot(110, 15, { nextClicks: 106 })])).toEqual(FINER);
  });
  it("hides the hint when the latest shot is the best", () => {
    expect(nextStep([shot(108, 25, { isBest: true }), shot(110, 15)])).toBeNull();
    expect(nextStep([shot(110, 15), shot(108, 25, { isBest: true })])).toEqual(FINER);
  });
  it("says nothing without shots", () => {
    expect(nextStep([])).toBeNull();
  });
});
