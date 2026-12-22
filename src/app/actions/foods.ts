"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireVerifiedUser } from "@/lib/auth/session";
import { nutrientsForAmount, type NutrientValues } from "@/lib/foods/nutrition";
import {
  foodSchema,
  itemMutationSchema,
  mealItemSchema,
  mealSchema,
} from "@/lib/foods/validation";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type FoodActionState =
  | {
      kind: "success" | "error";
      message: string;
      fieldErrors?: Record<string, string[]>;
    }
  | undefined;

function formString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function fieldErrors(error: z.ZodError) {
  return error.issues.reduce<Record<string, string[]>>((result, issue) => {
    const field = issue.path[0];
    if (typeof field === "string") {
      result[field] ??= [];
      result[field].push(issue.message);
    }
    return result;
  }, {});
}

function invalidInput(error: z.ZodError): FoodActionState {
  return {
    kind: "error",
    message: "Revisá los datos ingresados.",
    fieldErrors: fieldErrors(error),
  };
}

function databaseFailure(
  operation: string,
  error: { code?: string; status?: number },
  message: string,
): FoodActionState {
  console.error("Supabase food request failed.", {
    operation,
    code: error.code,
    status: error.status,
  });
  return { kind: "error", message };
}

function parsedMealValues(formData: FormData) {
  const raw = {
    mealId: formString(formData, "mealId") || undefined,
    consumedAt: formString(formData, "consumedAt"),
    mealType: formString(formData, "mealType"),
    notes: formString(formData, "notes"),
  };
  const parsed = mealSchema.safeParse(raw);
  if (!parsed.success) return { error: invalidInput(parsed.error), value: null };
  const consumedAt = new Date(parsed.data.consumedAt);
  if (!Number.isFinite(consumedAt.getTime())) {
    return {
      error: {
        kind: "error" as const,
        message: "Ingresá una fecha y hora válidas.",
      },
      value: null,
    };
  }
  return {
    error: null,
    value: { ...parsed.data, consumedAt: consumedAt.toISOString() },
  };
}

export async function createFoodAction(
  _previousState: FoodActionState,
  formData: FormData,
): Promise<FoodActionState> {
  const parsed = foodSchema.safeParse({
    name: formString(formData, "name"),
    brand: formString(formData, "brand"),
    basisQuantity: formString(formData, "basisQuantity"),
    basisUnit: formString(formData, "basisUnit"),
    weightState: formString(formData, "weightState"),
    ingredientsText: formString(formData, "ingredientsText"),
    allergensText: formString(formData, "allergensText"),
    additivesText: formString(formData, "additivesText"),
    sourceName: formString(formData, "sourceName"),
    sourceReference: formString(formData, "sourceReference"),
    caloriesKcal: formString(formData, "caloriesKcal"),
    proteinG: formString(formData, "proteinG"),
    carbsG: formString(formData, "carbsG"),
    fatG: formString(formData, "fatG"),
    saturatedFatG: formString(formData, "saturatedFatG"),
    sugarsG: formString(formData, "sugarsG"),
    fiberG: formString(formData, "fiberG"),
    saltG: formString(formData, "saltG"),
    sodiumMg: formString(formData, "sodiumMg"),
  });
  if (!parsed.success) return invalidInput(parsed.error);

  const user = await requireVerifiedUser("/alimentacion");
  const supabase = await createServerSupabaseClient();
  const values = parsed.data;
  const { error } = await supabase.from("foods").insert({
    owner_user_id: user.id,
    name: values.name,
    brand: values.brand,
    basis_quantity: values.basisQuantity,
    basis_unit: values.basisUnit,
    weight_state: values.weightState,
    ingredients_text: values.ingredientsText,
    allergens_text: values.allergensText,
    additives_text: values.additivesText,
    source_name: values.sourceName,
    source_reference: values.sourceReference,
    calories_kcal: values.caloriesKcal,
    protein_g: values.proteinG,
    carbs_g: values.carbsG,
    fat_g: values.fatG,
    saturated_fat_g: values.saturatedFatG,
    sugars_g: values.sugarsG,
    fiber_g: values.fiberG,
    salt_g: values.saltG,
    sodium_mg: values.sodiumMg,
  });

  if (error) {
    return databaseFailure("createFood", error, "No se pudo guardar el alimento.");
  }
  revalidatePath("/alimentacion");
  return { kind: "success", message: "El alimento se agregó a tu catálogo." };
}

export async function createMealAction(
  _previousState: FoodActionState,
  formData: FormData,
): Promise<FoodActionState> {
  const parsed = parsedMealValues(formData);
  if (parsed.error || !parsed.value) return parsed.error;
  const user = await requireVerifiedUser("/alimentacion");
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("meals").insert({
    user_id: user.id,
    consumed_at: parsed.value.consumedAt,
    meal_type: parsed.value.mealType,
    notes: parsed.value.notes,
  });
  if (error) {
    return databaseFailure("createMeal", error, "No se pudo guardar la comida.");
  }
  revalidatePath("/alimentacion");
  return { kind: "success", message: "La comida se guardó." };
}

export async function updateMealAction(
  _previousState: FoodActionState,
  formData: FormData,
): Promise<FoodActionState> {
  const parsed = parsedMealValues(formData);
  if (parsed.error || !parsed.value?.mealId) {
    return (
      parsed.error ?? { kind: "error", message: "No encontramos esa comida." }
    );
  }
  const user = await requireVerifiedUser("/alimentacion");
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("meals")
    .update({
      consumed_at: parsed.value.consumedAt,
      meal_type: parsed.value.mealType,
      notes: parsed.value.notes,
    })
    .eq("id", parsed.value.mealId)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();
  if (error) {
    return databaseFailure("updateMeal", error, "No se pudo actualizar la comida.");
  }
  if (!data) return { kind: "error", message: "No encontramos esa comida." };
  revalidatePath("/alimentacion");
  return { kind: "success", message: "Se actualizaron los datos de la comida." };
}

export async function deleteMealAction(
  _previousState: FoodActionState,
  formData: FormData,
): Promise<FoodActionState> {
  const mealId = z.string().uuid().safeParse(formString(formData, "mealId"));
  if (!mealId.success) return invalidInput(mealId.error);
  const user = await requireVerifiedUser("/alimentacion");
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("meals")
    .delete()
    .eq("id", mealId.data)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();
  if (error) {
    return databaseFailure("deleteMeal", error, "No se pudo eliminar la comida.");
  }
  if (!data) return { kind: "error", message: "No encontramos esa comida." };
  revalidatePath("/alimentacion");
  return { kind: "success", message: "La comida se eliminó." };
}

export async function addMealItemAction(
  _previousState: FoodActionState,
  formData: FormData,
): Promise<FoodActionState> {
  const parsed = mealItemSchema.safeParse({
    mealId: formString(formData, "mealId"),
    foodId: formString(formData, "foodId"),
    quantity: formString(formData, "quantity"),
    preparation: formString(formData, "preparation"),
  });
  if (!parsed.success) return invalidInput(parsed.error);

  const user = await requireVerifiedUser("/alimentacion");
  const supabase = await createServerSupabaseClient();
  const [{ data: meal, error: mealError }, { data: food, error: foodError }] =
    await Promise.all([
      supabase
        .from("meals")
        .select("id")
        .eq("id", parsed.data.mealId)
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("foods")
        .select("*")
        .eq("id", parsed.data.foodId)
        .maybeSingle(),
    ]);

  if (mealError) {
    return databaseFailure("readMealForItem", mealError, "No se pudo verificar la comida.");
  }
  if (!meal) return { kind: "error", message: "No encontramos esa comida." };
  if (foodError) {
    return databaseFailure("readFoodForItem", foodError, "No se pudo leer el alimento.");
  }
  if (!food) return { kind: "error", message: "No encontramos ese alimento." };

  const nutrients = nutrientsForAmount(
    {
      calories_kcal: food.calories_kcal === null ? null : Number(food.calories_kcal),
      protein_g: food.protein_g === null ? null : Number(food.protein_g),
      carbs_g: food.carbs_g === null ? null : Number(food.carbs_g),
      fat_g: food.fat_g === null ? null : Number(food.fat_g),
      saturated_fat_g:
        food.saturated_fat_g === null ? null : Number(food.saturated_fat_g),
      sugars_g: food.sugars_g === null ? null : Number(food.sugars_g),
      fiber_g: food.fiber_g === null ? null : Number(food.fiber_g),
      salt_g: food.salt_g === null ? null : Number(food.salt_g),
      sodium_mg: food.sodium_mg === null ? null : Number(food.sodium_mg),
    },
    Number(food.basis_quantity),
    parsed.data.quantity,
  );
  const source = [food.source_name, food.source_reference].filter(Boolean).join(" · ");
  const { error } = await supabase.from("meal_items").insert({
    meal_id: meal.id,
    food_id: food.id,
    food_name_snapshot: food.name,
    quantity: parsed.data.quantity,
    quantity_unit: food.basis_unit,
    weight_state: food.weight_state,
    preparation: parsed.data.preparation,
    ...nutrients,
    nutrition_source: source,
    confirmed_by_user: true,
  });
  if (error) {
    return databaseFailure("addMealItem", error, "No se pudo agregar el alimento a la comida.");
  }
  revalidatePath("/alimentacion");
  return { kind: "success", message: "El alimento se agregó a la comida." };
}

export async function updateMealItemAction(
  _previousState: FoodActionState,
  formData: FormData,
): Promise<FoodActionState> {
  const parsed = itemMutationSchema.safeParse({
    itemId: formString(formData, "itemId"),
    mealId: formString(formData, "mealId"),
    foodId: formString(formData, "foodId"),
    quantity: formString(formData, "quantity"),
    preparation: formString(formData, "preparation"),
  });
  if (!parsed.success) return invalidInput(parsed.error);

  await requireVerifiedUser("/alimentacion");
  const supabase = await createServerSupabaseClient();
  const { data: current, error: currentError } = await supabase
    .from("meal_items")
    .select("id, food_id")
    .eq("id", parsed.data.itemId)
    .eq("meal_id", parsed.data.mealId)
    .maybeSingle();
  if (currentError) {
    return databaseFailure("readMealItem", currentError, "No se pudo verificar el alimento.");
  }
  if (!current || current.food_id !== parsed.data.foodId) {
    return { kind: "error", message: "No encontramos ese alimento en la comida." };
  }

  const { data: food, error: foodError } = await supabase
    .from("foods")
    .select("*")
    .eq("id", current.food_id)
    .maybeSingle();
  if (foodError) {
    return databaseFailure("readFoodForItemUpdate", foodError, "No se pudo leer el alimento.");
  }
  if (!food) {
    return { kind: "error", message: "El alimento del catálogo ya no está disponible." };
  }

  const nutrients: NutrientValues = nutrientsForAmount(
    {
      calories_kcal: food.calories_kcal === null ? null : Number(food.calories_kcal),
      protein_g: food.protein_g === null ? null : Number(food.protein_g),
      carbs_g: food.carbs_g === null ? null : Number(food.carbs_g),
      fat_g: food.fat_g === null ? null : Number(food.fat_g),
      saturated_fat_g:
        food.saturated_fat_g === null ? null : Number(food.saturated_fat_g),
      sugars_g: food.sugars_g === null ? null : Number(food.sugars_g),
      fiber_g: food.fiber_g === null ? null : Number(food.fiber_g),
      salt_g: food.salt_g === null ? null : Number(food.salt_g),
      sodium_mg: food.sodium_mg === null ? null : Number(food.sodium_mg),
    },
    Number(food.basis_quantity),
    parsed.data.quantity,
  );
  const { data, error } = await supabase
    .from("meal_items")
    .update({
      quantity: parsed.data.quantity,
      quantity_unit: food.basis_unit,
      preparation: parsed.data.preparation,
      ...nutrients,
    })
    .eq("id", parsed.data.itemId)
    .eq("meal_id", parsed.data.mealId)
    .select("id")
    .maybeSingle();
  if (error) {
    return databaseFailure("updateMealItem", error, "No se pudo actualizar el alimento.");
  }
  if (!data) return { kind: "error", message: "No encontramos ese alimento." };
  revalidatePath("/alimentacion");
  return { kind: "success", message: "Se actualizó la cantidad." };
}

export async function deleteMealItemAction(
  _previousState: FoodActionState,
  formData: FormData,
): Promise<FoodActionState> {
  const parsed = z
    .object({ itemId: z.string().uuid(), mealId: z.string().uuid() })
    .safeParse({
      itemId: formString(formData, "itemId"),
      mealId: formString(formData, "mealId"),
    });
  if (!parsed.success) return invalidInput(parsed.error);
  await requireVerifiedUser("/alimentacion");
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("meal_items")
    .delete()
    .eq("id", parsed.data.itemId)
    .eq("meal_id", parsed.data.mealId)
    .select("id")
    .maybeSingle();
  if (error) {
    return databaseFailure("deleteMealItem", error, "No se pudo quitar el alimento.");
  }
  if (!data) {
    return { kind: "error", message: "No encontramos ese alimento en la comida." };
  }
  revalidatePath("/alimentacion");
  return { kind: "success", message: "Se quitó el alimento de la comida." };
}
