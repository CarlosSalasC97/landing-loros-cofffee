"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextField } from "@/components/ui/TextField";
import { registerCard, type RegisterCardState } from "@/controllers/loyaltyController";

const initialState: RegisterCardState = {};

export function RegisterCardForm() {
  const [state, formAction, isPending] = useActionState(registerCard, initialState);
  const hasError = Boolean(state.error);

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <TextField
        label="Nombre"
        name="name"
        type="text"
        autoComplete="given-name"
        placeholder="Tu nombre"
        defaultValue={state.name}
        required
        hasError={hasError}
      />
      <TextField
        label="Teléfono"
        name="phone"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        placeholder="Tu número de celular"
        defaultValue={state.phone}
        required
        hasError={hasError}
      />
      <FormError message={state.error} />
      <SubmitButton isPending={isPending} pendingLabel="Creando tu tarjeta…" className="mt-1">
        Obtener mi tarjeta
      </SubmitButton>
    </form>
  );
}
