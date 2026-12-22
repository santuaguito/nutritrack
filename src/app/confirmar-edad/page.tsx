import { redirect } from "next/navigation";
import { AdultConfirmationForm } from "@/components/auth/auth-forms";
import { AuthCard } from "@/components/auth/auth-card";
import { hasAdultAttestation } from "@/lib/auth/adult-attestation";
import { getSafeRedirectPath } from "@/lib/auth/redirects";
import { getAuthenticatedUser } from "@/lib/auth/session";

export default async function AdultConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getAuthenticatedUser();
  const nextPath = getSafeRedirectPath((await searchParams).next);

  if (!user) {
    const confirmationPath = `/confirmar-edad?next=${encodeURIComponent(nextPath)}`;
    redirect(`/login?next=${encodeURIComponent(confirmationPath)}`);
  }
  if (!user.email_confirmed_at) redirect("/verificar");
  if (hasAdultAttestation(user)) redirect(nextPath);

  return (
    <AuthCard
      description="NutriTrack solo está disponible para personas de 18 años o más. No solicitamos ni almacenamos tu fecha de nacimiento."
      eyebrow="Confirmación de edad"
      title="Continuar con NutriTrack"
    >
      <AdultConfirmationForm nextPath={nextPath} />
    </AuthCard>
  );
}
