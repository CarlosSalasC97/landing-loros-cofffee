"use client";

import { useActionState, type InputHTMLAttributes } from "react";
import { editSupply, type EditSupplyState } from "@/controllers/supplyController";
import { supplyLimits, supplyUnits } from "@/data/supplies";
import { formatAmount } from "@/lib/format";
import type { SupplySummary } from "@/models/supplyModel";

const initialState: EditSupplyState = {};
const controlClasses = "min-h-10 w-full rounded-full border-2 border-cream-dark bg-white px-4";

function NumberCell({ label, ...inputProps }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-semibold">
      {label}
      <input type="number" inputMode="decimal" min={0} className={`${controlClasses} tabular-nums`} {...inputProps} />
    </label>
  );
}

export function SupplyStockItem({ id, name, unit, stock, price, priceQuantity }: SupplySummary) {
  const [state, formAction, isPending] = useActionState(editSupply, initialState);

  return (
    <details>
      <summary className="flex min-h-11 cursor-pointer items-center gap-3 py-2">
        <span className="min-w-0 flex-1 truncate font-semibold">{name}</span>
        <span className="shrink-0 text-sm tabular-nums text-muted">
          {stock} {unit}
          {price !== null && ` · ${formatAmount(price)} / ${priceQuantity} ${unit}`}
        </span>
      </summary>
      {/* La key vuelve a montar los campos cuando cambian los datos guardados. */}
      <form key={`${unit}-${stock}-${price}-${priceQuantity}`} action={formAction} className="flex flex-col gap-2 pb-4" noValidate>
        <input type="hidden" name="supplyId" value={id} />
        <div className="grid grid-cols-2 items-end gap-3 sm:grid-cols-4">
          <NumberCell label="Precio (₡)" name="price" step={supplyLimits.priceStep} defaultValue={price ?? ""} />
          <NumberCell label="Trae" name="priceQuantity" step={supplyLimits.stockStep} defaultValue={priceQuantity ?? ""} />
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Unidad
            <select name="unit" defaultValue={unit} className={controlClasses}>
              {supplyUnits.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <NumberCell label="Existencia" name="stock" step={supplyLimits.stockStep} defaultValue={stock} />
        </div>
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={isPending}
            aria-label={`Guardar ${name}`}
            className="min-h-10 cursor-pointer rounded-full border-2 border-brown px-5 text-sm font-bold text-brown hover:bg-cream-dark disabled:opacity-60"
          >
            {isPending ? "Guardando…" : "Guardar"}
          </button>
          <p role="status" className={state.error ? "text-sm text-red" : "text-sm text-green"}>
            {state.error ?? state.success}
          </p>
        </div>
      </form>
    </details>
  );
}
