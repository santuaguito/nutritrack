import { signOutAction } from "@/app/actions/auth";
import { notFound } from "next/navigation";
import { SectionDirectory } from "@/components/section-directory";
import { SectionPlaceholder } from "@/components/section-placeholder";
import { moduleNavigation } from "@/lib/navigation";
import { requireVerifiedUser } from "@/lib/auth/session";

export default async function SectionRoute({
  params,
  searchParams,
}: {
  params: Promise<{ section: string }>;
  searchParams: Promise<{ passwordChanged?: string | string[] }>;
}) {
  const { section } = await params;

  if (section === "secciones") {
    return <SectionDirectory />;
  }

  const selectedSection = moduleNavigation.find(
    ({ href }) => href === `/${section}`,
  );

  if (!selectedSection) {
    notFound();
  }

  const user = await requireVerifiedUser(`/${section}`);

  if (section === "perfil") {
    const query = await searchParams;
    const passwordChanged = Array.isArray(query.passwordChanged)
      ? query.passwordChanged[0]
      : query.passwordChanged;

    return (
      <section aria-labelledby="section-title" className="section-page">
        <p className="eyebrow">Tu cuenta</p>
        <h1 id="section-title">Perfil</h1>
        <p className="section-intro">
          La sesión activa y el email verificado que pertenecen a tu cuenta.
        </p>
        {passwordChanged === "1" ? (
          <p className="auth-feedback auth-feedback-info" role="status">
            Tu contraseña se actualizó.
          </p>
        ) : null}
        <dl className="profile-details">
          <div>
            <dt>Email verificado</dt>
            <dd>{user.email}</dd>
          </div>
        </dl>
        <form action={signOutAction}>
          <button className="button button-primary" type="submit">
            Cerrar sesión
          </button>
        </form>
      </section>
    );
  }

  return (
    <SectionPlaceholder
      description={selectedSection.description}
      icon={selectedSection.icon}
      title={selectedSection.title}
    />
  );
}
