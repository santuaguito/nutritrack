"use server";

import { redirect } from "next/navigation";
import {
  emailOnlySchema,
  loginSchema,
  passwordUpdateSchema,
  registrationSchema,
} from "@/lib/auth/validation";
import { getAuthCallbackUrl, getSafeRedirectPath } from "@/lib/auth/redirects";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { hasAdultAttestation } from "@/lib/auth/adult-attestation";

export type AuthActionState = {
  kind: "info" | "error";
  message: string;
  fieldErrors?: Record<string, string[]>;
};

const registrationNotice =
  "Si la solicitud puede procesarse, recibirás un correo para continuar. Por privacidad, no indicamos si el email ya tiene una cuenta.";

function readFormString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function fieldErrors(error: {
  issues: Array<{ path: PropertyKey[]; message: string }>;
}) {
  return error.issues.reduce<Record<string, string[]>>((result, issue) => {
    const field = issue.path[0];
    if (typeof field === "string") {
      result[field] ??= [];
      result[field].push(issue.message);
    }
    return result;
  }, {});
}

function logAuthError(operation: string, error: { code?: string; status?: number }) {
  console.error("Supabase authentication request failed.", {
    operation,
    code: error.code,
    status: error.status,
  });
}

function failedRequestMessage(error: { status?: number }) {
  return error.status === undefined || error.status >= 500
    ? "No pudimos completar la solicitud ahora. Probá de nuevo más tarde."
    : null;
}

export async function registerAction(
  _previousState: AuthActionState | undefined,
  formData: FormData,
): Promise<AuthActionState> {
  const result = registrationSchema.safeParse({
    email: readFormString(formData, "email"),
    password: readFormString(formData, "password"),
    passwordConfirmation: readFormString(formData, "passwordConfirmation"),
    adultConfirmed: readFormString(formData, "adultConfirmed") === "on",
  });

  if (!result.success) {
    return {
      kind: "error",
      message: "Revisá los datos ingresados.",
      fieldErrors: fieldErrors(result.error),
    };
  }

  const supabase = await createServerSupabaseClient({ writeCookies: true });
  const { data, error } = await supabase.auth.signUp({
    email: result.data.email,
    password: result.data.password,
    options: {
      emailRedirectTo: getAuthCallbackUrl("/perfil?verified=1"),
      data: { adult_attested_at: new Date().toISOString() },
    },
  });

  if (error) {
    logAuthError("signUp", error);
    const message = failedRequestMessage(error);
    return message
      ? { kind: "error", message }
      : { kind: "info", message: registrationNotice };
  }

  if (data.session) {
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) {
      logAuthError("signOutUnverifiedRegistration", signOutError);
      throw new Error("No se pudo cerrar una sesión sin verificar el email.");
    }

    return {
      kind: "error",
      message:
        "La verificación de email no está habilitada. No se creó una sesión; contactá al equipo responsable del entorno.",
    };
  }

  return { kind: "info", message: registrationNotice };
}

export async function loginAction(
  _previousState: AuthActionState | undefined,
  formData: FormData,
): Promise<AuthActionState> {
  const result = loginSchema.safeParse({
    email: readFormString(formData, "email"),
    password: readFormString(formData, "password"),
  });

  if (!result.success) {
    return {
      kind: "error",
      message: "Revisá los datos ingresados.",
      fieldErrors: fieldErrors(result.error),
    };
  }

  const supabase = await createServerSupabaseClient({ writeCookies: true });
  const { data, error } = await supabase.auth.signInWithPassword(result.data);

  if (error) {
    logAuthError("signInWithPassword", error);
    return {
      kind: "error",
      message:
        "No pudimos iniciar sesión. Revisá tus datos y confirmá tu email si acabás de registrarte.",
    };
  }

  if (!data.user.email_confirmed_at) {
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) {
      logAuthError("signOutUnverifiedLogin", signOutError);
      throw new Error("No se pudo cerrar una sesión sin verificar el email.");
    }

    return {
      kind: "error",
      message:
        "No pudimos iniciar sesión. Revisá tus datos y confirmá tu email si acabás de registrarte.",
    };
  }

  const nextPath = getSafeRedirectPath(readFormString(formData, "next"));
  if (!hasAdultAttestation(data.user)) {
    redirect(
      nextPath.startsWith("/confirmar-edad")
        ? nextPath
        : `/confirmar-edad?next=${encodeURIComponent(nextPath)}`,
    );
  }
  redirect(nextPath);
}

export async function confirmAdultEligibilityAction(
  _previousState: AuthActionState | undefined,
  formData: FormData,
): Promise<AuthActionState> {
  const nextPath = getSafeRedirectPath(readFormString(formData, "next"));
  if (readFormString(formData, "adultConfirmed") !== "on") {
    return {
      kind: "error",
      message: "Confirmá que tenés 18 años o más para continuar.",
    };
  }

  const user = await getAuthenticatedUser();
  if (!user || !user.email_confirmed_at) {
    return {
      kind: "error",
      message: "Iniciá sesión y verificá tu email antes de continuar.",
    };
  }

  const supabase = await createServerSupabaseClient({ writeCookies: true });
  const { error } = await supabase.auth.updateUser({
    data: { adult_attested_at: new Date().toISOString() },
  });
  if (error) {
    logAuthError("confirmAdultEligibility", error);
    return {
      kind: "error",
      message: "No pudimos guardar la confirmación. Probá de nuevo más tarde.",
    };
  }

  redirect(nextPath);
}

export async function resendVerificationAction(
  _previousState: AuthActionState | undefined,
  formData: FormData,
): Promise<AuthActionState> {
  const result = emailOnlySchema.safeParse({
    email: readFormString(formData, "email"),
  });

  if (!result.success) {
    return {
      kind: "error",
      message: "Ingresá un email válido.",
      fieldErrors: fieldErrors(result.error),
    };
  }

  const supabase = await createServerSupabaseClient({ writeCookies: true });
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: result.data.email,
    options: {
      emailRedirectTo: getAuthCallbackUrl("/perfil?verified=1"),
    },
  });

  if (error) {
    logAuthError("resendSignup", error);
    const message = failedRequestMessage(error);
    return message
      ? { kind: "error", message }
      : { kind: "info", message: registrationNotice };
  }

  return { kind: "info", message: registrationNotice };
}

export async function updatePasswordAction(
  _previousState: AuthActionState | undefined,
  formData: FormData,
): Promise<AuthActionState> {
  const result = passwordUpdateSchema.safeParse({
    password: readFormString(formData, "password"),
    passwordConfirmation: readFormString(formData, "passwordConfirmation"),
  });

  if (!result.success) {
    return {
      kind: "error",
      message: "Revisá la contraseña ingresada.",
      fieldErrors: fieldErrors(result.error),
    };
  }

  const user = await getAuthenticatedUser();
  if (!user) {
    return {
      kind: "error",
      message: "El enlace venció o ya fue utilizado. Solicitá uno nuevo.",
    };
  }

  const supabase = await createServerSupabaseClient({ writeCookies: true });
  const { error } = await supabase.auth.updateUser({
    password: result.data.password,
  });

  if (error) {
    logAuthError("updateUserPassword", error);
    return {
      kind: "error",
      message: "No pudimos actualizar la contraseña. Solicitá un enlace nuevo.",
    };
  }

  redirect("/perfil?passwordChanged=1");
}

export async function signOutAction() {
  const supabase = await createServerSupabaseClient({ writeCookies: true });
  const { error } = await supabase.auth.signOut();

  if (error) {
    logAuthError("signOut", error);
    throw new Error("No se pudo cerrar la sesión de Supabase.", {
      cause: error,
    });
  }

  redirect("/login?signedOut=1");
}
