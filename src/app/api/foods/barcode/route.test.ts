import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

const mocks = vi.hoisted(() => ({
  createServerSupabaseClient: vi.fn(),
  getAuthenticatedUser: vi.fn(),
  lookupOpenFoodFacts: vi.fn(),
  claimFoodLookup: vi.fn(),
  maybeSingle: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/session", () => ({
  getAuthenticatedUser: mocks.getAuthenticatedUser,
}));
vi.mock("@/lib/foods/open-food-facts", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/lib/foods/open-food-facts")>();
  return {
    ...actual,
    lookupOpenFoodFacts: mocks.lookupOpenFoodFacts,
  };
});
vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: mocks.createServerSupabaseClient,
}));

describe("POST /api/foods/barcode", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("OPEN_FOOD_FACTS_LOOKUP_ENABLED", "false");
    vi.stubEnv("OPEN_FOOD_FACTS_USAGE_FORM_COMPLETED", "false");
    vi.stubEnv("OPEN_FOOD_FACTS_CONTACT_EMAIL", "");
    mocks.getAuthenticatedUser.mockResolvedValue({
      id: "a1111111-1111-4111-8111-111111111111",
      email_confirmed_at: "2026-12-01T00:00:00.000Z",
      user_metadata: { adult_attested_at: "2026-12-01T00:00:00.000Z" },
    });
    mocks.maybeSingle.mockResolvedValue({ data: null, error: null });
    mocks.claimFoodLookup.mockResolvedValue({ data: true, error: null });
    const query = {
      select: vi.fn(),
      eq: vi.fn(),
      maybeSingle: mocks.maybeSingle,
    };
    query.select.mockReturnValue(query);
    query.eq.mockReturnValue(query);
    mocks.createServerSupabaseClient.mockResolvedValue({
      from: vi.fn().mockReturnValue(query),
      rpc: mocks.claimFoodLookup,
    });
  });

  afterEach(() => vi.unstubAllEnvs());

  it("blocks provider calls until external lookup prerequisites are configured", async () => {
    const response = await POST(
      new Request("http://localhost/api/foods/barcode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ barcode: "4006381333931" }),
      }),
    );

    expect(response.status).toBe(503);
    expect(mocks.claimFoodLookup).not.toHaveBeenCalled();
    expect(mocks.lookupOpenFoodFacts).not.toHaveBeenCalled();
  });
});
