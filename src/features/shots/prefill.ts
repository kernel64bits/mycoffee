export const START_CLICKS = 108;
export const DEFAULT_DOSE = 18;

type Previous = { clicks: number; nextClicks: number | null; dose: number | null };

// What the new shot form starts with. `shots` are newest first.
export function prefill(shots: Previous[]) {
  const last = shots[0];
  return {
    clicks: String(last?.nextClicks ?? last?.clicks ?? START_CLICKS),
    dose: String(last?.dose ?? DEFAULT_DOSE),
  };
}

export type Prefill = ReturnType<typeof prefill>;
