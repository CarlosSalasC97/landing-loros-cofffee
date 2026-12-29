"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError";
import { FormSuccess } from "@/components/ui/FormSuccess";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextField } from "@/components/ui/TextField";
import type { AccountingFormState } from "@/controllers/accountingController";
import { registerExpenseCategory } from "@/controllers/categoryController";
import { accountingLimits } from "@/data/accounting";

const initialState: AccountingFormState = {};

export function NewCategoryForm() {
  const [state, formAction, isPending] = useActionState(registerExpenseCategory, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      <TextField
        label="Nombre de la categoría"
        name="name"
        type="text"
        maxLength={accountingLimits.categoryNameMaxLength}
        defaultValue={state.values?.name}
        required
        hasError={Boolean(state.error)}
      />
      <FormError message={state.error} />
      <FormSuccess message={state.success} />
      <SubmitButton isPending={isPending} pendingLabel="Guardando…" variant="dark">
        Agregar categoría
      </SubmitButton>
    </form>
  );
}
