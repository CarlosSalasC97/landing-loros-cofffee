"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError";
import { FormSuccess } from "@/components/ui/FormSuccess";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextField } from "@/components/ui/TextField";
import { registerProduct, type RegisterProductState } from "@/controllers/productController";
import { PRODUCT_NAME_MAX_LENGTH } from "@/data/catalogLimits";

const initialState: RegisterProductState = {};

export function ProductForm() {
  const [state, formAction, isPending] = useActionState(registerProduct, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <TextField
        label="Nombre"
        name="name"
        type="text"
        placeholder="Ej. Crepa de fresa"
        maxLength={PRODUCT_NAME_MAX_LENGTH}
        defaultValue={state.name}
        required
        hasError={Boolean(state.error)}
      />
      <FormError message={state.error} />
      <FormSuccess message={state.success} />
      <SubmitButton isPending={isPending} pendingLabel="Guardando…" className="mt-1">
        Registrar producto
      </SubmitButton>
    </form>
  );
}
