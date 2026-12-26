import { z } from "zod";

export const BASKETS = ["double", "single"] as const;
export const TASTES = ["sour", "balanced", "bitter"] as const;
export type Basket = (typeof BASKETS)[number];
export type Taste = (typeof TASTES)[number];

export const MAX_COMMENT = 500;
// Not a limit of the grinder: only keeps a typo from overflowing the database column.
const MAX_CLICKS = 100_000;

export type ShotData = {
  basket: Basket;
  clicks: number;
  nextClicks: number | null;
  duration: number | null;
  taste: Taste | null;
  inconclusive: boolean;
  comment: string;
  dose: number | null;
  yield: number | null;
};

// The fields as typed, to fill the form again after an error.
export type ShotValues = {
  basket: Basket;
  clicks: string;
  nextClicks: string;
  duration: string;
  taste: Taste | "";
  inconclusive: boolean;
  comment: string;
  dose: string;
  yield: string;
};

export type ShotErrors = Partial<Record<keyof ShotValues, string>>;

const clicksText = /^\d+$/;

// `data` is null when there are errors.
export function parseShot(form: FormData): { values: ShotValues; errors: ShotErrors; data: ShotData | null } {
  const text = (name: string) => String(form.get(name) ?? "").replace(/\r\n/g, "\n").trim();
  const values: ShotValues = {
    basket: z.enum(BASKETS).catch("double").parse(text("basket")),
    clicks: text("clicks"),
    nextClicks: text("nextClicks"),
    duration: text("duration"),
    taste: z.enum(TASTES).or(z.literal("")).catch("").parse(text("taste")),
    inconclusive: form.has("inconclusive"),
    comment: text("comment"),
    dose: text("dose"),
    yield: text("yield"),
  };
  const errors: ShotErrors = {};

  const clicks = (name: "clicks" | "nextClicks") => {
    const value = values[name];
    if (!value) return null;
    if (!clicksText.test(value) || Number(value) > MAX_CLICKS) {
      errors[name] = "Use a whole number of clicks.";
      return null;
    }
    return Number(value);
  };

  // One decimal is kept. A French keypad types a comma.
  const decimal = (name: "duration" | "dose" | "yield", max: number) => {
    const value = values[name].replace(",", ".");
    if (!value) return null;
    const number = /^(\d+(\.\d*)?|\.\d+)$/.test(value) ? Math.round(Number(value) * 10) / 10 : NaN;
    if (!(number > 0 && number <= max)) {
      errors[name] = `Use a number above 0, at most ${max}.`;
      return null;
    }
    return number;
  };

  const data = {
    basket: values.basket,
    clicks: clicks("clicks"),
    nextClicks: clicks("nextClicks"),
    duration: decimal("duration", 999.9),
    taste: values.taste || null,
    inconclusive: values.inconclusive,
    comment: values.comment,
    dose: decimal("dose", 999.9),
    yield: decimal("yield", 9999.9),
  };
  if (!values.clicks) errors.clicks = "Clicks are required.";
  if (!values.duration && !values.inconclusive) errors.duration = "Time is required, unless the shot is inconclusive.";
  if (values.comment.length > MAX_COMMENT) errors.comment = `Use at most ${MAX_COMMENT} characters.`;

  return { values, errors, data: Object.keys(errors).length ? null : (data as ShotData) };
}
