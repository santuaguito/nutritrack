import { afterEach, describe, expect, it, vi } from "vitest";
import {
  FoodProductLookupError,
  lookupOpenFoodFacts,
  normalizeOpenFoodFactsProduct,
} from "./open-food-facts";

vi.mock("server-only", () => ({}));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("normalizeOpenFoodFactsProduct", () => {
  it("keeps missing nutrients null, converts kJ, and carries provenance", () => {
    const result = normalizeOpenFoodFactsProduct(
      "4006381333931",
      {
        product_name: "Producto de prueba",
        brands: "Marca",
        allergens_tags: ["es:leche"],
        additives_tags: [],
        nutriments: {
          "energy-kj_100g": 418.4,
          proteins_100g: 4,
          fat_100g: 2,
          sodium_100g: 0.1,
        },
        last_modified_t: 1_700_000_000,
      },
      new Date("2026-12-20T12:00:00.000Z"),
    );

    expect(result).toMatchObject({
      name: "Producto de prueba",
      brand: "Marca",
      basisQuantity: 100,
      basisUnit: "g",
      sourceName: "Open Food Facts",
      nutrients: {
        calories_kcal: 100,
        protein_g: 4,
        fat_g: 2,
        sodium_mg: 100,
        carbs_g: null,
        fiber_g: null,
      },
    });
    expect(result.sourceReference).toContain("4006381333931");
  });

  it("uses a milliliter base when only 100 ml values exist", () => {
    const result = normalizeOpenFoodFactsProduct("12345670", {
      nutriments: { proteins_100ml: 3 },
    });

    expect(result.basisUnit).toBe("ml");
    expect(result.nutrients.protein_g).toBe(3);
  });
});

describe("lookupOpenFoodFacts", () => {
  it("requests a scoped field list with an identifying User-Agent", async () => {
    vi.stubEnv("OPEN_FOOD_FACTS_LOOKUP_ENABLED", "true");
    vi.stubEnv("OPEN_FOOD_FACTS_USAGE_FORM_COMPLETED", "true");
    vi.stubEnv("OPEN_FOOD_FACTS_CONTACT_EMAIL", "nutritrack@example.com");
    const request = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ product: { product_name: "Leche" } }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", request);

    await lookupOpenFoodFacts("4006381333931");

    const [url, options] = request.mock.calls[0] as [URL, RequestInit];
    expect(String(url)).toContain("/api/v3.6/product/4006381333931.json");
    expect(String(url.searchParams.get("fields"))).toContain("nutriments");
    expect(new Headers(options.headers).get("User-Agent")).toBe(
      "NutriTrack/0.1.0 (nutritrack@example.com)",
    );
  });

  it("distinguishes missing products from provider outages", async () => {
    vi.stubEnv("OPEN_FOOD_FACTS_LOOKUP_ENABLED", "true");
    vi.stubEnv("OPEN_FOOD_FACTS_USAGE_FORM_COMPLETED", "true");
    vi.stubEnv("OPEN_FOOD_FACTS_CONTACT_EMAIL", "nutritrack@example.com");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ status: "failure" }), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
      ),
    );
    await expect(lookupOpenFoodFacts("4006381333931")).rejects.toMatchObject({
      kind: "not_found",
    });

    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 503 })));
    await expect(lookupOpenFoodFacts("4006381333931")).rejects.toBeInstanceOf(
      FoodProductLookupError,
    );
  });
});
