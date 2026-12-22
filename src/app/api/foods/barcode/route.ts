import { z } from "zod";
import { hasAdultAttestation } from "@/lib/auth/adult-attestation";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { normalizeBarcode } from "@/lib/foods/barcode";
import {
  FoodProductLookupError,
  lookupOpenFoodFacts,
  type FoodProductPreview,
} from "@/lib/foods/open-food-facts";
import { getOpenFoodFactsConfig } from "@/lib/foods/open-food-facts-config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const bodySchema = z.object({ barcode: z.string().trim().min(1).max(32) });
const catalogFoodFields =
  "id, barcode, name, brand, image_url, ingredients_text, allergens_text, additives_text, basis_quantity, basis_unit, calories_kcal, protein_g, carbs_g, fat_g, saturated_fat_g, sugars_g, fiber_g, salt_g, sodium_mg, weight_state, source_name, source_reference, source_updated_at, fetched_at";

function safeText(value: string | null, maximum: number) {
  return value?.slice(0, maximum) ?? null;
}

function safeImageUrl(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      !(
        url.hostname === "openfoodfacts.org" ||
        url.hostname.endsWith(".openfoodfacts.org")
      )
    ) {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

function previewFromCatalog(food: {
  id: string;
  barcode: string | null;
  name: string;
  brand: string | null;
  image_url: string | null;
  ingredients_text: string | null;
  allergens_text: string | null;
  additives_text: string | null;
  basis_quantity: number | string;
  basis_unit: string;
  calories_kcal: number | string | null;
  protein_g: number | string | null;
  carbs_g: number | string | null;
  fat_g: number | string | null;
  saturated_fat_g: number | string | null;
  sugars_g: number | string | null;
  fiber_g: number | string | null;
  salt_g: number | string | null;
  sodium_mg: number | string | null;
  weight_state: FoodProductPreview["weightState"];
  source_name: string;
  source_reference: string | null;
  source_updated_at: string | null;
  fetched_at: string | null;
}) {
  const toNumberOrNull = (value: number | string | null) =>
    value === null ? null : Number(value);
  return {
    foodId: food.id,
    barcode: food.barcode,
    name: food.name,
    brand: food.brand,
    packageQuantity: null,
    imageUrl: safeImageUrl(food.image_url),
    ingredientsText: food.ingredients_text,
    allergensText: food.allergens_text,
    additivesText: food.additives_text,
    basisQuantity: Number(food.basis_quantity),
    basisUnit: food.basis_unit,
    weightState: food.weight_state,
    nutrients: {
      calories_kcal: toNumberOrNull(food.calories_kcal),
      protein_g: toNumberOrNull(food.protein_g),
      carbs_g: toNumberOrNull(food.carbs_g),
      fat_g: toNumberOrNull(food.fat_g),
      saturated_fat_g: toNumberOrNull(food.saturated_fat_g),
      sugars_g: toNumberOrNull(food.sugars_g),
      fiber_g: toNumberOrNull(food.fiber_g),
      salt_g: toNumberOrNull(food.salt_g),
      sodium_mg: toNumberOrNull(food.sodium_mg),
    },
    sourceName: food.source_name,
    sourceReference: food.source_reference,
    sourceUpdatedAt: food.source_updated_at,
    fetchedAt: food.fetched_at,
    cached: true,
  };
}

function apiError(status: number, message: string) {
  return Response.json(
    { error: message },
    {
      status,
      headers: { "Cache-Control": "private, no-store" },
    },
  );
}

export async function POST(request: Request) {
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return apiError(400, "Ingresá un código de barras válido.");
  }
  const parsed = bodySchema.safeParse(input);
  const barcode = parsed.success ? normalizeBarcode(parsed.data.barcode) : null;
  if (!barcode) return apiError(400, "Revisá el código EAN/UPC ingresado.");

  const user = await getAuthenticatedUser();
  if (!user) return apiError(401, "Iniciá sesión para buscar un producto.");
  if (!user.email_confirmed_at) {
    return apiError(403, "Verificá tu email para buscar productos.");
  }
  if (!hasAdultAttestation(user)) {
    return apiError(403, "Confirmá que tenés 18 años o más para continuar.");
  }

  const supabase = await createServerSupabaseClient();
  const { data: cachedFood, error: cachedFoodError } = await supabase
    .from("foods")
    .select(catalogFoodFields)
    .eq("owner_user_id", user.id)
    .eq("barcode", barcode)
    .maybeSingle();

  if (cachedFoodError) {
    console.error("Supabase food lookup failed.", {
      operation: "readCachedFood",
      code: cachedFoodError.code,
    });
    return apiError(503, "No pudimos consultar tu catálogo en este momento.");
  }
  if (cachedFood) {
    return Response.json(
      { product: previewFromCatalog(cachedFood), cached: true },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  }

  if (!getOpenFoodFactsConfig().enabled) {
    return apiError(
      503,
      "La consulta externa está deshabilitada hasta completar la configuración de Open Food Facts. Podés registrar el producto manualmente.",
    );
  }

  const { data: allowed, error: limitError } = await supabase.rpc(
    "claim_food_lookup",
  );
  if (limitError) {
    console.error("Supabase food lookup limit failed.", {
      operation: "claimFoodLookup",
      code: limitError.code,
    });
    return apiError(503, "No pudimos iniciar la búsqueda en este momento.");
  }
  if (!allowed) {
    return apiError(
      429,
      "Llegaste al límite temporal de búsquedas. Esperá un minuto e intentá de nuevo.",
    );
  }

  let product: FoodProductPreview;
  try {
    product = await lookupOpenFoodFacts(barcode);
  } catch (error) {
    if (error instanceof FoodProductLookupError) {
      const status =
        error.kind === "not_found" ? 404 : error.kind === "rate_limited" ? 503 : 502;
      return apiError(status, error.message);
    }
    console.error("Open Food Facts lookup failed.", {
      operation: "lookupProduct",
      code: "unexpected",
    });
    return apiError(502, "No pudimos consultar Open Food Facts.");
  }

  if (!product.name) {
    return Response.json(
      { product: { ...product, foodId: null }, cached: false },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  }

  const { data: savedFood, error: saveError } = await supabase
    .from("foods")
    .upsert(
      {
        owner_user_id: user.id,
        barcode,
        name: product.name.slice(0, 160),
        brand: safeText(product.brand, 120),
        image_url: safeImageUrl(product.imageUrl),
        ingredients_text: safeText(product.ingredientsText, 8_000),
        allergens_text: safeText(product.allergensText, 2_000),
        additives_text: safeText(product.additivesText, 2_000),
        basis_quantity: product.basisQuantity,
        basis_unit: product.basisUnit,
        ...product.nutrients,
        weight_state: "as_sold",
        source_name: product.sourceName,
        source_reference: product.sourceReference,
        source_updated_at: product.sourceUpdatedAt,
        fetched_at: product.fetchedAt,
      },
      { onConflict: "owner_user_id,barcode" },
    )
    .select(catalogFoodFields)
    .single();

  if (saveError) {
    console.error("Supabase food lookup failed.", {
      operation: "saveProductForUser",
      code: saveError.code,
    });
    return apiError(503, "Encontramos el producto, pero no pudimos guardarlo en tu catálogo.");
  }

  return Response.json(
    {
      product: previewFromCatalog(savedFood),
      cached: false,
      notice: "Guardamos la ficha en tu catálogo; todavía no se agregó a una comida.",
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
