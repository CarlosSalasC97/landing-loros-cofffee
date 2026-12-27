"use client";

import { useActionState } from "react";
import { DeleteSupplyButton } from "@/components/admin/DeleteSupplyButton";
import { FormError } from "@/components/ui/FormError";
import { FormSuccess } from "@/components/ui/FormSuccess";
import { SelectField } from "@/components/ui/SelectField";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextField } from "@/components/ui/TextField";
import { editSupply, type EditSupplyState } from "@/controllers/supplyController";
import { supplyLimits, supplyUnits } from "@/data/supplies";
import { cn } from "@/lib/cn";
import { formatAmount } from "@/lib/format";
import type { SupplySummary } from "@/models/supplyModel";

const initialState: EditSupplyState = {};
const unitOptions = supplyUnits.map((unit) => ({ value: unit, label: unit }));

export function SupplyStockItem({ id, name, unit, stock, price, priceQuantity }: SupplySummary) {
  const [state, formAction, isPending] = useActionState(editSupply, initialState);

  return (
    <details>
      <summary className="flex min-h-11 cursor-pointer items-center gap-3 py-2">
        <span className="min-w-0 flex-1 truncate font-semibold">{name}</span>
        <span className={cn("shrink-0 text-sm tabular-nums text-muted", stock < 0 && "font-bold text-red")}>
          {stock} {unit}
          {price !== null && ` · ${formatAmount(price)} / ${priceQuantity} ${unit}`}
        </span>
      </summary>
      {/* La key vuelve a montar los campos cuando cambian los datos guardados. */}
      <form key={`${unit}-${stock}-${price}-${priceQuantity}`} action={formAction} className="flex flex-col gap-5 pb-5 pt-2" noValidate>
        <input type="hidden" name="supplyId" value={id} />
        <input type="hidden" name="shownStock" value={stock} />
        <TextField
          label="Precio (₡)"
          id={`price-${id}`}
          name="price"
          type="number"
          inputMode="decimal"
          min={0}
          step={supplyLimits.priceStep}
          defaultValue={price ?? ""}
        />
        <TextField
          label="Cantidad que trae"
          id={`priceQuantity-${id}`}
          name="priceQuantity"
          type="number"
          inputMode="decimal"
          min={0}
          step={supplyLimits.stockStep}
          defaultValue={priceQuantity ?? ""}
        />
        <SelectField
          label="Unidad"
          id={`unit-${id}`}
          name="unit"
          options={unitOptions}
          placeholder="Elige una unidad"
          defaultValue={unit}
        />
        <TextField
          label="Existencia"
          id={`stock-${id}`}
          name="stock"
          type="number"
          inputMode="decimal"
          min={0}
          step={supplyLimits.stockStep}
          defaultValue={stock}
        />
        <FormError message={state.error} />
        <FormSuccess message={state.success} />
        <SubmitButton isPending={isPending} pendingLabel="Guardando…" className="mt-1">
          Guardar cambios
        </SubmitButton>
      </form>
      <DeleteSupplyButton id={id} name={name} />
    </details>
  );
}
