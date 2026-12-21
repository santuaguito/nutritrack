import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { RegisterForm } from "@/components/auth/auth-forms";

export default function RegisterPage() {
  return (
    <AuthCard
      description="Creá tu cuenta para guardar tu recorrido en un espacio privado."
      eyebrow="Empezá a tu ritmo"
      title="Crear una cuenta"
    >
      <RegisterForm />
      <p className="auth-switch">
        ¿Ya tenés cuenta? <Link href="/login">Iniciá sesión</Link>
      </p>
    </AuthCard>
  );
}
