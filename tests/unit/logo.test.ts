import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LOGO_COLORS, logoSvg } from "../../src/components/logo-mark";

const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

describe("logo", () => {
  it("icon.svg is the small form of the mark", () => {
    expect(read("src/app/icon.svg")).toBe(logoSvg({ small: true }));
  });

  it("uses the same colors as globals.css", () => {
    const css = read("src/app/globals.css");
    for (const [name, color] of Object.entries(LOGO_COLORS)) {
      expect(css).toContain(`--logo-${name}: ${color};`);
    }
  });
});
