import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseRequestClient } from "@/lib/supabase/request-client";
import { moduleNavigation } from "@/lib/navigation";

const authenticationPaths = [
  "/login",
  "/registro",
  "/verificar",
  "/olvide-contrasena",
  "/actualizar-contrasena",
  "/auth/callback",
  "/confirmar-edad",
];

function isAuthenticationPath(pathname: string) {
  return authenticationPaths.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

function isPrivatePath(pathname: string) {
  return moduleNavigation.some(
    ({ href }) => pathname === href || pathname.startsWith(`${href}/`),
  );
}

export async function proxy(request: NextRequest) {
  const e2eUserId = request.headers.get("x-nutritrack-e2e-user");
  if (
    process.env.NODE_ENV === "development" &&
    process.env.NUTRITRACK_E2E === "1" &&
    [
      "a1111111-1111-4111-8111-111111111111",
      "b2222222-2222-4222-8222-222222222222",
      "c3333333-3333-4333-8333-333333333333",
      "d4444444-4444-4444-8444-444444444444",
    ].includes(e2eUserId ?? "")
  ) {
    return NextResponse.next();
  }
  const { supabase, getResponse } = createSupabaseRequestClient(request);
  const { data, error } = await supabase.auth.getClaims();
  const noSession = error?.name === "AuthSessionMissingError";
  const invalidToken = error?.name === "AuthInvalidJwtError";

  if (error && !noSession && !invalidToken) {
    throw new Error("No se pudo validar la sesión de Supabase.", {
      cause: error,
    });
  }

  let response = getResponse();

  if (
    isAuthenticationPath(request.nextUrl.pathname) ||
    isPrivatePath(request.nextUrl.pathname)
  ) {
    response.headers.set(
      "Cache-Control",
      "private, no-cache, no-store, must-revalidate, max-age=0",
    );
    response.headers.set("Expires", "0");
    response.headers.set("Pragma", "no-cache");
  }

  if (isPrivatePath(request.nextUrl.pathname) && !data?.claims) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    loginUrl.searchParams.set(
      "next",
      `${request.nextUrl.pathname}${request.nextUrl.search}`,
    );

    const redirectResponse = NextResponse.redirect(loginUrl);
    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie.name, cookie.value, cookie);
    });
    for (const header of ["cache-control", "expires", "pragma"]) {
      const value = response.headers.get(header);
      if (value) {
        redirectResponse.headers.set(header, value);
      }
    }
    response = redirectResponse;
  }

  return response;
}

export const config = {
  matcher: [
    "/alimentacion/:path*",
    "/plan/:path*",
    "/actividad/:path*",
    "/agua/:path*",
    "/mediciones/:path*",
    "/estadisticas/:path*",
    "/perfil/:path*",
    "/login/:path*",
    "/registro/:path*",
    "/verificar/:path*",
    "/olvide-contrasena/:path*",
    "/actualizar-contrasena/:path*",
    "/confirmar-edad/:path*",
    "/auth/callback/:path*",
  ],
};
