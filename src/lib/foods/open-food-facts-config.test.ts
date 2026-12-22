import { afterEach, describe, expect, it, vi } from "vitest";
import { getOpenFoodFactsConfig } from "./open-food-facts-config";

vi.mock("server-only", () => ({}));

afterEach(() => vi.unstubAllEnvs());

describe("getOpenFoodFactsConfig", () => {
  it("keeps external lookups disabled until every prerequisite is configured", () => {
    vi.stubEnv("OPEN_FOOD_FACTS_LOOKUP_ENABLED", "true");
    vi.stubEnv("OPEN_FOOD_FACTS_USAGE_FORM_COMPLETED", "true");
    vi.stubEnv("OPEN_FOOD_FACTS_CONTACT_EMAIL", "not-an-email");

    expect(getOpenFoodFactsConfig()).toEqual({ enabled: false });
  });

  it("does not enable requests before the API usage form is completed", () => {
    vi.stubEnv("OPEN_FOOD_FACTS_LOOKUP_ENABLED", "true");
    vi.stubEnv("OPEN_FOOD_FACTS_USAGE_FORM_COMPLETED", "false");
    vi.stubEnv("OPEN_FOOD_FACTS_CONTACT_EMAIL", "nutritrack@example.com");

    expect(getOpenFoodFactsConfig()).toEqual({ enabled: false });
  });

  it("requires explicit enablement, completed usage form, and valid contact email", () => {
    vi.stubEnv("OPEN_FOOD_FACTS_LOOKUP_ENABLED", "true");
    vi.stubEnv("OPEN_FOOD_FACTS_USAGE_FORM_COMPLETED", "true");
    vi.stubEnv("OPEN_FOOD_FACTS_CONTACT_EMAIL", "nutritrack@example.com");

    expect(getOpenFoodFactsConfig()).toEqual({
      enabled: true,
      contactEmail: "nutritrack@example.com",
    });
  });
});
