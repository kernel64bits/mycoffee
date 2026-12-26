import { z } from "zod";

export const MAX_TEXT = 100;
export const MAX_NOTES = 2000;

const short = z.string().trim().max(MAX_TEXT, `Use at most ${MAX_TEXT} characters.`);
const schema = z.object({
  brand: short.min(1, "Brand is required."),
  name: short.min(1, "Name is required."),
  country: short,
  notes: z.string().trim().max(MAX_NOTES, `Use at most ${MAX_NOTES} characters.`),
});

export type CoffeeValues = z.infer<typeof schema>;
export type CoffeeErrors = Partial<Record<keyof CoffeeValues, string>>;

// Parses the raw form fields. `values` holds the cleaned input, valid only when `errors` is empty.
export function parseCoffee(form: FormData): { values: CoffeeValues; errors: CoffeeErrors } {
  // Browsers submit textarea line breaks as CRLF.
  const text = (name: string) => String(form.get(name) ?? "").replace(/\r\n/g, "\n").trim();
  const values = { brand: text("brand"), name: text("name"), country: text("country"), notes: text("notes") };
  const errors: CoffeeErrors = {};
  for (const issue of schema.safeParse(values).error?.issues ?? []) {
    errors[issue.path[0] as keyof CoffeeValues] ??= issue.message;
  }
  return { values, errors };
}
