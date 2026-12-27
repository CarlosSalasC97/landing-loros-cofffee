"use client";

import { useState } from "react";
import { SelectField, type SelectOption } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { supplyLimits } from "@/data/supplies";
import { countFilledLines, supplyLineNames } from "@/lib/supplyLines";
import type { SupplySummary } from "@/models/supplyModel";

interface SupplyLinesProps {
  supplies: SupplySummary[];
  maxLines: number;
  values?: Record<string, string>;
}

function toOption({ id, name, unit }: SupplySummary): SelectOption {
  return { value: String(id), label: `${name} (${unit})` };
}

export function SupplyLines({ supplies, maxLines, values = {} }: SupplyLinesProps) {
  const [lineCount, setLineCount] = useState(() => countFilledLines(values, maxLines));
  const options = supplies.map(toOption);

  return (
    <>
      {Array.from({ length: lineCount }, (_, line) => {
        const names = supplyLineNames(line);
        return (
          <div key={line} className="grid gap-5 sm:grid-cols-2">
            <SelectField
              // React no reaplica defaultValue en un select tras enviar; la key lo vuelve a montar.
              key={`${names.supply}-${values[names.supply]}`}
              label="Insumo"
              name={names.supply}
              options={options}
              placeholder="Elige un insumo"
              defaultValue={values[names.supply] ?? ""}
            />
            <TextField
              label="Cantidad"
              name={names.quantity}
              type="number"
              inputMode="decimal"
              min={0}
              max={supplyLimits.stockMax}
              step={supplyLimits.stockStep}
              placeholder="En la unidad del insumo"
              defaultValue={values[names.quantity]}
            />
          </div>
        );
      })}
      {lineCount < maxLines && (
        <button
          type="button"
          onClick={() => setLineCount(lineCount + 1)}
          className="min-h-10 cursor-pointer self-start rounded-full border-2 border-brown px-5 text-sm font-bold text-brown hover:bg-cream-dark"
        >
          Agregar otro insumo
        </button>
      )}
    </>
  );
}
