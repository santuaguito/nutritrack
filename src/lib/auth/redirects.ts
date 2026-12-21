import { getSiteUrl } from "@/lib/supabase/env";

const authOnlyPaths = [
  "/login",
  "/registro",
  "/verificar",
  "/olvide-contrasena",
  "/auth/callback",
];

export function getSafeRedirectPath(
  candidate: string | null | undefined,
  fallback = "/perfil",
) {
  if (!candidate || !candidate.startsWith("/") || candidate.startsWith("//")) {
    return fallback;
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(candidate, "https://nutritrack.invalid");
  } catch {
    return fallback;
  }

  if (
    parsedUrl.origin !== "https://nutritrack.invalid" ||
    candidate.includes("\\") ||
    authOnlyPaths.some(
      (path) =>
        parsedUrl.pathname === path || parsedUrl.pathname.startsWith(`${path}/`),
    )
  ) {
    return fallback;
  }

  return `${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`;
}

export function getAuthCallbackUrl(nextPath: string) {
  const callbackUrl = new URL("/auth/callback", getSiteUrl());
  callbackUrl.searchParams.set("next", getSafeRedirectPath(nextPath));
  return callbackUrl.toString();
}
