import { describe, expect, it } from "vitest";
import { hasAdultAttestation } from "./adult-attestation";

describe("hasAdultAttestation", () => {
  it("accepts a recorded adult self-attestation timestamp", () => {
    expect(
      hasAdultAttestation({
        user_metadata: { adult_attested_at: "2026-12-22T00:00:00.000Z" },
      }),
    ).toBe(true);
  });

  it("rejects missing or invalid timestamps", () => {
    expect(hasAdultAttestation(undefined)).toBe(false);
    expect(hasAdultAttestation({ user_metadata: {} })).toBe(false);
    expect(
      hasAdultAttestation({
        user_metadata: { adult_attested_at: "not-a-date" },
      }),
    ).toBe(false);
  });
});
