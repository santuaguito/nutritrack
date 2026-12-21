"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  dailyTargetSchema,
  parseDietaryExclusions,
  planItemSchema,
  planSchema,
  preferencesSchema,
} from "@/lib/plans/validation";
import { referenceDietaryExclusions } from "@/lib/plans/reference-portions";
import { requireVerifiedUser } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type PlanActionState =
  | {
      kind: "success" | "error";
      message: string;
      fieldErrors?: Record<string, string[]>;
    }
  | undefined;

const uuidSchema = z.string().uuid();
const versionSchema = z.object({
  planId: uuidSchema,
  startsOn: z.string().date(),
});
const planMutationSchema = planSchema.extend({ planId: uuidSchema });
const itemMutationSchema = planItemSchema.extend({ itemId: uuidSchema });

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

function invalidInput(error: z.ZodError): PlanActionState {
  return {
    kind: "error",
    message: "Revisá los datos ingresados.",
    fieldErrors: fieldErrors(error),
  };
}

function logDatabaseError(operation: string, error: {
  code?: string;
  status?: number;
}) {
  console.error("Supabase plan request failed.", {
    operation,
    code: error.code,
    status: error.status,
  });
}

function databaseFailure(
  operation: string,
  error: { code?: string; status?: number },
  message: string,
): PlanActionState {
  logDatabaseError(operation, error);
  return { kind: "error", message };
}

async function actionContext() {
  const user = await requireVerifiedUser("/plan");
  const supabase = await createServerSupabaseClient();
  return { supabase, user };
}

async function editablePlan(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  planId: string,
  userId: string,
) {
  const { data: plan, error } = await supabase
    .from("nutrition_plans")
    .select("id, status")
    .eq("id", planId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    return {
      error: databaseFailure(
        "readEditablePlan",
        error,
        "No se pudo verificar el plan.",
      ),
      plan: null,
    };
  }

  if (!plan) {
    return {
      error: {
        kind: "error" as const,
        message: "No encontramos ese plan en tu cuenta.",
      },
      plan: null,
    };
  }

  if (plan.status !== "draft") {
    return {
      error: {
        kind: "error" as const,
        message:
          "Solo se pueden editar borradores. Creá una nueva versión para continuar.",
      },
      plan: null,
    };
  }

  return { error: null, plan };
}

async function enforceBeefLimit(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  userId: string,
  planId: string,
  item: {
    weekday: number;
    mealType: string;
    isBeef: boolean;
  },
  excludingItemId?: string,
): Promise<PlanActionState | null> {
  if (!item.isBeef) {
    return null;
  }

  const { data: preferences, error: preferenceError } = await supabase
    .from("user_preferences")
    .select("beef_meals_per_week_limit")
    .eq("user_id", userId)
    .maybeSingle();

  if (preferenceError) {
    return databaseFailure(
      "readBeefPreference",
      preferenceError,
      "No se pudo verificar el límite semanal de carne vacuna.",
    );
  }

  if (!preferences) {
    return {
      kind: "error",
      message: "No encontramos tus preferencias para verificar este límite.",
    };
  }

  const limit = preferences.beef_meals_per_week_limit;
  if (limit === null || limit === undefined) {
    return null;
  }

  let query = supabase
    .from("nutrition_plan_items")
    .select("id, weekday, meal_type")
    .eq("plan_id", planId)
    .eq("is_beef", true);

  if (excludingItemId) {
    query = query.neq("id", excludingItemId);
  }

  const { data: existingItems, error: itemsError } = await query;
  if (itemsError) {
    return databaseFailure(
      "readBeefItems",
      itemsError,
      "No se pudo verificar la frecuencia de carne vacuna.",
    );
  }

  const existingSlots = new Set(
    existingItems.map(({ weekday, meal_type }) => `${weekday}:${meal_type}`),
  );
  const nextSlot = `${item.weekday}:${item.mealType}`;

  if (!existingSlots.has(nextSlot) && existingSlots.size >= limit) {
    return {
      kind: "error",
      message: `Este plan ya alcanzó el límite de ${limit} comidas con carne vacuna por semana.`,
    };
  }

  return null;
}

export async function createPlanAction(
  _previousState: PlanActionState,
  formData: FormData,
): Promise<PlanActionState> {
  const parsed = planSchema.safeParse({
    name: formString(formData, "name"),
    startsOn: formString(formData, "startsOn"),
    endsOn: formString(formData, "endsOn"),
  });

  if (!parsed.success) {
    return invalidInput(parsed.error);
  }

  const { supabase, user } = await actionContext();
  const { error } = await supabase.from("nutrition_plans").insert({
    user_id: user.id,
    name: parsed.data.name,
    version: 1,
    starts_on: parsed.data.startsOn,
    ends_on: parsed.data.endsOn || null,
    status: "draft",
  });

  if (error) {
    return databaseFailure(
      "createPlan",
      error,
      "No se pudo crear el borrador. Revisá si ya existe esa versión.",
    );
  }

  revalidatePath("/plan");
  return { kind: "success", message: "Se creó el borrador del plan." };
}

export async function updatePlanAction(
  _previousState: PlanActionState,
  formData: FormData,
): Promise<PlanActionState> {
  const parsed = planMutationSchema.safeParse({
    planId: formString(formData, "planId"),
    name: formString(formData, "name"),
    startsOn: formString(formData, "startsOn"),
    endsOn: formString(formData, "endsOn"),
  });

  if (!parsed.success) {
    return invalidInput(parsed.error);
  }

  const { supabase, user } = await actionContext();
  const { data, error } = await supabase
    .from("nutrition_plans")
    .update({
      name: parsed.data.name,
      starts_on: parsed.data.startsOn,
      ends_on: parsed.data.endsOn || null,
    })
    .eq("id", parsed.data.planId)
    .eq("user_id", user.id)
    .eq("status", "draft")
    .select("id")
    .maybeSingle();

  if (error) {
    return databaseFailure(
      "updatePlan",
      error,
      "No se pudo actualizar el borrador.",
    );
  }

  if (!data) {
    return { kind: "error", message: "No encontramos un borrador editable." };
  }

  revalidatePath("/plan");
  return { kind: "success", message: "Se guardaron los cambios del plan." };
}

export async function archivePlanAction(
  _previousState: PlanActionState,
  formData: FormData,
): Promise<PlanActionState> {
  const parsedId = uuidSchema.safeParse(formString(formData, "planId"));
  if (!parsedId.success) {
    return invalidInput(parsedId.error);
  }

  const { supabase, user } = await actionContext();
  const { data, error } = await supabase
    .from("nutrition_plans")
    .update({ status: "archived" })
    .eq("id", parsedId.data)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error) {
    return databaseFailure(
      "archivePlan",
      error,
      "No se pudo archivar el plan.",
    );
  }

  if (!data) {
    return { kind: "error", message: "No encontramos ese plan." };
  }

  revalidatePath("/plan");
  return { kind: "success", message: "El plan quedó archivado." };
}

export async function activatePlanAction(
  _previousState: PlanActionState,
  formData: FormData,
): Promise<PlanActionState> {
  const parsedId = uuidSchema.safeParse(formString(formData, "planId"));
  if (!parsedId.success) {
    return invalidInput(parsedId.error);
  }

  const { supabase, user } = await actionContext();
  const { data, error } = await supabase
    .from("nutrition_plans")
    .update({ status: "active" })
    .eq("id", parsedId.data)
    .eq("user_id", user.id)
    .eq("status", "draft")
    .select("id")
    .maybeSingle();

  if (error) {
    return databaseFailure(
      "activatePlan",
      error,
      "No se pudo activar el plan.",
    );
  }

  if (!data) {
    return { kind: "error", message: "No encontramos un borrador activable." };
  }

  revalidatePath("/plan");
  return { kind: "success", message: "El plan quedó activo." };
}

export async function createPlanVersionAction(
  _previousState: PlanActionState,
  formData: FormData,
): Promise<PlanActionState> {
  const parsed = versionSchema.safeParse({
    planId: formString(formData, "planId"),
    startsOn: formString(formData, "startsOn"),
  });

  if (!parsed.success) {
    return invalidInput(parsed.error);
  }

  const { supabase } = await actionContext();
  const { error } = await supabase.rpc("create_nutrition_plan_version", {
    p_source_plan_id: parsed.data.planId,
    p_starts_on: parsed.data.startsOn,
  });

  if (error) {
    return databaseFailure(
      "createPlanVersion",
      error,
      "No se pudo crear la nueva versión del plan.",
    );
  }

  revalidatePath("/plan");
  return {
    kind: "success",
    message: "Se creó un nuevo borrador con los ítems de la versión anterior.",
  };
}

export async function addPlanItemAction(
  _previousState: PlanActionState,
  formData: FormData,
): Promise<PlanActionState> {
  const parsed = planItemSchema.safeParse({
    planId: formString(formData, "planId"),
    weekday: formString(formData, "weekday"),
    mealType: formString(formData, "mealType"),
    description: formString(formData, "description"),
    quantity: formString(formData, "quantity"),
    unit: formString(formData, "unit"),
    weightState: formString(formData, "weightState"),
    isBeef: formData.has("isBeef"),
  });

  if (!parsed.success) {
    return invalidInput(parsed.error);
  }

  const { supabase, user } = await actionContext();
  const { plan, error: planError } = await editablePlan(
    supabase,
    parsed.data.planId,
    user.id,
  );

  if (planError || !plan) {
    return planError;
  }

  const limitError = await enforceBeefLimit(
    supabase,
    user.id,
    plan.id,
    parsed.data,
  );
  if (limitError) {
    return limitError;
  }

  const { error } = await supabase.from("nutrition_plan_items").insert({
    plan_id: plan.id,
    weekday: parsed.data.weekday,
    meal_type: parsed.data.mealType,
    description: parsed.data.description,
    quantity: parsed.data.quantity,
    unit: parsed.data.unit,
    weight_state: parsed.data.weightState,
    is_beef: parsed.data.isBeef,
  });

  if (error) {
    return databaseFailure(
      "addPlanItem",
      error,
      "No se pudo agregar el ítem al plan.",
    );
  }

  revalidatePath("/plan");
  return { kind: "success", message: "Se agregó el ítem al plan." };
}

export async function updatePlanItemAction(
  _previousState: PlanActionState,
  formData: FormData,
): Promise<PlanActionState> {
  const parsed = itemMutationSchema.safeParse({
    planId: formString(formData, "planId"),
    itemId: formString(formData, "itemId"),
    weekday: formString(formData, "weekday"),
    mealType: formString(formData, "mealType"),
    description: formString(formData, "description"),
    quantity: formString(formData, "quantity"),
    unit: formString(formData, "unit"),
    weightState: formString(formData, "weightState"),
    isBeef: formData.has("isBeef"),
  });

  if (!parsed.success) {
    return invalidInput(parsed.error);
  }

  const { supabase, user } = await actionContext();
  const { plan, error: planError } = await editablePlan(
    supabase,
    parsed.data.planId,
    user.id,
  );

  if (planError || !plan) {
    return planError;
  }

  const limitError = await enforceBeefLimit(
    supabase,
    user.id,
    plan.id,
    parsed.data,
    parsed.data.itemId,
  );
  if (limitError) {
    return limitError;
  }

  const { data, error } = await supabase
    .from("nutrition_plan_items")
    .update({
      weekday: parsed.data.weekday,
      meal_type: parsed.data.mealType,
      description: parsed.data.description,
      quantity: parsed.data.quantity,
      unit: parsed.data.unit,
      weight_state: parsed.data.weightState,
      is_beef: parsed.data.isBeef,
    })
    .eq("id", parsed.data.itemId)
    .eq("plan_id", plan.id)
    .select("id")
    .maybeSingle();

  if (error) {
    return databaseFailure(
      "updatePlanItem",
      error,
      "No se pudo actualizar el ítem del plan.",
    );
  }

  if (!data) {
    return { kind: "error", message: "No encontramos ese ítem del plan." };
  }

  revalidatePath("/plan");
  return { kind: "success", message: "Se actualizó el ítem del plan." };
}

export async function removePlanItemAction(
  _previousState: PlanActionState,
  formData: FormData,
): Promise<PlanActionState> {
  const parsed = z
    .object({ planId: uuidSchema, itemId: uuidSchema })
    .safeParse({
      planId: formString(formData, "planId"),
      itemId: formString(formData, "itemId"),
    });

  if (!parsed.success) {
    return invalidInput(parsed.error);
  }

  const { supabase, user } = await actionContext();
  const { plan, error: planError } = await editablePlan(
    supabase,
    parsed.data.planId,
    user.id,
  );

  if (planError || !plan) {
    return planError;
  }

  const { data, error } = await supabase
    .from("nutrition_plan_items")
    .delete()
    .eq("id", parsed.data.itemId)
    .eq("plan_id", plan.id)
    .select("id")
    .maybeSingle();

  if (error) {
    return databaseFailure(
      "removePlanItem",
      error,
      "No se pudo quitar el ítem del plan.",
    );
  }

  if (!data) {
    return { kind: "error", message: "No encontramos ese ítem del plan." };
  }

  revalidatePath("/plan");
  return { kind: "success", message: "Se quitó el ítem del plan." };
}

export async function updatePreferencesAction(
  _previousState: PlanActionState,
  formData: FormData,
): Promise<PlanActionState> {
  const parsed = preferencesSchema.safeParse({
    dietaryExclusions: parseDietaryExclusions(
      formString(formData, "dietaryExclusions"),
    ),
    units: formString(formData, "units"),
    waterGoalMl: formString(formData, "waterGoalMl"),
    beefMealsPerWeekLimit: formString(formData, "beefMealsPerWeekLimit"),
  });

  if (!parsed.success) {
    return invalidInput(parsed.error);
  }

  const { supabase, user } = await actionContext();
  const { data, error } = await supabase
    .from("user_preferences")
    .update({
      dietary_exclusions: parsed.data.dietaryExclusions,
      units: parsed.data.units,
      water_goal_ml: parsed.data.waterGoalMl,
      beef_meals_per_week_limit: parsed.data.beefMealsPerWeekLimit,
    })
    .eq("user_id", user.id)
    .select("user_id")
    .maybeSingle();

  if (error) {
    return databaseFailure(
      "updatePreferences",
      error,
      "No se pudieron guardar tus preferencias.",
    );
  }

  if (!data) {
    return { kind: "error", message: "No encontramos tus preferencias." };
  }

  revalidatePath("/plan");
  return { kind: "success", message: "Se guardaron tus preferencias." };
}

export async function applyReferencePreferencesAction(
  _previousState: PlanActionState,
  formData: FormData,
): Promise<PlanActionState> {
  void _previousState;
  if (formData.get("intent") !== "apply-reference") {
    return { kind: "error", message: "La solicitud no es válida." };
  }

  const { supabase, user } = await actionContext();
  const { data: current, error: readError } = await supabase
    .from("user_preferences")
    .select("dietary_exclusions")
    .eq("user_id", user.id)
    .maybeSingle();

  if (readError) {
    return databaseFailure(
      "readReferencePreferences",
      readError,
      "No se pudieron leer tus preferencias.",
    );
  }

  if (!current) {
    return { kind: "error", message: "No encontramos tus preferencias." };
  }

  const existing = Array.isArray(current.dietary_exclusions)
    ? current.dietary_exclusions.filter(
        (value): value is string => typeof value === "string",
      )
    : [];
  const combined = [
    ...existing,
    ...referenceDietaryExclusions.filter(
      (value) =>
        !existing.some(
          (existingValue) =>
            existingValue.toLocaleLowerCase() === value.toLocaleLowerCase(),
        ),
    ),
  ];

  const { data: updated, error } = await supabase
    .from("user_preferences")
    .update({
      dietary_exclusions: combined,
      beef_meals_per_week_limit: 3,
    })
    .eq("user_id", user.id)
    .select("user_id")
    .maybeSingle();

  if (error) {
    return databaseFailure(
      "applyReferencePreferences",
      error,
      "No se pudieron aplicar las preferencias de referencia.",
    );
  }

  if (!updated) {
    return { kind: "error", message: "No encontramos tus preferencias." };
  }

  revalidatePath("/plan");
  return {
    kind: "success",
    message:
      "Se agregaron las exclusiones y el límite de referencia; podés editarlos.",
  };
}

export async function saveDailyTargetAction(
  _previousState: PlanActionState,
  formData: FormData,
): Promise<PlanActionState> {
  const parsed = dailyTargetSchema.safeParse({
    effectiveFrom: formString(formData, "effectiveFrom"),
    caloriesKcal: formString(formData, "caloriesKcal"),
    proteinG: formString(formData, "proteinG"),
    carbsG: formString(formData, "carbsG"),
    fatG: formString(formData, "fatG"),
    fiberG: formString(formData, "fiberG"),
  });

  if (!parsed.success) {
    return invalidInput(parsed.error);
  }

  const { supabase, user } = await actionContext();
  const { error } = await supabase
    .from("daily_targets")
    .upsert(
      {
        user_id: user.id,
        effective_from: parsed.data.effectiveFrom,
        calories_kcal: parsed.data.caloriesKcal,
        protein_g: parsed.data.proteinG,
        carbs_g: parsed.data.carbsG,
        fat_g: parsed.data.fatG,
        fiber_g: parsed.data.fiberG,
        source: "user-entered",
        confirmed_at: new Date().toISOString(),
      },
      { onConflict: "user_id,effective_from" },
    );

  if (error) {
    return databaseFailure(
      "saveDailyTarget",
      error,
      "No se pudo guardar el objetivo diario.",
    );
  }

  revalidatePath("/plan");
  return {
    kind: "success",
    message: "Se guardó el objetivo indicado para esa fecha.",
  };
}

export async function removeDailyTargetAction(
  _previousState: PlanActionState,
  formData: FormData,
): Promise<PlanActionState> {
  const parsedId = uuidSchema.safeParse(formString(formData, "targetId"));
  if (!parsedId.success) {
    return invalidInput(parsedId.error);
  }

  const { supabase, user } = await actionContext();
  const { data, error } = await supabase
    .from("daily_targets")
    .delete()
    .eq("id", parsedId.data)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error) {
    return databaseFailure(
      "removeDailyTarget",
      error,
      "No se pudo quitar ese objetivo diario.",
    );
  }

  if (!data) {
    return { kind: "error", message: "No encontramos ese objetivo diario." };
  }

  revalidatePath("/plan");
  return { kind: "success", message: "Se quitó el objetivo diario." };
}
