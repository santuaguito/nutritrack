import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./env", () => ({
  getSupabaseCredentials: () => ({
    url: "https://example.supabase.co",
    key: "test-publishable-key",
  }),
}));

import { createBrowserSupabaseClient } from "./browser";

describe("browser Supabase PKCE storage", () => {
  beforeEach(() => {
    document.cookie.split(";").forEach((cookie) => {
      const name = cookie.split("=")[0]?.trim();
      if (name) document.cookie = `${name}=; Max-Age=0; path=/`;
    });

    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response("{}", {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("persists the recovery verifier in the browser cookie jar", async () => {
    const supabase = createBrowserSupabaseClient();
    const { error } = await supabase.auth.resetPasswordForEmail(
      "user@example.com",
      { redirectTo: "http://localhost:3000/auth/callback" },
    );

    expect(error).toBeNull();
    expect(document.cookie).toMatch(
      /sb-example-auth-token-flow-[A-Za-z0-9_-]+-code-verifier=/,
    );
  });
});
