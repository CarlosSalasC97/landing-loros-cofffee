"use client";

import { useActionState, useState } from "react";
import { FormError } from "@/components/ui/FormError";
import { FormSuccess } from "@/components/ui/FormSuccess";
import { SelectField, type SelectOption } from "@/components/ui/SelectField";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextField } from "@/components/ui/TextField";
import type { AccountingFormState } from "@/controllers/accountingController";
import { registerLiability } from "@/controllers/liabilityController";
import { accountingLimits } from "@/data/accounting";
import { liabilityOrigins, liabilityTypes, moneyAccounts } from "@/data/liabilities";

const initialState: AccountingFormState = {};

export function LiabilityForm({ today, categories }: { today: string; categories: SelectOption[] }) {
  const [state, formAction, isPending] = useActionState(registerLiability, initialState);
  const hasError = Boolean(state.error);
  // La elección solo vale para el envío actual: tras enviar manda lo que devuelve el servidor.
  const [picked, setPicked] = useState({ state, origin: "" });
  const origin = picked.state === state ? picked.origin : (state.values?.origin ?? "");

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          key={`type-${state.values?.type}`}
          label="Tipo de pasivo"
          name="type"
          options={liabilityTypes}
          placeholder="Elige el tipo"
          defaultValue={state.values?.type ?? ""}
          required
          hasError={hasError}
        />
        <SelectField
          key={`origin-${state.values?.origin}`}
          label="¿De dónde viene?"
          name="origin"
          options={liabilityOrigins}
          placeholder="Elige el origen"
          defaultValue={state.values?.origin ?? ""}
          onChange={(event) => setPicked({ state, origin: event.target.value })}
          required
          hasError={hasError}
        />
        {origin === "dinero" && (
          <SelectField
            key={`destination-${state.values?.destination}`}
            label="¿A dónde entró el dinero?"
            name="destination"
            options={moneyAccounts}
            placeholder="Elige efectivo o banco"
            defaultValue={state.values?.destination ?? ""}
            required
            hasError={hasError}
          />
        )}
        {origin === "gasto" && (
          <SelectField
            key={`category-${state.values?.category}`}
            label="Categoría del gasto"
            name="category"
            options={categories}
            placeholder="Elige una categoría"
            defaultValue={state.values?.category ?? ""}
            required
            hasError={hasError}
          />
        )}
        <TextField
          label="¿A quién se le debe?"
          name="creditor"
          type="text"
          maxLength={accountingLimits.supplierMaxLength}
          defaultValue={state.values?.creditor}
          required
          hasError={hasError}
        />
        <TextField
          label="Fecha"
          name="date"
          type="date"
          max={today}
          defaultValue={state.values?.date ?? today}
          required
          hasError={hasError}
        />
        <TextField
          label="Monto"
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
        Registrar pasivo
      </SubmitButton>
    </form>
  );
}
