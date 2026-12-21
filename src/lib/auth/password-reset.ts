import { getAuthCallbackUrl } from "@/lib/auth/redirects";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";

export async function requestPasswordResetInBrowser(email: string) {
  const supabase = createBrowserSupabaseClient();

  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: getAuthCallbackUrl("/actualizar-contrasena"),
    });

    if (error) {
      console.error("Supabase password reset request failed.", {
        code: error.code,
        status: error.status,
      });
    }
  } catch (error) {
    console.error("Supabase password reset request failed.", {
      name: error instanceof Error ? error.name : "UnknownError",
    });
  }

  return {
    kind: "info" as const,
    message:
      "Si la cuenta puede recuperarse, recibirás un correo con los próximos pasos.",
  };
}
