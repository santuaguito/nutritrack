import { describe, expect, it } from "vitest";
import { normalizeBarcode } from "./barcode";

describe("normalizeBarcode", () => {
  it("accepts EAN-13 and UPC-A values with valid check digits", () => {
    expect(normalizeBarcode("4006381333931")).toBe("4006381333931");
    expect(normalizeBarcode("036000291452")).toBe("036000291452");
  });

  it("accepts EAN-8 and UPC-E values with valid check digits", () => {
    expect(normalizeBarcode("96385074")).toBe("96385074");
    expect(normalizeBarcode("04252614")).toBe("04252614");
  });

  it("normalizes visual separators and rejects invalid or incomplete values", () => {
    expect(normalizeBarcode("4006 3813-33931")).toBe("4006381333931");
    expect(normalizeBarcode("4006381333932")).toBeNull();
    expect(normalizeBarcode("0000000000000")).toBeNull();
    expect(normalizeBarcode("12345")).toBeNull();
    expect(normalizeBarcode("779000000000a")).toBeNull();
  });
});
