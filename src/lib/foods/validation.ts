import { z } from "zod";

const optionalText = (max: number) =>
  z.string().trim().max(max).transform((value) => value || null);
const nullableNutrient = z.preprocess(
  (value) => (value === "" || value === undefined ? null : value),
  z.coerce.number().finite().nonnegative().nullable(),
);

export const foodSchema = z.object({
  name: z.string().trim().min(1).max(160),
  brand: optionalText(120),
  basisQuantity: z.coerce.number().finite().positive().max(1_000_000),
  basisUnit: z.string().trim().min(1).max(24),
  weightState: z.enum(["raw", "cooked", "dry", "as_sold", "portion"]),
  ingredientsText: optionalText(8_000),
  allergensText: optionalText(2_000),
  additivesText: optionalText(2_000),
  sourceName: z.string().trim().min(2).max(120),
  sourceReference: optionalText(1_000),
  caloriesKcal: nullableNutrient,
  proteinG: nullableNutrient,
  carbsG: nullableNutrient,
  fatG: nullableNutrient,
  saturatedFatG: nullableNutrient,
  sugarsG: nullableNutrient,
  fiberG: nullableNutrient,
  saltG: nullableNutrient,
  sodiumMg: nullableNutrient,
});

export const mealSchema = z.object({
  mealId: z.string().uuid().optional(),
  consumedAt: z.string().min(1).max(40),
  mealType: z.enum(["breakfast", "lunch", "snack", "dinner"]),
  notes: optionalText(1_000),
});

export const mealItemSchema = z.object({
  mealId: z.string().uuid(),
  foodId: z.string().uuid(),
  quantity: z.coerce.number().finite().positive().max(1_000_000),
  preparation: optionalText(160),
});

export const itemMutationSchema = mealItemSchema.extend({
  itemId: z.string().uuid(),
});
