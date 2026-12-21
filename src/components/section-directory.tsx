import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { moduleNavigation } from "@/lib/navigation";

export function SectionDirectory() {
  return (
    <section aria-labelledby="directory-title" className="directory-page">
      <p className="eyebrow">Tu recorrido</p>
      <h1 id="directory-title">Todas las secciones</h1>
      <p className="section-intro">
        Mi plan ya está disponible para gestionar tus preferencias y objetivos.
        Los demás espacios se irán habilitando con cuidado.
      </p>

      <div className="directory-grid">
        {moduleNavigation.map(
          ({ href, title, description, icon: Icon, isAvailable }) => (
            <Link className="directory-card" href={href} key={href}>
              <span className="placeholder-icon" aria-hidden="true">
                <Icon size={20} strokeWidth={1.8} />
              </span>
              <span className="directory-card-copy">
                <strong>{title}</strong>
                <span>{description}</span>
                <span
                  className={isAvailable ? "directory-status-available" : ""}
                >
                  {isAvailable ? "Disponible" : "En preparación"}
                </span>
              </span>
              <ArrowRight
                aria-hidden="true"
                className="directory-arrow"
                size={17}
              />
            </Link>
          ),
        )}
      </div>
    </section>
  );
}
