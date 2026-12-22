export const nutrientFields = [
  "calories_kcal",
  "protein_g",
  "carbs_g",
  "fat_g",
  "saturated_fat_g",
  "sugars_g",
  "fiber_g",
  "salt_g",
  "sodium_mg",
] as const;

export type NutrientField = (typeof nutrientFields)[number];
export type NutrientValues = Record<NutrientField, number | null>;

export function emptyNutrients(): NutrientValues {
  return Object.fromEntries(
    nutrientFields.map((field) => [field, null]),
  ) as NutrientValues;
}

export function nutrientsForAmount(
  nutrientsPerBasis: NutrientValues,
  basisQuantity: number,
  amount: number,
): NutrientValues {
  if (!Number.isFinite(basisQuantity) || basisQuantity <= 0) {
    throw new RangeError("La base nutricional debe ser mayor que cero.");
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new RangeError("La cantidad debe ser mayor que cero.");
  }

  const factor = amount / basisQuantity;
  return Object.fromEntries(
    nutrientFields.map((field) => {
      const value = nutrientsPerBasis[field];
      return [field, value === null ? null : roundNutrient(value * factor)];
    }),
  ) as NutrientValues;
}

function roundNutrient(value: number) {
  return Math.round((value + Number.EPSILON) * 10_000) / 10_000;
}
