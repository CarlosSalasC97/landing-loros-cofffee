"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextField } from "@/components/ui/TextField";
import { login, type LoginState } from "@/controllers/authController";

const initialState: LoginState = {};

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(login, initialState);
  const hasError = Boolean(state.error);

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <TextField
        label="Usuario"
        name="username"
        type="text"
        autoComplete="username"
        defaultValue={state.username}
        required
        hasError={hasError}
      />
      <TextField
        label="Contraseña"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        hasError={hasError}
      />
      <FormError message={state.error} />
      <SubmitButton isPending={isPending} pendingLabel="Ingresando…" className="mt-1">
        Ingresar
      </SubmitButton>
    </form>
  );
}
