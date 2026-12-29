"use client";

import { useActionState, useState } from "react";
import { PurchaseLines } from "@/components/accounting/PurchaseLines";
import { FormError } from "@/components/ui/FormError";
import { FormSuccess } from "@/components/ui/FormSuccess";
import { SelectField, type SelectOption } from "@/components/ui/SelectField";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextField } from "@/components/ui/TextField";
import { registerExpense, type AccountingFormState } from "@/controllers/accountingController";
import { accountingLimits, expensePaymentMethods, SUPPLIES_CATEGORY } from "@/data/accounting";
import type { SupplySummary } from "@/models/supplyModel";

const initialState: AccountingFormState = {};

interface ExpenseFormProps {
  today: string;
  supplies: SupplySummary[];
  categories: SelectOption[];
}

export function ExpenseForm({ today, supplies, categories }: ExpenseFormProps) {
  const [state, formAction, isPending] = useActionState(registerExpense, initialState);
  const hasError = Boolean(state.error);
  // La elección solo vale para el envío actual: tras enviar manda lo que devuelve el servidor.
  const [picked, setPicked] = useState({ state, category: "" });
  const category = picked.state === state ? picked.category : (state.values?.category ?? "");

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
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
        <SelectField
          // React no reaplica defaultValue en un select tras enviar; la key lo vuelve a montar.
          key={`category-${state.values?.category}`}
          label="Categoría"
          name="category"
          options={categories}
          placeholder="Elige una categoría"
          defaultValue={state.values?.category ?? ""}
          onChange={(event) => setPicked({ state, category: event.target.value })}
          required
          hasError={hasError}
        />
        <SelectField
          key={`method-${state.values?.paymentMethod}`}
          label="Método de pago"
          name="paymentMethod"
          options={expensePaymentMethods}
          placeholder="Elige cómo se pagó"
          defaultValue={state.values?.paymentMethod ?? ""}
          required
          hasError={hasError}
        />
        <TextField
          label="Proveedor (opcional)"
          name="supplier"
          type="text"
          maxLength={accountingLimits.supplierMaxLength}
          defaultValue={state.values?.supplier}
        />
        <TextField
          label="N.º de factura o tiquete"
          name="receipt"
          type="text"
          maxLength={accountingLimits.receiptMaxLength}
          placeholder="Vacío si no hay"
          defaultValue={state.values?.receipt}
        />
      </div>
      {category === SUPPLIES_CATEGORY && <PurchaseLines supplies={supplies} values={state.values} />}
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
        Registrar gasto
      </SubmitButton>
    </form>
  );
}
