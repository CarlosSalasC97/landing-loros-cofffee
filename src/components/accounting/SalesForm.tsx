"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError";
import { FormSuccess } from "@/components/ui/FormSuccess";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextField } from "@/components/ui/TextField";
import { registerDailySales, type AccountingFormState } from "@/controllers/accountingController";
import { accountingLimits, paymentMethods } from "@/data/accounting";

const initialState: AccountingFormState = {};

export function SalesForm({ today }: { today: string }) {
  const [state, formAction, isPending] = useActionState(registerDailySales, initialState);
  const hasError = Boolean(state.error);

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <TextField
        label="Fecha"
        name="date"
        type="date"
        max={today}
        defaultValue={state.values?.date ?? today}
        required
        hasError={hasError}
      />
      <div className="grid gap-5 sm:grid-cols-3">
        {paymentMethods.map(({ value, label }) => (
          <TextField
            key={value}
            label={label}
            name={value}
            type="number"
            inputMode="decimal"
            min={0}
            max={accountingLimits.amountMax}
            step={accountingLimits.amountStep}
            placeholder="0"
            defaultValue={state.values?.[value]}
            hasError={hasError}
          />
        ))}
      </div>
      <TextField
        label="Nota (opcional)"
        name="note"
        type="text"
        maxLength={accountingLimits.noteMaxLength}
        defaultValue={state.values?.note}
      />
      <FormError message={state.error} />
      <FormSuccess message={state.success} />
      <SubmitButton isPending={isPending} pendingLabel="Guardando…" className="mt-1">
        Registrar ventas del día
      </SubmitButton>
    </form>
  );
}
