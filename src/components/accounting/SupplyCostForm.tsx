"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError";
import { FormSuccess } from "@/components/ui/FormSuccess";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextField } from "@/components/ui/TextField";
import { registerSupplyCost, type AccountingFormState } from "@/controllers/accountingController";
import { accountingLimits } from "@/data/accounting";

const initialState: AccountingFormState = {};

export function SupplyCostForm({ month, currentMonth }: { month: string; currentMonth: string }) {
  const [state, formAction, isPending] = useActionState(registerSupplyCost, initialState);
  const hasError = Boolean(state.error);

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <TextField
        label="Mes"
        name="month"
        type="month"
        max={currentMonth}
        defaultValue={state.values?.month ?? month}
        required
        hasError={hasError}
      />
      <TextField
        label="Costo de los insumos usados"
        name="amount"
        type="number"
        inputMode="decimal"
        min={0}
        max={accountingLimits.amountMax}
        step={accountingLimits.amountStep}
        placeholder="En colones"
        defaultValue={state.values?.amount}
        required
        hasError={hasError}
      />
      <FormError message={state.error} />
      <FormSuccess message={state.success} />
      <SubmitButton isPending={isPending} pendingLabel="Guardando…" className="mt-1">
        Registrar costo del mes
      </SubmitButton>
    </form>
  );
}
