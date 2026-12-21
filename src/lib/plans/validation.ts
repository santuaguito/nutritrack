import { z } from "zod";

const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Ingresá una fecha válida.")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, "Ingresá una fecha válida.");

const positiveNumberSchema = z.coerce.number().finite().positive();
const nonNegativeNumberSchema = z.preprocess(
  (value) => (value === "" || value === null || value === undefined ? null : Number(value)),
  z.number().finite().nonnegative().nullable(),
);

export const planSchema = z
  .object({
    name: z.string().trim().min(1, "Ingresá un nombre.").max(80),
    startsOn: isoDateSchema,
    endsOn: z.union([z.literal(""), isoDateSchema]).optional(),
  })
  .refine(
    ({ startsOn, endsOn }) => !endsOn || endsOn === "" || endsOn >= startsOn,
    {
      path: ["endsOn"],
      message: "La fecha de fin no puede ser anterior a la de inicio.",
    },
  );

export const planItemSchema = z.object({
  planId: z.string().uuid(),
  itemId: z.string().uuid().optional(),
  weekday: z.coerce.number().int().min(0).max(6),
  mealType: z.enum(["breakfast", "lunch", "snack", "dinner"]),
  description: z.string().trim().min(1, "Describí el alimento.").max(160),
  quantity: positiveNumberSchema,
  unit: z.string().trim().min(1, "Ingresá una unidad.").max(24),
  weightState: z.enum(["raw", "cooked", "dry", "as_sold", "portion"]),
  isBeef: z.boolean(),
});

export const preferencesSchema = z.object({
  dietaryExclusions: z
    .array(z.string().trim().min(1).max(80))
    .max(30)
    .transform((values) => {
      const seen = new Set<string>();
      return values.filter((value) => {
        const key = value.toLocaleLowerCase();
        if (seen.has(key)) {
          return false;
        }
        seen.add(key);
        return true;
      });
    }),
  units: z.enum(["metric", "imperial"]),
  waterGoalMl: z.coerce.number().int().positive(),
  beefMealsPerWeekLimit: z.preprocess(
    (value) => (value === "" || value === null || value === undefined ? null : Number(value)),
    z.number().int().min(0).max(7).nullable(),
  ),
});

export const dailyTargetSchema = z
  .object({
    effectiveFrom: isoDateSchema,
    caloriesKcal: nonNegativeNumberSchema,
    proteinG: nonNegativeNumberSchema,
    carbsG: nonNegativeNumberSchema,
    fatG: nonNegativeNumberSchema,
    fiberG: nonNegativeNumberSchema,
  })
  .refine(
    ({ caloriesKcal, proteinG, carbsG, fatG, fiberG }) =>
      [caloriesKcal, proteinG, carbsG, fatG, fiberG].some(
        (value) => value !== null,
      ),
    {
      path: ["caloriesKcal"],
      message: "Ingresá al menos un objetivo; no completamos valores por defecto.",
    },
  );

export function parseDietaryExclusions(value: string) {
  return value
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean);
}
