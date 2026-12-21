import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { ResendVerificationForm } from "@/components/auth/auth-forms";

export default function VerificationPage() {
  return (
    <AuthCard
      description="Confirmá tu email desde el enlace que te enviamos. Hasta entonces, las secciones personales permanecen bloqueadas."
      eyebrow="Un paso más"
      title="Revisá tu correo"
    >
      <ResendVerificationForm />
      <p className="auth-switch">
        ¿Ya confirmaste tu email? <Link href="/login">Iniciá sesión</Link>
      </p>
    </AuthCard>
  );
}
