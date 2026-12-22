import { getOpenFoodFactsConfig } from "./open-food-facts-config";
import { emptyNutrients, type NutrientValues } from "./nutrition";

const productFields = [
  "code",
  "product_name",
  "brands",
  "quantity",
  "ingredients_text",
  "allergens",
  "allergens_tags",
  "additives_tags",
  "image_front_url",
  "nutriments",
  "last_modified_t",
].join(",");

export type FoodProductPreview = {
  foodId: string | null;
  barcode: string;
  name: string | null;
  brand: string | null;
  packageQuantity: string | null;
  imageUrl: string | null;
  ingredientsText: string | null;
  allergensText: string | null;
  additivesText: string | null;
  basisQuantity: 100;
  basisUnit: "g" | "ml";
  weightState: "as_sold";
  nutrients: NutrientValues;
  sourceName: "Open Food Facts";
  sourceReference: string;
  sourceUpdatedAt: string | null;
  fetchedAt: string;
};

export class FoodProductLookupError extends Error {
  constructor(
    readonly kind: "not_found" | "rate_limited" | "unavailable",
    message: string,
  ) {
    super(message);
    this.name = "FoodProductLookupError";
  }
}

type OpenFoodFactsProduct = {
  code?: unknown;
  product_name?: unknown;
  brands?: unknown;
  quantity?: unknown;
  image_front_url?: unknown;
  ingredients_text?: unknown;
  allergens?: unknown;
  allergens_tags?: unknown;
  additives_tags?: unknown;
  nutriments?: unknown;
  last_modified_t?: unknown;
};

function textOrNull(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const text = value.trim();
  return text ? text : null;
}

function tagsOrText(value: unknown) {
  if (typeof value === "string") return textOrNull(value);
  if (!Array.isArray(value)) return null;
  const tags = value.filter((tag): tag is string => typeof tag === "string");
  return tags.length ? tags.join(", ") : null;
}

function amountOrNull(value: unknown) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    return null;
  }
  return value;
}

function readNutrient(
  nutriments: Record<string, unknown>,
  name: string,
  basis: "100g" | "100ml",
) {
  return amountOrNull(nutriments[`${name}_${basis}`]);
}

function hasNutritionBasis(
  nutriments: Record<string, unknown>,
  basis: "100g" | "100ml",
) {
  return ["energy-kcal", "energy-kj", "proteins", "carbohydrates", "fat", "fiber"]
    .some((key) => amountOrNull(nutriments[`${key}_${basis}`]) !== null);
}

function normalizeNutrients(
  rawNutriments: unknown,
  basis: "100g" | "100ml",
): NutrientValues {
  const result = emptyNutrients();
  if (!rawNutriments || typeof rawNutriments !== "object") return result;
  const nutriments = rawNutriments as Record<string, unknown>;

  result.calories_kcal = readNutrient(nutriments, "energy-kcal", basis);
  if (result.calories_kcal === null) {
    const kilojoules = readNutrient(nutriments, "energy-kj", basis);
    result.calories_kcal =
      kilojoules === null ? null : Math.round((kilojoules / 4.184) * 10_000) / 10_000;
  }
  result.protein_g = readNutrient(nutriments, "proteins", basis);
  result.carbs_g = readNutrient(nutriments, "carbohydrates", basis);
  result.fat_g = readNutrient(nutriments, "fat", basis);
  result.saturated_fat_g = readNutrient(nutriments, "saturated-fat", basis);
  result.sugars_g = readNutrient(nutriments, "sugars", basis);
  result.fiber_g = readNutrient(nutriments, "fiber", basis);
  result.salt_g = readNutrient(nutriments, "salt", basis);
  const sodiumInGrams = readNutrient(nutriments, "sodium", basis);
  result.sodium_mg = sodiumInGrams === null ? null : sodiumInGrams * 1000;

  return result;
}

export function normalizeOpenFoodFactsProduct(
  barcode: string,
  product: OpenFoodFactsProduct,
  now = new Date(),
): FoodProductPreview {
  const rawNutriments =
    product.nutriments && typeof product.nutriments === "object"
      ? (product.nutriments as Record<string, unknown>)
      : {};
  const hasGrams = hasNutritionBasis(rawNutriments, "100g");
  const hasMilliliters = hasNutritionBasis(rawNutriments, "100ml");
  const basisUnit = !hasGrams && hasMilliliters ? "ml" : "g";
  const basisKey = basisUnit === "ml" ? "100ml" : "100g";
  const modified = amountOrNull(product.last_modified_t);

  return {
    foodId: null,
    barcode,
    name: textOrNull(product.product_name),
    brand: textOrNull(product.brands),
    packageQuantity: textOrNull(product.quantity),
    imageUrl: textOrNull(product.image_front_url),
    ingredientsText: textOrNull(product.ingredients_text),
    allergensText:
      textOrNull(product.allergens) ?? tagsOrText(product.allergens_tags),
    additivesText: tagsOrText(product.additives_tags),
    basisQuantity: 100,
    basisUnit,
    weightState: "as_sold",
    nutrients: normalizeNutrients(rawNutriments, basisKey),
    sourceName: "Open Food Facts",
    sourceReference: `https://world.openfoodfacts.org/product/${barcode}`,
    sourceUpdatedAt:
      modified === null ? null : new Date(modified * 1000).toISOString(),
    fetchedAt: now.toISOString(),
  };
}

export async function lookupOpenFoodFacts(
  barcode: string,
): Promise<FoodProductPreview> {
  const config = getOpenFoodFactsConfig();
  if (!config.enabled) {
    throw new FoodProductLookupError(
      "unavailable",
      "La consulta externa de Open Food Facts no está habilitada.",
    );
  }

  const url = new URL(
    `https://world.openfoodfacts.org/api/v3.6/product/${encodeURIComponent(barcode)}.json`,
  );
  url.searchParams.set("fields", productFields);
  url.searchParams.set("lc", "es");
  url.searchParams.set("cc", "ar");

  let response: Response;
  try {
    response = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": `NutriTrack/0.1.0 (${config.contactEmail})`,
      },
      signal: AbortSignal.timeout(5_000),
      next: { revalidate: 60 * 60 * 12 },
    });
  } catch (error) {
    throw new FoodProductLookupError(
      "unavailable",
      error instanceof DOMException && error.name === "TimeoutError"
        ? "Open Food Facts tardó demasiado en responder."
        : "No pudimos conectar con Open Food Facts.",
    );
  }

  if (response.status === 429 || response.status === 503) {
    throw new FoodProductLookupError(
      "rate_limited",
      "Open Food Facts está limitando temporalmente las consultas.",
    );
  }
  if (!response.ok) {
    throw new FoodProductLookupError(
      "unavailable",
      "Open Food Facts no está disponible en este momento.",
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new FoodProductLookupError(
      "unavailable",
      "Open Food Facts devolvió una respuesta que no pudimos leer.",
    );
  }

  if (!payload || typeof payload !== "object") {
    throw new FoodProductLookupError(
      "unavailable",
      "Open Food Facts devolvió una respuesta inesperada.",
    );
  }
  const body = payload as { product?: unknown };
  if (!body.product || typeof body.product !== "object") {
    throw new FoodProductLookupError(
      "not_found",
      "No encontramos ese código en Open Food Facts.",
    );
  }

  return normalizeOpenFoodFactsProduct(
    barcode,
    body.product as OpenFoodFactsProduct,
  );
}
