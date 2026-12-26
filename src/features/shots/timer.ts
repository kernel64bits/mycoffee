import { useEffect, useState } from "react";

// Seconds between two timestamps, as typed in the time field.
export const elapsedSeconds = (startedAt: number, now: number) => (Math.max(0, now - startedAt) / 1000).toFixed(1);

// Computed from the start timestamp: the interval only refreshes the display,
// so the time stays right when the screen locks and ticks are missed.
export function useTimer(onStop: (seconds: string) => void) {
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (startedAt === null) return;
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, [startedAt]);

  const toggle = () => {
    const time = Date.now();
    if (startedAt === null) {
      setStartedAt(time);
      setNow(time);
    } else {
      setStartedAt(null);
      onStop(elapsedSeconds(startedAt, time));
    }
  };

  return { elapsed: startedAt === null ? null : elapsedSeconds(startedAt, now), toggle };
}
