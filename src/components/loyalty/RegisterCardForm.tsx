"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextField } from "@/components/ui/TextField";
import { registerCard, type RegisterCardState } from "@/controllers/loyaltyController";

const initialState: RegisterCardState = {};

interface RegisterCardFormProps {
  action?: (previousState: RegisterCardState, formData: FormData) => Promise<RegisterCardState>;
  initialName?: string;
  initialPhone?: string;
  submitLabel?: string;
}

export function RegisterCardForm({
  action = registerCard,
  initialName,
  initialPhone,
  submitLabel = "Obtener mi tarjeta",
}: RegisterCardFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const hasError = Boolean(state.error);

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <TextField
        label="Nombre"
        name="name"
        type="text"
        autoComplete="given-name"
        placeholder="Tu nombre"
        defaultValue={state.name ?? initialName}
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
        defaultValue={state.phone ?? initialPhone}
        required
        hasError={hasError}
      />
      <FormError message={state.error} />
      <SubmitButton isPending={isPending} pendingLabel="Creando tu tarjeta…" className="mt-1">
        {submitLabel}
      </SubmitButton>
    </form>
  );
}
