import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { UpdatePasswordForm } from "@/components/auth/auth-forms";
import { getAuthenticatedUser } from "@/lib/auth/session";

export default async function UpdatePasswordPage() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/olvide-contrasena?link=expired");
  }

  return (
    <AuthCard
      description="Elegí una contraseña nueva para tu cuenta."
      eyebrow="Recuperación segura"
      title="Actualizar contraseña"
    >
      <UpdatePasswordForm />
    </AuthCard>
  );
}
