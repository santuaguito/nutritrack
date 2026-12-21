import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { PasswordResetRequestForm } from "@/components/auth/auth-forms";

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      description="Si la cuenta puede recuperarse, enviaremos un enlace para crear una contraseña nueva."
      eyebrow="Recuperación segura"
      title="¿Olvidaste tu contraseña?"
    >
      <PasswordResetRequestForm />
      <p className="auth-switch">
        <Link href="/login">Volver a iniciar sesión</Link>
      </p>
    </AuthCard>
  );
}
