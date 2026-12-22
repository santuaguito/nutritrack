"use client";

import { useEffect, useRef, useState } from "react";

function cameraErrorMessage(error: unknown) {
  const name =
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    typeof error.name === "string"
      ? error.name
      : "";
  if (name === "NotAllowedError" || name === "SecurityError") {
    return "No tenemos permiso para usar la cámara. Revisá el permiso o ingresá el código manualmente.";
  }
  if (name === "NotFoundError" || name === "OverconstrainedError") {
    return "No encontramos una cámara compatible. Ingresá el código manualmente.";
  }
  return "No pudimos iniciar el lector. Revisá el permiso o ingresá el código manualmente.";
}

export function BarcodeScanner({
  onCode,
}: {
  onCode: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    let decoded = false;
    let controls: { stop: () => void } | undefined;
    const video = videoRef.current;

    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError("Este navegador no ofrece acceso a la cámara. Ingresá el código manualmente.");
        setOpen(false);
        return;
      }
      if (!video) {
        setError("No pudimos abrir la vista previa. Ingresá el código manualmente.");
        setOpen(false);
        return;
      }

      try {
        const { BarcodeFormat, BrowserMultiFormatReader } = await import("@zxing/browser");
        if (cancelled) return;

        const reader = new BrowserMultiFormatReader();
        reader.possibleFormats = [
          BarcodeFormat.EAN_13,
          BarcodeFormat.EAN_8,
          BarcodeFormat.UPC_A,
          BarcodeFormat.UPC_E,
        ];
        controls = await reader.decodeFromConstraints(
          {
            audio: false,
            video: { facingMode: { ideal: "environment" } },
          },
          video,
          (result) => {
            if (!result || cancelled || decoded) return;
            decoded = true;
            onCode(result.getText());
            setOpen(false);
          },
        );
        if (cancelled) controls.stop();
      } catch (cause) {
        if (cancelled) return;
        setError(cameraErrorMessage(cause));
        setOpen(false);
      }
    }

    void start();
    return () => {
      cancelled = true;
      controls?.stop();
    };
  }, [onCode, open]);

  return (
    <div className="food-camera-scanner">
      {open ? (
        <video
          aria-label="Vista previa de cámara"
          autoPlay
          muted
          playsInline
          ref={videoRef}
        />
      ) : null}
      <button
        className="button button-secondary"
        onClick={() => {
          if (open) {
            setOpen(false);
          } else {
            setError(null);
            setOpen(true);
          }
        }}
        type="button"
      >
        {open ? "Cerrar cámara" : "Escanear con cámara"}
      </button>
      {error ? (
        <p className="auth-feedback auth-feedback-info" role="status">
          {error}
        </p>
      ) : null}
    </div>
  );
}
