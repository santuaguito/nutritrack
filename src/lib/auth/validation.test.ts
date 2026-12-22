import { describe, expect, it } from "vitest";
import {
  emailOnlySchema,
  loginSchema,
  passwordUpdateSchema,
  registrationSchema,
} from "./validation";

describe("auth validation", () => {
  it("normalizes a valid email address", () => {
    expect(emailOnlySchema.parse({ email: "  User@Example.com " })).toEqual({
      email: "user@example.com",
    });
  });

  it("rejects malformed email addresses", () => {
    expect(emailOnlySchema.safeParse({ email: "not-an-email" }).success).toBe(
      false,
    );
  });

  it("requires matching registration passwords of at least eight characters", () => {
    expect(
      registrationSchema.safeParse({
        email: "user@example.com",
        password: "short",
        passwordConfirmation: "short",
        adultConfirmed: true,
      }).success,
    ).toBe(false);
    expect(
      registrationSchema.safeParse({
        email: "user@example.com",
        password: "a secure password",
        passwordConfirmation: "a different password",
        adultConfirmed: true,
      }).success,
    ).toBe(false);
    expect(
      registrationSchema.safeParse({
        email: "user@example.com",
        password: "a secure password",
        passwordConfirmation: "a secure password",
        adultConfirmed: false,
      }).success,
    ).toBe(false);
  });

  it("rejects passwords that exceed the provider's 72-byte limit", () => {
    const oversizedPassword = "é".repeat(37);

    expect(
      passwordUpdateSchema.safeParse({
        password: oversizedPassword,
        passwordConfirmation: oversizedPassword,
      }).success,
    ).toBe(false);
  });

  it("requires a password for login", () => {
    expect(
      loginSchema.safeParse({ email: "user@example.com", password: "" }).success,
    ).toBe(false);
  });
});
