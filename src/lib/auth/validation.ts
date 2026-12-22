import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .email("Ingresá un email válido.")
  .transform((email) => email.toLowerCase());

const passwordSchema = z
  .string()
  .min(8, "La contraseña debe tener al menos 8 caracteres.")
  .refine(
    (password) => new TextEncoder().encode(password).length <= 72,
    "La contraseña no puede superar los 72 bytes.",
  );

export const registrationSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
    passwordConfirmation: z.string(),
    adultConfirmed: z.literal(true, {
      error: "Confirmá que tenés 18 años o más.",
    }),
  })
  .refine((values) => values.password === values.passwordConfirmation, {
    path: ["passwordConfirmation"],
    message: "Las contraseñas no coinciden.",
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Ingresá tu contraseña."),
});

export const emailOnlySchema = z.object({ email: emailSchema });

export const passwordUpdateSchema = z
  .object({
    password: passwordSchema,
    passwordConfirmation: z.string(),
  })
  .refine((values) => values.password === values.passwordConfirmation, {
    path: ["passwordConfirmation"],
    message: "Las contraseñas no coinciden.",
  });
