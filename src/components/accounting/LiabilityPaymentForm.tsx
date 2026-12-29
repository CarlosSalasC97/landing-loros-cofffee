"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError";
import { FormSuccess } from "@/components/ui/FormSuccess";
import { SelectField } from "@/components/ui/SelectField";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextField } from "@/components/ui/TextField";
import type { AccountingFormState } from "@/controllers/accountingController";
import { registerLiabilityPayment } from "@/controllers/liabilityController";
import { accountingLimits } from "@/data/accounting";
import { moneyAccounts } from "@/data/liabilities";
import { formatDay } from "@/lib/dates";
import { formatAmount } from "@/lib/format";
import { getPendingAmount } from "@/lib/liabilities";
import type { Liability } from "@/types/ledger";

const initialState: AccountingFormState = {};

function describeLiability(liability: Liability): string {
  return `${liability.creditor} del ${formatDay(liability.date)}: debes ${formatAmount(getPendingAmount(liability))}`;
}

export function LiabilityPaymentForm({ today, liabilities }: { today: string; liabilities: Liability[] }) {
  const [state, formAction, isPending] = useActionState(registerLiabilityPayment, initialState);
  const hasError = Boolean(state.error);

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <SelectField
        key={`liability-${state.values?.liability}`}
        label="Deuda que abonas"
        name="liability"
        options={liabilities.map((liability) => ({ value: String(liability.id), label: describeLiability(liability) }))}
        placeholder="Elige la deuda"
        defaultValue={state.values?.liability ?? ""}
        required
        hasError={hasError}
      />
      <div className="grid gap-5 sm:grid-cols-3">
        <TextField
          id="payment-date"
          label="Fecha"
          name="date"
          type="date"
          max={today}
          defaultValue={state.values?.date ?? today}
          required
          hasError={hasError}
        />
        <TextField
          id="payment-amount"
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
          key={`method-${state.values?.method}`}
          label="Se paga desde"
          name="method"
          options={moneyAccounts}
          placeholder="Elige"
          defaultValue={state.values?.method ?? ""}
          required
          hasError={hasError}
        />
      </div>
      <FormError message={state.error} />
      <FormSuccess message={state.success} />
      <SubmitButton isPending={isPending} pendingLabel="Guardando…" className="mt-1">
        Registrar abono
      </SubmitButton>
    </form>
  );
}
