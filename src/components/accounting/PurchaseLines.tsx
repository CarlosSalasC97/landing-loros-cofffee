"use client";

import Link from "next/link";
import { useState } from "react";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { accountingLimits } from "@/data/accounting";
import { SUPPLIES_PATH, supplyLimits } from "@/data/supplies";
import type { SupplySummary } from "@/models/supplyModel";

interface PurchaseLinesProps {
  supplies: SupplySummary[];
  values?: Record<string, string>;
}

function countFilledLines(values: Record<string, string> = {}): number {
  const lines = Array.from({ length: accountingLimits.purchaseLinesMax }, (_, line) => line);
  return lines.reduce((count, line) => (values[`insumo-${line}`] || values[`cantidad-${line}`] ? line + 1 : count), 1);
}

export function PurchaseLines({ supplies, values }: PurchaseLinesProps) {
  const [lineCount, setLineCount] = useState(() => countFilledLines(values));
  const options = supplies.map(({ id, name, unit }) => ({ value: String(id), label: `${name} (${unit})` }));

  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="mb-3 font-bold">Insumos que entran al inventario</legend>
      {supplies.length === 0 && (
        <p className="text-muted">
          Aún no hay insumos. <Link href={SUPPLIES_PATH}>Regístralos primero</Link> para sumar cantidades.
        </p>
      )}
      {supplies.length > 0 &&
        Array.from({ length: lineCount }, (_, line) => (
          <div key={line} className="grid gap-5 sm:grid-cols-2">
            <SelectField
              key={`insumo-${line}-${values?.[`insumo-${line}`]}`}
              label="Insumo"
              name={`insumo-${line}`}
              options={options}
              placeholder="Elige un insumo"
              defaultValue={values?.[`insumo-${line}`] ?? ""}
            />
            <TextField
              label="Cantidad"
              name={`cantidad-${line}`}
              type="number"
              inputMode="decimal"
              min={0}
              max={supplyLimits.stockMax}
              step={supplyLimits.stockStep}
              defaultValue={values?.[`cantidad-${line}`]}
            />
          </div>
        ))}
      {supplies.length > 0 && lineCount < accountingLimits.purchaseLinesMax && (
        <button
          type="button"
          onClick={() => setLineCount(lineCount + 1)}
          className="min-h-10 cursor-pointer self-start rounded-full border-2 border-brown px-5 text-sm font-bold text-brown hover:bg-cream-dark"
        >
          Agregar otro insumo
        </button>
      )}
    </fieldset>
  );
}
