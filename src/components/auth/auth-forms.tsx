"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  loginAction,
  confirmAdultEligibilityAction,
  registerAction,
  resendVerificationAction,
  updatePasswordAction,
  type AuthActionState,
} from "@/app/actions/auth";
import { requestPasswordResetInBrowser } from "@/lib/auth/password-reset";
import { emailOnlySchema } from "@/lib/auth/validation";

function Feedback({ state }: { state: AuthActionState | undefined }) {
  if (!state) {
    return null;
  }

  return (
    <p
      className={`auth-feedback auth-feedback-${state.kind}`}
      role={state.kind === "error" ? "alert" : "status"}
    >
      {state.message}
    </p>
  );
}

function FieldError({
  state,
  field,
}: {
  state: AuthActionState | undefined;
  field: string;
}) {
  const message = state?.fieldErrors?.[field]?.[0];
  if (!message) {
    return null;
  }

  return (
    <span className="auth-field-error" id={`${field}-error`}>
      {message}
    </span>
  );
}

function inputErrorProps(state: AuthActionState | undefined, field: string) {
  const hasError = Boolean(state?.fieldErrors?.[field]?.length);
  return {
    "aria-invalid": hasError,
    "aria-describedby": hasError ? `${field}-error` : undefined,
  };
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, undefined);

  return (
    <form action={action} className="auth-form">
      <Feedback state={state} />
      <label htmlFor="email">Email</label>
      <input
        autoComplete="email"
        id="email"
        name="email"
        required
        type="email"
        {...inputErrorProps(state, "email")}
      />
      <FieldError field="email" state={state} />

      <label htmlFor="password">Contraseña</label>
      <input
        autoComplete="new-password"
        id="password"
        name="password"
        required
        type="password"
        {...inputErrorProps(state, "password")}
      />
      <FieldError field="password" state={state} />

      <label htmlFor="passwordConfirmation">Repetí la contraseña</label>
      <input
        autoComplete="new-password"
        id="passwordConfirmation"
        name="passwordConfirmation"
        required
        type="password"
        {...inputErrorProps(state, "passwordConfirmation")}
      />
      <FieldError field="passwordConfirmation" state={state} />

      <label className="auth-checkbox" htmlFor="adultConfirmed">
        <input
          id="adultConfirmed"
          name="adultConfirmed"
          required
          type="checkbox"
          {...inputErrorProps(state, "adultConfirmed")}
        />
        Confirmo que tengo 18 años o más.
      </label>
      <FieldError field="adultConfirmed" state={state} />

      <button className="button button-primary auth-submit" disabled={pending}>
        {pending ? "Enviando…" : "Crear cuenta"}
      </button>
      <p className="auth-form-note">
        Te enviaremos un enlace para confirmar tu email antes de acceder.
      </p>
    </form>
  );
}

export function AdultConfirmationForm({ nextPath }: { nextPath: string }) {
  const [state, action, pending] = useActionState(
    confirmAdultEligibilityAction,
    undefined,
  );

  return (
    <form action={action} className="auth-form">
      <input name="next" type="hidden" value={nextPath} />
      <Feedback state={state} />
      <label className="auth-checkbox" htmlFor="adultConfirmed">
        <input id="adultConfirmed" name="adultConfirmed" required type="checkbox" />
        Declaro que tengo 18 años o más y quiero continuar usando NutriTrack.
      </label>
      <button className="button button-primary auth-submit" disabled={pending}>
        {pending ? "Confirmando…" : "Confirmar y continuar"}
      </button>
    </form>
  );
}

export function LoginForm({
  nextPath,
  notice,
}: {
  nextPath: string;
  notice?: string;
}) {
  const [state, action, pending] = useActionState(loginAction, undefined);

  return (
    <>
      {notice ? <p className="auth-feedback auth-feedback-info" role="status">{notice}</p> : null}
      <form action={action} className="auth-form">
        <input name="next" type="hidden" value={nextPath} />
        <Feedback state={state} />
        <label htmlFor="email">Email</label>
        <input
          autoComplete="email"
          id="email"
          name="email"
          required
          type="email"
          {...inputErrorProps(state, "email")}
        />
        <FieldError field="email" state={state} />

        <label htmlFor="password">Contraseña</label>
        <input
          autoComplete="current-password"
          id="password"
          name="password"
          required
          type="password"
          {...inputErrorProps(state, "password")}
        />
        <FieldError field="password" state={state} />

        <div className="auth-form-links">
          <Link href="/olvide-contrasena">¿Olvidaste tu contraseña?</Link>
        </div>
        <button className="button button-primary auth-submit" disabled={pending}>
          {pending ? "Ingresando…" : "Iniciar sesión"}
        </button>
      </form>
    </>
  );
}

export function ResendVerificationForm() {
  const [state, action, pending] = useActionState(
    resendVerificationAction,
    undefined,
  );

  return (
    <form action={action} className="auth-form">
      <Feedback state={state} />
      <label htmlFor="email">Email</label>
      <input
        autoComplete="email"
        id="email"
        name="email"
        required
        type="email"
        {...inputErrorProps(state, "email")}
      />
      <FieldError field="email" state={state} />
      <button className="button button-primary auth-submit" disabled={pending}>
        {pending ? "Enviando…" : "Reenviar instrucciones"}
      </button>
    </form>
  );
}

export function PasswordResetRequestForm() {
  const [state, setState] = useState<AuthActionState>();
  const [pending, setPending] = useState(false);

  async function handleSubmit(formData: FormData) {
    setPending(true);
    setState(undefined);

    const result = emailOnlySchema.safeParse({
      email: formData.get("email"),
    });

    if (!result.success) {
      setState({
        kind: "error",
        message: "Ingresá un email válido.",
        fieldErrors: { email: ["Ingresá un email válido."] },
      });
      setPending(false);
      return;
    }

    const response = await requestPasswordResetInBrowser(result.data.email);
    setState(response);
    setPending(false);
  }

  return (
    <form action={handleSubmit} className="auth-form">
      <Feedback state={state} />
      <label htmlFor="email">Email</label>
      <input
        autoComplete="email"
        id="email"
        name="email"
        required
        type="email"
        {...inputErrorProps(state, "email")}
      />
      <FieldError field="email" state={state} />
      <button className="button button-primary auth-submit" disabled={pending}>
        {pending ? "Enviando…" : "Solicitar enlace"}
      </button>
    </form>
  );
}

export function UpdatePasswordForm() {
  const [state, action, pending] = useActionState(
    updatePasswordAction,
    undefined,
  );

  return (
    <form action={action} className="auth-form">
      <Feedback state={state} />
      <label htmlFor="password">Nueva contraseña</label>
      <input
        autoComplete="new-password"
        id="password"
        name="password"
        required
        type="password"
        {...inputErrorProps(state, "password")}
      />
      <FieldError field="password" state={state} />

      <label htmlFor="passwordConfirmation">Repetí la contraseña</label>
      <input
        autoComplete="new-password"
        id="passwordConfirmation"
        name="passwordConfirmation"
        required
        type="password"
        {...inputErrorProps(state, "passwordConfirmation")}
      />
      <FieldError field="passwordConfirmation" state={state} />

      <button className="button button-primary auth-submit" disabled={pending}>
        {pending ? "Guardando…" : "Actualizar contraseña"}
      </button>
    </form>
  );
}
