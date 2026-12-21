import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { brand } from "@/lib/brand";
import { moduleNavigation } from "@/lib/navigation";

const dailySpaces = moduleNavigation.filter(({ href }) =>
  ["/alimentacion", "/plan", "/actividad", "/agua"].includes(href),
);

export default function Home() {
  return (
    <div className="home-page">
      <section className="welcome-panel" aria-labelledby="welcome-title">
        <div className="welcome-copy">
          <p className="eyebrow">
            <span className="eyebrow-mark" aria-hidden="true" />
            Un espacio para vos
          </p>
          <h1 id="welcome-title">
            Pequeños pasos,
            <br />
            a tu manera.
          </h1>
          <p className="welcome-description">
            {brand.name} va a reunir tus hábitos de bienestar en un solo lugar,
            con información clara y sin juicios.
          </p>
          <div className="welcome-actions">
            <Link className="button button-primary" href="/secciones">
              Conocer las secciones
              <ArrowRight aria-hidden="true" size={18} />
            </Link>
            <p className="welcome-note">Tu información, siempre bajo tu control.</p>
            <p className="welcome-auth-links">
              <Link href="/registro">Crear una cuenta</Link>
              <span aria-hidden="true">·</span>
              <Link href="/login">Iniciar sesión</Link>
            </p>
          </div>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="welcome-art-sun" />
          <div className="welcome-art-leaf welcome-art-leaf-one" />
          <div className="welcome-art-leaf welcome-art-leaf-two" />
          <div className="welcome-art-stem" />
          <div className="welcome-art-ground" />
        </div>
        <span className="welcome-caption">A tu ritmo, todos los días</span>
      </section>

      <section className="daily-section" aria-labelledby="daily-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Un comienzo simple</p>
            <h2 id="daily-title">Lo importante, en su momento</h2>
          </div>
          <Link className="text-link" href="/secciones">
            Ver todo <ArrowRight aria-hidden="true" size={16} />
          </Link>
        </div>

        <div className="space-grid">
          {dailySpaces.map(
            ({ href, title, description, icon: Icon, isAvailable }) => (
              <Link className="space-card" href={href} key={href}>
                <span className="space-card-icon" aria-hidden="true">
                  <Icon size={21} strokeWidth={1.8} />
                </span>
                <span className="space-card-copy">
                  <span className="space-card-title">{title}</span>
                  <span className="space-card-description">{description}</span>
                  <span
                    className={`space-card-status${isAvailable ? " space-card-status-available" : ""}`}
                  >
                    {isAvailable ? "Disponible" : "En preparación"}
                  </span>
                </span>
                <ArrowRight
                  className="space-card-arrow"
                  aria-hidden="true"
                  size={18}
                />
              </Link>
            ),
          )}
        </div>
      </section>

      <aside className="gentle-reminder">
        <span className="reminder-spark" aria-hidden="true">
          <Sparkles size={17} strokeWidth={1.8} />
        </span>
        <p>
          <strong>Sin apuro.</strong> Esta base se irá construyendo paso a paso,
          cuidando tus datos y mostrando solo información real.
        </p>
      </aside>
    </div>
  );
}
