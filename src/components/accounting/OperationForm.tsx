"use client";

import { useActionState, useState } from "react";
import { FormError } from "@/components/ui/FormError";
import { FormSuccess } from "@/components/ui/FormSuccess";
import { SelectField } from "@/components/ui/SelectField";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextField } from "@/components/ui/TextField";
import { registerOperation, type AccountingFormState } from "@/controllers/accountingController";
import { accountingLimits, getCategoryLabel } from "@/data/accounting";
import { DISPOSAL_OPERATION, findExpenseOperation, isDebtPayment, operationOptions } from "@/data/ledger";
import { formatDay } from "@/lib/dates";
import { formatAmount } from "@/lib/format";
import type { Debt } from "@/types/ledger";

const initialState: AccountingFormState = {};

function describeDebt({ date, category, supplier, pending }: Debt): string {
  const name = [getCategoryLabel(category), supplier].filter(Boolean).join(", ");
  return `${name} del ${formatDay(date)}: debes ${formatAmount(pending)}`;
}

interface OperationFormProps {
  today: string;
  debts: Debt[];
  fixedAssets: number;
}

export function OperationForm({ today, debts, fixedAssets }: OperationFormProps) {
  const [state, formAction, isPending] = useActionState(registerOperation, initialState);
  const hasError = Boolean(state.error);
  // La elección solo vale para el envío actual: tras enviar manda lo que devuelve el servidor.
  const [picked, setPicked] = useState({ state, operation: "" });
  const operation = picked.state === state ? picked.operation : (state.values?.operation ?? "");
  const isPayment = isDebtPayment(operation);
  const isPurchase = Boolean(findExpenseOperation(operation));
  const isDisposal = operation === DISPOSAL_OPERATION;

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <SelectField
        key={`operation-${state.values?.operation}`}
        label="Operación"
        name="operation"
        options={operationOptions}
        placeholder="Elige qué vas a registrar"
        defaultValue={state.values?.operation ?? ""}
        onChange={(event) => setPicked({ state, operation: event.target.value })}
        required
        hasError={hasError}
      />
      {isPayment && debts.length === 0 && (
        <p className="text-muted">No hay cuentas por pagar. Se crean al comprar o registrar un gasto a crédito.</p>
      )}
      {isPayment && debts.length > 0 && (
        <SelectField
          key={`debt-${state.values?.debt}`}
          label="Cuenta que abonas"
          name="debt"
          options={debts.map((debt) => ({ value: String(debt.id), label: describeDebt(debt) }))}
          placeholder="Elige la cuenta"
          defaultValue={state.values?.debt ?? ""}
          required
          hasError={hasError}
        />
      )}
      {isDisposal && (
        <p className="text-muted">
          Tienes {formatAmount(fixedAssets)} en equipo registrado. Escribe el valor con que se registró el que das de baja.
          Si lo vendiste, registra además la venta con el dinero que recibiste.
        </p>
      )}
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
        label={isDisposal ? "Valor registrado del equipo" : "Monto"}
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
      {isPurchase && (
        <TextField
          label="Proveedor (opcional)"
          name="supplier"
          type="text"
          maxLength={accountingLimits.supplierMaxLength}
          defaultValue={state.values?.supplier}
        />
      )}
      <TextField
        label={isDisposal ? "Equipo y motivo" : "Nota (opcional)"}
        name="note"
        type="text"
        maxLength={accountingLimits.noteMaxLength}
        defaultValue={state.values?.note}
      />
      <FormError message={state.error} />
      <FormSuccess message={state.success} />
      <SubmitButton isPending={isPending} pendingLabel="Guardando…" className="mt-1">
        Registrar operación
      </SubmitButton>
    </form>
  );
}
