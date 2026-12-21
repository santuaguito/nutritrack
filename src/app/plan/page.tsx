import {
  PlanManagement,
  type DailyTargetView,
  type PlanItemView,
  type PlanView,
  type PreferencesView,
} from "@/components/plan/plan-management";
import { requireVerifiedUser } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";

function numericOrNull(value: number | string | null): number | null {
  return value === null ? null : Number(value);
}

export default async function PlanPage() {
  const user = await requireVerifiedUser("/plan");
  const supabase = await createServerSupabaseClient();

  const [plansResult, preferencesResult, targetsResult] = await Promise.all([
    supabase
      .from("nutrition_plans")
      .select("id, name, version, starts_on, ends_on, status")
      .eq("user_id", user.id)
      .order("starts_on", { ascending: false })
      .order("version", { ascending: false }),
    supabase
      .from("user_preferences")
      .select(
        "dietary_exclusions, units, water_goal_ml, beef_meals_per_week_limit",
      )
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("daily_targets")
      .select(
        "id, effective_from, calories_kcal, protein_g, carbs_g, fat_g, fiber_g",
      )
      .eq("user_id", user.id)
      .order("effective_from", { ascending: false }),
  ]);

  if (plansResult.error) {
    throw new Error("No se pudieron cargar tus planes.", {
      cause: plansResult.error,
    });
  }
  if (preferencesResult.error) {
    throw new Error("No se pudieron cargar tus preferencias.", {
      cause: preferencesResult.error,
    });
  }
  if (targetsResult.error) {
    throw new Error("No se pudieron cargar tus objetivos diarios.", {
      cause: targetsResult.error,
    });
  }

  const planIds = plansResult.data.map((plan) => plan.id);
  const itemsByPlanId = new Map<string, PlanItemView[]>();

  if (planIds.length > 0) {
    const itemsResult = await supabase
      .from("nutrition_plan_items")
      .select(
        "id, plan_id, weekday, meal_type, description, quantity, unit, weight_state, is_beef",
      )
      .in("plan_id", planIds)
      .order("weekday")
      .order("meal_type");

    if (itemsResult.error) {
      throw new Error("No se pudieron cargar los ítems de tus planes.", {
        cause: itemsResult.error,
      });
    }

    for (const item of itemsResult.data) {
      const current = itemsByPlanId.get(item.plan_id) ?? [];
      current.push({
        id: item.id,
        weekday: item.weekday,
        meal_type: item.meal_type,
        description: item.description,
        quantity: Number(item.quantity),
        unit: item.unit,
        weight_state: item.weight_state,
        is_beef: item.is_beef,
      });
      itemsByPlanId.set(item.plan_id, current);
    }
  }

  const plans: PlanView[] = plansResult.data.map((plan) => ({
    id: plan.id,
    name: plan.name,
    version: plan.version,
    starts_on: plan.starts_on,
    ends_on: plan.ends_on,
    status: plan.status,
    items: itemsByPlanId.get(plan.id) ?? [],
  }));

  const currentPreferences = preferencesResult.data;
  const preferences: PreferencesView | null = currentPreferences
    ? {
        dietary_exclusions: Array.isArray(currentPreferences.dietary_exclusions)
          ? currentPreferences.dietary_exclusions.filter(
              (value): value is string => typeof value === "string",
            )
          : [],
        units: currentPreferences.units,
        water_goal_ml: currentPreferences.water_goal_ml,
        beef_meals_per_week_limit:
          currentPreferences.beef_meals_per_week_limit,
      }
    : null;

  const targets: DailyTargetView[] = targetsResult.data.map((target) => ({
    id: target.id,
    effective_from: target.effective_from,
    calories_kcal: numericOrNull(target.calories_kcal),
    protein_g: numericOrNull(target.protein_g),
    carbs_g: numericOrNull(target.carbs_g),
    fat_g: numericOrNull(target.fat_g),
    fiber_g: numericOrNull(target.fiber_g),
  }));

  return (
    <PlanManagement
      plans={plans}
      preferences={preferences}
      targets={targets}
      today={new Date().toISOString().slice(0, 10)}
    />
  );
}
