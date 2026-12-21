import { describe, expect, it } from "vitest";
import { getSafeRedirectPath } from "./redirects";

describe("getSafeRedirectPath", () => {
  it("preserves safe internal paths and query strings", () => {
    expect(getSafeRedirectPath("/agua?view=week")).toBe("/agua?view=week");
  });

  it("allows the protected password update page after a recovery callback", () => {
    expect(getSafeRedirectPath("/actualizar-contrasena")).toBe(
      "/actualizar-contrasena",
    );
  });

  it("falls back for external URLs and protocol-relative paths", () => {
    expect(getSafeRedirectPath("https://example.com")).toBe("/perfil");
    expect(getSafeRedirectPath("//example.com")).toBe("/perfil");
  });

  it("avoids redirect loops back to authentication routes", () => {
    expect(getSafeRedirectPath("/login?next=/perfil")).toBe("/perfil");
  });
});
