import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/auth-forms";
import { getSafeRedirectPath } from "@/lib/auth/redirects";

type LoginSearchParams = {
  next?: string | string[];
  signedOut?: string | string[];
  error?: string | string[];
};

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<LoginSearchParams>;
}) {
  const params = await searchParams;
  const nextPath = getSafeRedirectPath(firstValue(params.next));
  const error = firstValue(params.error);
  const signedOut = firstValue(params.signedOut);
  const notice =
    error === "pkce_context"
      ? "Abrí el enlace en el mismo navegador donde pediste la recuperación. Si ya no tenés esa sesión, solicitá otro desde ese navegador."
      : error === "callback"
        ? "El enlace venció o no es válido. Solicitá uno nuevo para continuar."
        : signedOut === "1"
          ? "Se cerró tu sesión."
          : undefined;

  return (
    <AuthCard
      description="Ingresá para continuar en tu espacio personal."
      eyebrow="Qué bueno verte"
      title="Iniciar sesión"
    >
      <LoginForm nextPath={nextPath} notice={notice} />
      <p className="auth-switch">
        ¿Todavía no tenés cuenta? <Link href="/registro">Crear una cuenta</Link>
      </p>
    </AuthCard>
  );
}
