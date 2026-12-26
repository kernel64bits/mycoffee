import type { Basket } from "./validation";

export const START_CLICKS = 108;
export const DEFAULT_DOSE: Record<Basket, number> = { double: 19, single: 9 };

type Previous = { basket: Basket; clicks: number; nextClicks: number | null; dose: number | null };

// What the new shot form starts with, per basket. `shots` are newest first.
export function prefill(shots: Previous[]) {
  const forBasket = (basket: Basket) => {
    const last = shots.find((shot) => shot.basket === basket);
    return {
      clicks: String(last?.nextClicks ?? last?.clicks ?? START_CLICKS),
      dose: String(last?.dose ?? DEFAULT_DOSE[basket]),
    };
  };
  return { double: forBasket("double"), single: forBasket("single") };
}

export type Prefill = ReturnType<typeof prefill>;
