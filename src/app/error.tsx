"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section aria-labelledby="error-title" className="error-page">
      <p className="eyebrow">Algo no salió como esperábamos</p>
      <h1 id="error-title">No pudimos cargar este espacio</h1>
      <p>
        Podés volver a intentarlo o regresar al inicio. Si el problema continúa,
        revisá la conexión y probá de nuevo.
      </p>
      <div className="welcome-actions">
        <button className="button button-primary" onClick={reset} type="button">
          <RotateCcw aria-hidden="true" size={17} />
          Intentar de nuevo
        </button>
        <Link className="text-link" href="/">
          Volver al inicio
        </Link>
      </div>
    </section>
  );
}
