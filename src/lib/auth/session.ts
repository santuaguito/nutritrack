import "server-only";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import type { User } from "@supabase/supabase-js";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { hasAdultAttestation } from "@/lib/auth/adult-attestation";

export async function getAuthenticatedUser() {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.getUser();

  if (error?.name === "AuthSessionMissingError") {
    return null;
  }

  if (error) {
    throw new Error("No se pudo validar la sesión de Supabase.", {
      cause: error,
    });
  }

  return data.user;
}

export async function requireVerifiedUser(nextPath: string): Promise<User> {
  const e2eUserId = (await headers()).get("x-nutritrack-e2e-user");
  const e2eUserIds = [
    "a1111111-1111-4111-8111-111111111111",
    "b2222222-2222-4222-8222-222222222222",
    "c3333333-3333-4333-8333-333333333333",
    "d4444444-4444-4444-8444-444444444444",
  ];
  if (
    process.env.NODE_ENV === "development" &&
    process.env.NUTRITRACK_E2E === "1" &&
    e2eUserIds.includes(e2eUserId ?? "")
  ) {
    return {
      id: e2eUserId,
      aud: "authenticated",
      role: "authenticated",
      email: "plan-e2e@nutritrack.test",
      email_confirmed_at: "2026-12-01T00:00:00.000Z",
      app_metadata: { provider: "email", providers: ["email"] },
      user_metadata: { adult_attested_at: "2026-12-01T00:00:00.000Z" },
      identities: [],
      created_at: "2026-12-01T00:00:00.000Z",
    } as User;
  }

  const user = await getAuthenticatedUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  if (!user.email_confirmed_at) {
    redirect("/verificar");
  }
  if (!hasAdultAttestation(user)) {
    redirect(`/confirmar-edad?next=${encodeURIComponent(nextPath)}`);
  }

  return user;
}
