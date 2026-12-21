import { describe, expect, it } from "vitest";
import {
  dailyTargetSchema,
  parseDietaryExclusions,
  planItemSchema,
  planSchema,
  preferencesSchema,
} from "./validation";

describe("plan validation", () => {
  it("trims names and rejects an end date before the start date", () => {
    expect(
      planSchema.parse({
        name: "  Plan propio  ",
        startsOn: "2026-01-02",
      }).name,
    ).toBe("Plan propio");

    expect(
      planSchema.safeParse({
        name: "Plan propio",
        startsOn: "2026-01-02",
        endsOn: "2026-01-01",
      }).success,
    ).toBe(false);
  });

  it("rejects impossible dates and invalid quantities", () => {
    expect(
      planSchema.safeParse({
        name: "Plan propio",
        startsOn: "2026-02-30",
      }).success,
    ).toBe(false);

    expect(
      planItemSchema.safeParse({
        planId: "11111111-1111-4111-8111-111111111111",
        weekday: 0,
        mealType: "lunch",
        description: "Arroz",
        quantity: 0,
        unit: "g",
        weightState: "cooked",
        isBeef: false,
      }).success,
    ).toBe(false);
  });
});

describe("preference and target validation", () => {
  it("deduplicates exclusions case-insensitively and bounds the beef limit", () => {
    const result = preferencesSchema.parse({
      dietaryExclusions: ["Pescado", "pescado", "Palta"],
      units: "metric",
      waterGoalMl: 2500,
      beefMealsPerWeekLimit: "3",
    });

    expect(result.dietaryExclusions).toEqual(["Pescado", "Palta"]);
    expect(result.beefMealsPerWeekLimit).toBe(3);
    expect(
      preferencesSchema.safeParse({
        dietaryExclusions: [],
        units: "metric",
        waterGoalMl: 2500,
        beefMealsPerWeekLimit: "8",
      }).success,
    ).toBe(false);
  });

  it("requires an explicit target and preserves unset nutrients as null", () => {
    expect(
      dailyTargetSchema.safeParse({
        effectiveFrom: "2026-01-01",
        caloriesKcal: "",
        proteinG: "",
        carbsG: "",
        fatG: "",
        fiberG: "",
      }).success,
    ).toBe(false);

    expect(
      dailyTargetSchema.parse({
        effectiveFrom: "2026-01-01",
        caloriesKcal: "2000",
        proteinG: "",
        carbsG: "",
        fatG: "",
        fiberG: "",
      }),
    ).toMatchObject({
      caloriesKcal: 2000,
      proteinG: null,
      carbsG: null,
      fatG: null,
      fiberG: null,
    });
  });
});

it("parses editable exclusions without empty entries", () => {
  expect(parseDietaryExclusions("Pescado\n\nPalta, Quesos")).toEqual([
    "Pescado",
    "Palta",
    "Quesos",
  ]);
});
