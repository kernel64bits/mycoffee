import { describe, expect, it } from "vitest";
import { prefill } from "../../src/features/shots/prefill";
import { parseShot } from "../../src/features/shots/validation";

const parse = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [name, value] of Object.entries({ clicks: "108", duration: "25", ...fields })) data.set(name, value);
  return parseShot(data);
};

describe("parseShot", () => {
  it("reads decimals with a comma or a point, keeping one decimal", () => {
    expect(parse({ duration: "27,5", dose: "18.25", yield: "36," }).data).toMatchObject({ duration: 27.5, dose: 18.3, yield: 36 });
  });
  it("leaves the optional fields empty", () => {
    expect(parse({}).data).toMatchObject({ nextClicks: null, taste: null, inconclusive: false, dose: null, yield: null });
  });
  it("requires a time unless the shot is inconclusive", () => {
    expect(parse({ duration: "" }).errors).toHaveProperty("duration");
    expect(parse({ duration: "", inconclusive: "on" }).data).toMatchObject({ duration: null, inconclusive: true });
  });
  it("rejects what is not a positive number", () => {
    for (const duration of ["0", "0,01", "-3", "1e3", "abc", "1000"]) expect(parse({ duration }).data).toBeNull();
    for (const clicks of ["", "1.5", "-1", "9999999999"]) expect(parse({ clicks }).errors).toHaveProperty("clicks");
  });
});

describe("prefill", () => {
  const shot = { clicks: 110, nextClicks: null, dose: null };
  it("starts at 108 clicks with the usual dose", () => {
    expect(prefill([])).toEqual({ clicks: "108", dose: "18" });
  });
  it("follows the latest shot: try next, else its clicks", () => {
    expect(prefill([{ ...shot, nextClicks: 106, dose: 17.5 }, shot])).toEqual({ clicks: "106", dose: "17.5" });
    expect(prefill([shot, { ...shot, nextClicks: 100 }]).clicks).toBe("110");
  });
});
