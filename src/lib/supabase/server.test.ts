// @vitest-environment node

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getAuthCallbackUrl } from "@/lib/auth/redirects";

const cookieState = vi.hoisted(() => ({
  values: [] as Array<{ name: string; value: string }>,
}));

vi.mock("server-only", () => ({}));

vi.mock("next/headers", () => ({
  cookies: async () => ({
    getAll: () => cookieState.values,
    set: (name: string, value: string) => {
      cookieState.values = [
        ...cookieState.values.filter((cookie) => cookie.name !== name),
        { name, value },
      ];
    },
  }),
}));

vi.mock("./env", () => ({
  getSiteUrl: () => "http://localhost:3000",
  getSupabaseCredentials: () => ({
    url: "https://example.supabase.co",
    key: "test-key",
  }),
}));

import { createServerSupabaseClient } from "./server";

describe("server Supabase PKCE redirects", () => {
  let requestUrl: URL | undefined;

  beforeEach(() => {
    cookieState.values = [];
    requestUrl = undefined;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        requestUrl = new URL(
          typeof input === "string"
            ? input
            : input instanceof URL
              ? input.toString()
              : input.url,
        );
        return new Response("{}", {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("adds the PKCE flow id to password-recovery redirects", async () => {
    const supabase = await createServerSupabaseClient({ writeCookies: true });
    const { error } = await supabase.auth.resetPasswordForEmail(
      "test@example.invalid",
      { redirectTo: getAuthCallbackUrl("/actualizar-contrasena") },
    );

    expect(error).toBeNull();

    const redirectTo = requestUrl?.searchParams.get("redirect_to");
    expect(redirectTo).not.toBeNull();
    expect(new URL(redirectTo ?? "").searchParams.has("sb_flow_id")).toBe(true);
    expect(
      cookieState.values.some((cookie) =>
        /-flow-[A-Za-z0-9_-]+-code-verifier$/.test(cookie.name),
      ),
    ).toBe(true);
  });
});
