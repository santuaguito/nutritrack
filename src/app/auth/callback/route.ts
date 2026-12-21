import { NextResponse, type NextRequest } from "next/server";
import { getSafeRedirectPath } from "@/lib/auth/redirects";
import { getSiteUrl } from "@/lib/supabase/env";
import {
  copySupabaseResponseHeadersAndCookies,
  createSupabaseRequestClient,
} from "@/lib/supabase/request-client";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const destinationPath = getSafeRedirectPath(
    request.nextUrl.searchParams.get("next"),
  );
  const siteUrl = getSiteUrl();

  if (!code) {
    const failureUrl = new URL("/login?error=callback", siteUrl);
    return NextResponse.redirect(failureUrl);
  }

  const { supabase, getResponse } = createSupabaseRequestClient(request);
  const flowId = request.nextUrl.searchParams.get("sb_flow_id");
  const { error } = await supabase.auth.exchangeCodeForSession(
    code,
    flowId ? { flowId } : undefined,
  );
  const destination = error
    ? new URL(
        error.code === "pkce_code_verifier_not_found"
          ? "/login?error=pkce_context"
          : "/login?error=callback",
        siteUrl,
      )
    : new URL(destinationPath, siteUrl);
  const response = NextResponse.redirect(destination);

  copySupabaseResponseHeadersAndCookies(getResponse(), response);

  if (error) {
    console.error(
      "Supabase authentication callback failed.",
      JSON.stringify({
        code: error.code,
        status: error.status,
        hasFlowId: Boolean(flowId),
        verifierCookieCount: request.cookies
          .getAll()
          .filter((cookie) => /-code-verifier$/.test(cookie.name)).length,
      }),
    );
  }

  return response;
}
