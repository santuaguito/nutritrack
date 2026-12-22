import { FoodLog } from "@/components/foods/food-log";
import { requireVerifiedUser } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type SearchParams = { q?: string | string[] };
type MealItemRow = {
  id: string;
  food_id: string | null;
  food_name_snapshot: string;
  quantity: number | string;
  quantity_unit: string;
  weight_state: string;
  preparation: string | null;
  calories_kcal: number | string | null;
  protein_g: number | string | null;
  carbs_g: number | string | null;
  fat_g: number | string | null;
  nutrition_source: string | null;
  confirmed_by_user: boolean;
};

function firstString(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function FoodPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const user = await requireVerifiedUser("/alimentacion");
  const params = await searchParams;
  const rawQuery = firstString(params.q)?.trim() ?? "";
  const query = rawQuery.replace(/[^\p{L}\p{N}\s-]/gu, " ").trim().slice(0, 60);
  const supabase = await createServerSupabaseClient();

  let foodsQuery = supabase
    .from("foods")
    .select("*")
    .order("name", { ascending: true })
    .limit(200);
  if (query) {
    foodsQuery = foodsQuery.or(
      `name.ilike.%${query}%,brand.ilike.%${query}%`,
    );
  }

  const [foodsResult, mealsResult] = await Promise.all([
    foodsQuery,
    supabase
      .from("meals")
      .select("*, meal_items(*)")
      .eq("user_id", user.id)
      .order("consumed_at", { ascending: false })
      .limit(30),
  ]);

  if (foodsResult.error) {
    throw new Error("No se pudo cargar el catálogo de alimentos.", {
      cause: foodsResult.error,
    });
  }
  if (mealsResult.error) {
    throw new Error("No se pudieron cargar tus comidas.", {
      cause: mealsResult.error,
    });
  }

  return (
    <FoodLog
      foods={foodsResult.data.map((food) => ({
        id: food.id,
        name: food.name,
        brand: food.brand,
        barcode: food.barcode,
        basis_quantity: Number(food.basis_quantity),
        basis_unit: food.basis_unit,
        weight_state: food.weight_state,
        calories_kcal:
          food.calories_kcal === null ? null : Number(food.calories_kcal),
        protein_g: food.protein_g === null ? null : Number(food.protein_g),
        carbs_g: food.carbs_g === null ? null : Number(food.carbs_g),
        fat_g: food.fat_g === null ? null : Number(food.fat_g),
        source_name: food.source_name,
        source_reference: food.source_reference,
      }))}
      meals={mealsResult.data.map((meal) => ({
        id: meal.id,
        consumed_at: meal.consumed_at,
        meal_type: meal.meal_type,
        notes: meal.notes,
        items: ((meal.meal_items ?? []) as MealItemRow[]).map((item) => ({
          id: item.id,
          food_id: item.food_id,
          food_name_snapshot: item.food_name_snapshot,
          quantity: Number(item.quantity),
          quantity_unit: item.quantity_unit,
          weight_state: item.weight_state,
          preparation: item.preparation,
          calories_kcal:
            item.calories_kcal === null ? null : Number(item.calories_kcal),
          protein_g: item.protein_g === null ? null : Number(item.protein_g),
          carbs_g: item.carbs_g === null ? null : Number(item.carbs_g),
          fat_g: item.fat_g === null ? null : Number(item.fat_g),
          nutrition_source: item.nutrition_source,
          confirmed_by_user: item.confirmed_by_user,
        })),
      }))}
      searchQuery={query}
    />
  );
}
