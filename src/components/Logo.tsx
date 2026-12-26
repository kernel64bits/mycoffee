import {
  BEAN,
  BEAN_TURN,
  CREASE,
  CREASE_WIDTH,
  MARK_TICK,
  TICK,
  TICK_ANGLES,
  tickWidths,
} from "./logo-mark";

// Decorative unless given a `label`.
export function Logo({ size, label }: { size: number; label?: string }) {
  const widths = tickWidths(size < 48);
  return (
    <svg
      className="logo"
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <rect width="100" height="100" rx="22" fill="var(--logo-background)" />
      <g stroke="var(--logo-cream)" strokeWidth={widths.tick} strokeLinecap="round">
        {TICK_ANGLES.map((angle) => (
          <line
            key={angle}
            x1={TICK.x}
            y1={TICK.y1}
            x2={TICK.x}
            y2={TICK.y2}
            transform={`rotate(${angle} 50 50)`}
          />
        ))}
      </g>
      <line
        x1={MARK_TICK.x}
        y1={MARK_TICK.y1}
        x2={MARK_TICK.x}
        y2={MARK_TICK.y2}
        stroke="var(--logo-accent)"
        strokeWidth={widths.mark}
        strokeLinecap="round"
      />
      <g transform={BEAN_TURN}>
        <ellipse {...BEAN} fill="var(--logo-cream)" />
        <path
          d={CREASE}
          fill="none"
          stroke="var(--logo-background)"
          strokeWidth={CREASE_WIDTH}
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
