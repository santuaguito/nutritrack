import { NextRequest, NextResponse } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const authMocks = vi.hoisted(() => ({
  exchangeCodeForSession: vi.fn(),
}));

vi.mock("@/lib/supabase/env", () => ({
  getSiteUrl: () => "http://localhost:3000",
}));

vi.mock("@/lib/supabase/request-client", () => ({
  copySupabaseResponseHeadersAndCookies: vi.fn(),
  createSupabaseRequestClient: () => ({
    supabase: {
      auth: {
        exchangeCodeForSession: authMocks.exchangeCodeForSession,
      },
    },
    getResponse: () => new NextResponse(),
  }),
}));

import { GET } from "./route";

describe("auth callback", () => {
  beforeEach(() => {
    authMocks.exchangeCodeForSession.mockReset();
    authMocks.exchangeCodeForSession.mockResolvedValue({ error: null });
  });

  it("exchanges the code using the PKCE flow id from the callback URL", async () => {
    const request = new NextRequest(
      "http://localhost:3000/auth/callback?code=test-code&sb_flow_id=flow-12345678",
    );

    await GET(request);

    expect(authMocks.exchangeCodeForSession).toHaveBeenCalledWith("test-code", {
      flowId: "flow-12345678",
    });
  });

  it("keeps backward compatibility with callbacks without a flow id", async () => {
    const request = new NextRequest(
      "http://localhost:3000/auth/callback?code=test-code",
    );

    await GET(request);

    expect(authMocks.exchangeCodeForSession).toHaveBeenCalledWith(
      "test-code",
      undefined,
    );
  });

  it("explains when the PKCE verifier is missing from this browser context", async () => {
    authMocks.exchangeCodeForSession.mockResolvedValueOnce({
      error: { code: "pkce_code_verifier_not_found", status: 400 },
    });
    const request = new NextRequest(
      "http://localhost:3000/auth/callback?code=test-code&sb_flow_id=flow-12345678",
    );

    const response = await GET(request);

    expect(response.headers.get("location")).toBe(
      "http://localhost:3000/login?error=pkce_context",
    );
  });
});
