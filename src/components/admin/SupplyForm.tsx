"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError";
import { FormSuccess } from "@/components/ui/FormSuccess";
import { SelectField } from "@/components/ui/SelectField";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextField } from "@/components/ui/TextField";
import { registerSupply, type RegisterSupplyState } from "@/controllers/supplyController";
import { supplyLimits, supplyUnits } from "@/data/supplies";

const initialState: RegisterSupplyState = {};
const unitOptions = supplyUnits.map((unit) => ({ value: unit, label: unit }));

export function SupplyForm() {
  const [state, formAction, isPending] = useActionState(registerSupply, initialState);
  const hasError = Boolean(state.error);

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <TextField
        label="Nombre"
        name="name"
        type="text"
        placeholder="Ej. Café en grano"
        maxLength={supplyLimits.nameMaxLength}
        defaultValue={state.values?.name}
        required
        hasError={hasError}
      />
      <SelectField
        // React no reaplica defaultValue en un select tras enviar; la key lo vuelve a montar.
        key={state.values?.unit}
        label="Unidad"
        name="unit"
        options={unitOptions}
        placeholder="Elige una unidad"
        defaultValue={state.values?.unit ?? ""}
        required
        hasError={hasError}
      />
      <TextField
        label="Existencia"
        name="stock"
        type="number"
        inputMode="decimal"
        min={0}
        max={supplyLimits.stockMax}
        step={supplyLimits.stockStep}
        placeholder="0"
        defaultValue={state.values?.stock}
        required
        hasError={hasError}
      />
      <FormError message={state.error} />
      <FormSuccess message={state.success} />
      <SubmitButton isPending={isPending} pendingLabel="Guardando…" className="mt-1">
        Registrar insumo
      </SubmitButton>
    </form>
  );
}
