// The "dial and bean" mark on a 100x100 grid: a grinder dial around a coffee bean.
// Shared by <Logo> and the generated app icons; src/app/icon.svg is its small form (checked by a test).

// Literal colors for the icon files and the manifest, which cannot read CSS variables.
// Must match --logo-background, --logo-cream and --logo-accent in globals.css.
export const LOGO_COLORS = { background: "#7a4a2b", cream: "#fffdfb", accent: "#f2b872" };

export const TICK_ANGLES = Array.from({ length: 11 }, (_, index) => (index + 1) * 30);
export const TICK = { x: 50, y1: 11, y2: 17 };
export const MARK_TICK = { x: 50, y1: 9, y2: 21 };
export const BEAN = { cx: 50, cy: 50, rx: 16, ry: 22 };
export const BEAN_TURN = "rotate(35 50 50)";
export const CREASE = "M50 29C42 40 58 58 50 71";
export const CREASE_WIDTH = 4;

// Thin ticks fade out in small renderings (top bar, favicon), so those get thicker ones.
export function tickWidths(small: boolean) {
  return small ? { tick: 4.5, mark: 7 } : { tick: 2.6, mark: 5 };
}

// A full-bleed square: the home screen rounds the corners itself.
export function logoSvg({ small = false }: { small?: boolean } = {}) {
  const { background, cream, accent } = LOGO_COLORS;
  const { tick, mark } = tickWidths(small);
  const ticks = TICK_ANGLES.map(
    (angle) =>
      `<line x1="${TICK.x}" y1="${TICK.y1}" x2="${TICK.x}" y2="${TICK.y2}" transform="rotate(${angle} 50 50)"/>`,
  );
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">`,
    `<rect width="100" height="100" fill="${background}"/>`,
    `<g stroke="${cream}" stroke-width="${tick}" stroke-linecap="round">`,
    ...ticks,
    `</g>`,
    `<line x1="${MARK_TICK.x}" y1="${MARK_TICK.y1}" x2="${MARK_TICK.x}" y2="${MARK_TICK.y2}" stroke="${accent}" stroke-width="${mark}" stroke-linecap="round"/>`,
    `<g transform="${BEAN_TURN}">`,
    `<ellipse cx="${BEAN.cx}" cy="${BEAN.cy}" rx="${BEAN.rx}" ry="${BEAN.ry}" fill="${cream}"/>`,
    `<path d="${CREASE}" fill="none" stroke="${background}" stroke-width="${CREASE_WIDTH}" stroke-linecap="round"/>`,
    `</g>`,
    `</svg>`,
    ``,
  ].join("\n");
}
