"use client";

import Link from "next/link";
import { SupplyLines } from "@/components/admin/SupplyLines";
import { accountingLimits } from "@/data/accounting";
import { SUPPLIES_PATH } from "@/data/supplies";
import type { SupplySummary } from "@/models/supplyModel";

interface PurchaseLinesProps {
  supplies: SupplySummary[];
  values?: Record<string, string>;
}

export function PurchaseLines({ supplies, values }: PurchaseLinesProps) {
  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="mb-3 font-bold">Insumos que entran al inventario</legend>
      {supplies.length === 0 && (
        <p className="text-muted">
          Aún no hay insumos. <Link href={SUPPLIES_PATH}>Regístralos primero</Link> para sumar cantidades.
        </p>
      )}
      {supplies.length > 0 && (
        <SupplyLines supplies={supplies} values={values} maxLines={accountingLimits.purchaseLinesMax} />
      )}
    </fieldset>
  );
}
