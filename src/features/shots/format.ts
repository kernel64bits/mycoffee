import type { Basket, Taste } from "./validation";

export const BASKET_LABEL: Record<Basket, string> = { double: "Double", single: "Single" };
export const TASTE_LABEL: Record<Taste, string> = { sour: "Sour", balanced: "Balanced", bitter: "Bitter" };

// The server may run in UTC: name the time zone, so that an evening shot keeps its day.
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Europe/Paris" });
export const formatDay = (date: Date) => day.format(date);

// Time, taste and weights on one line, leaving out what was not recorded.
export function shotDetails(shot: { duration: number | null; taste: Taste | null; dose: number | null; yield: number | null }) {
  return [
    shot.duration === null ? null : `${shot.duration} s`,
    shot.taste ? TASTE_LABEL[shot.taste] : null,
    shot.dose === null ? (shot.yield === null ? null : `${shot.yield} g out`) : shot.yield === null ? `${shot.dose} g in` : `${shot.dose} g → ${shot.yield} g`,
  ]
    .filter(Boolean)
    .join(" · ");
}
