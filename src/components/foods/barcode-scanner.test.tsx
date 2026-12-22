import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BarcodeScanner } from "./barcode-scanner";

const mocks = vi.hoisted(() => ({
  decodeFromConstraints: vi.fn(),
  setPossibleFormats: vi.fn(),
  stop: vi.fn(),
}));

vi.mock("@zxing/browser", () => ({
  BarcodeFormat: {
    EAN_13: "EAN_13",
    EAN_8: "EAN_8",
    UPC_A: "UPC_A",
    UPC_E: "UPC_E",
  },
  BrowserMultiFormatReader: class {
    set possibleFormats(formats: unknown[]) {
      mocks.setPossibleFormats(formats);
    }

    decodeFromConstraints(...args: unknown[]) {
      return mocks.decodeFromConstraints(...args);
    }
  },
}));

const mediaDevicesDescriptor = Object.getOwnPropertyDescriptor(
  navigator,
  "mediaDevices",
);

describe("BarcodeScanner", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.decodeFromConstraints.mockResolvedValue({ stop: mocks.stop });
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: { getUserMedia: vi.fn() },
    });
  });

  afterEach(() => {
    cleanup();
    if (mediaDevicesDescriptor) {
      Object.defineProperty(navigator, "mediaDevices", mediaDevicesDescriptor);
    } else {
      Reflect.deleteProperty(navigator, "mediaDevices");
    }
  });

  it("starts a rear-camera EAN/UPC reader and stops it when closed", async () => {
    const onCode = vi.fn();
    render(<BarcodeScanner onCode={onCode} />);

    fireEvent.click(screen.getByRole("button", { name: "Escanear con cámara" }));
    await waitFor(() => {
      expect(mocks.decodeFromConstraints).toHaveBeenCalledOnce();
    });

    expect(mocks.setPossibleFormats).toHaveBeenCalledWith([
      "EAN_13",
      "EAN_8",
      "UPC_A",
      "UPC_E",
    ]);
    expect(mocks.decodeFromConstraints.mock.calls[0]?.[0]).toEqual({
      audio: false,
      video: { facingMode: { ideal: "environment" } },
    });
    expect(screen.getByLabelText("Vista previa de cámara")).toBeInTheDocument();

    const callback = mocks.decodeFromConstraints.mock.calls[0]?.[2];
    if (typeof callback !== "function") {
      throw new Error("The ZXing reader did not receive a decode callback.");
    }
    Reflect.apply(callback, undefined, [
      { getText: () => "4006381333931" },
      undefined,
      { stop: mocks.stop },
    ]);
    await waitFor(() => {
      expect(onCode).toHaveBeenCalledWith("4006381333931");
    });
    await waitFor(() => expect(mocks.stop).toHaveBeenCalledOnce());
    expect(screen.queryByLabelText("Vista previa de cámara")).not.toBeInTheDocument();
  });

  it("shows a manual-entry fallback when camera permission is denied", async () => {
    mocks.decodeFromConstraints.mockRejectedValue(
      new DOMException("Camera permission denied", "NotAllowedError"),
    );
    render(<BarcodeScanner onCode={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Escanear con cámara" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "No tenemos permiso para usar la cámara.",
    );
    expect(screen.getByRole("button", { name: "Escanear con cámara" })).toBeInTheDocument();
  });

  it("stops the reader when the user closes the camera", async () => {
    render(<BarcodeScanner onCode={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Escanear con cámara" }));
    await waitFor(() => {
      expect(mocks.decodeFromConstraints).toHaveBeenCalledOnce();
    });

    fireEvent.click(screen.getByRole("button", { name: "Cerrar cámara" }));
    await waitFor(() => expect(mocks.stop).toHaveBeenCalledOnce());
  });

  it("offers manual entry when the browser has no camera API", async () => {
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: undefined,
    });
    render(<BarcodeScanner onCode={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Escanear con cámara" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Este navegador no ofrece acceso a la cámara. Ingresá el código manualmente.",
    );
    expect(mocks.decodeFromConstraints).not.toHaveBeenCalled();
  });
});
