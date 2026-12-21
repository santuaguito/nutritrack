import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  resetPasswordForEmail: vi.fn(),
}));

vi.mock("@/lib/supabase/browser", () => ({
  createBrowserSupabaseClient: () => ({
    auth: { resetPasswordForEmail: mocks.resetPasswordForEmail },
  }),
}));

import { requestPasswordResetInBrowser } from "./password-reset";

describe("browser password reset", () => {
  beforeEach(() => {
    mocks.resetPasswordForEmail.mockReset().mockResolvedValue({ error: null });
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "http://localhost:3000");
  });

  it("starts PKCE recovery in the browser and targets the password form", async () => {
    await requestPasswordResetInBrowser("user@example.com");

    expect(mocks.resetPasswordForEmail).toHaveBeenCalledWith(
      "user@example.com",
      {
        redirectTo:
          "http://localhost:3000/auth/callback?next=%2Factualizar-contrasena",
      },
    );
  });

  it("keeps the response generic when Supabase reports an error", async () => {
    mocks.resetPasswordForEmail.mockResolvedValueOnce({
      error: { code: "rate_limit", status: 429 },
    });
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await requestPasswordResetInBrowser("user@example.com");

    expect(response.kind).toBe("info");
    expect(response.message).toContain("Si la cuenta puede recuperarse");
    expect(errorSpy).toHaveBeenCalledWith(
      "Supabase password reset request failed.",
      { code: "rate_limit", status: 429 },
    );

    errorSpy.mockRestore();
  });
});
