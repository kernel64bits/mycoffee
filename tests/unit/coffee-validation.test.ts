import { describe, expect, it } from "vitest";
import { MAX_NOTES, MAX_TEXT, parseCoffee } from "../../src/features/coffees/validation";

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
};

describe("parseCoffee", () => {
  it("trims the fields and normalises line breaks", () => {
    const { values, errors } = parseCoffee(form({ brand: " Lomi ", name: "Sidamo ", notes: "one\r\ntwo\n" }));
    expect(errors).toEqual({});
    expect(values).toEqual({ brand: "Lomi", name: "Sidamo", country: "", notes: "one\ntwo" });
  });
  it("requires a brand and a name", () => {
    expect(parseCoffee(form({ brand: "  " })).errors).toEqual({ brand: "Brand is required.", name: "Name is required." });
  });
  it("limits the length of the fields", () => {
    const long = "x".repeat(MAX_TEXT + 1);
    const { errors } = parseCoffee(form({ brand: long, name: long, country: long, notes: "x".repeat(MAX_NOTES + 1) }));
    expect(Object.keys(errors)).toEqual(["brand", "name", "country", "notes"]);
  });
});
