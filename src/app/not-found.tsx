import Link from "next/link";

export default function NotFound() {
  return (
    <section aria-labelledby="not-found-title" className="not-found-page">
      <p className="eyebrow">Página no encontrada</p>
      <h1 id="not-found-title">Este camino todavía no existe</h1>
      <p>
        Revisá la dirección o volvé al inicio para explorar las secciones
        disponibles.
      </p>
      <Link className="button button-primary" href="/">
        Volver al inicio
      </Link>
    </section>
  );
}
