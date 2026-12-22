import { describe, expect, it } from "vitest";
import { emptyNutrients, nutrientsForAmount } from "./nutrition";

describe("nutrientsForAmount", () => {
  it("scales known values from the food basis without filling missing data", () => {
    const nutrients = {
      ...emptyNutrients(),
      calories_kcal: 250,
      protein_g: 12.5,
      salt_g: 0,
    };

    expect(nutrientsForAmount(nutrients, 100, 40)).toMatchObject({
      calories_kcal: 100,
      protein_g: 5,
      salt_g: 0,
      carbs_g: null,
      fiber_g: null,
    });
  });

  it("preserves units by scaling per-portion data against its stated basis", () => {
    const nutrients = { ...emptyNutrients(), calories_kcal: 90 };
    expect(nutrientsForAmount(nutrients, 1, 2).calories_kcal).toBe(180);
  });

  it("rejects invalid basis and amount values", () => {
    expect(() => nutrientsForAmount(emptyNutrients(), 0, 1)).toThrow(RangeError);
    expect(() => nutrientsForAmount(emptyNutrients(), 100, 0)).toThrow(RangeError);
  });
});
