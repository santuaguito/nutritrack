import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowLeft } from "lucide-react";

export function SectionPlaceholder({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
}) {
  return (
    <section aria-labelledby="section-title" className="section-page">
      <p className="eyebrow">En preparación</p>
      <h1 id="section-title">{title}</h1>
      <p className="section-intro">{description}</p>

      <div className="section-placeholder-card" role="status">
        <span className="placeholder-icon" aria-hidden="true">
          <Icon size={22} strokeWidth={1.8} />
        </span>
        <div>
          <h2>Estamos preparando este espacio</h2>
          <p>
            Todavía no hay funciones ni registros para mostrar. Esta sección se
            habilitará en una etapa posterior.
          </p>
        </div>
      </div>

      <Link className="button button-primary section-return" href="/">
        <ArrowLeft aria-hidden="true" size={17} />
        Volver al inicio
      </Link>
    </section>
  );
}
