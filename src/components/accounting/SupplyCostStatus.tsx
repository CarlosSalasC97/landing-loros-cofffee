import Link from "next/link";
import { VoidEntryButton } from "@/components/accounting/VoidEntryButton";
import { ACCOUNTING_PATH, SUPPLY_COST_LABEL } from "@/data/accounting";
import { voidMonthlySupplyCost } from "@/controllers/accountingController";
import { formatAmount } from "@/lib/format";
import type { SupplyCost } from "@/types/accounting";

interface SupplyCostStatusProps {
  month: string;
  cost: SupplyCost | null;
  isClosed: boolean;
}

export function SupplyCostStatus({ month, cost, isClosed }: SupplyCostStatusProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-card border-2 border-cream-dark bg-white px-5 py-3">
      {cost ? (
        <>
          <p>
            {SUPPLY_COST_LABEL} del mes: <strong className="tabular-nums">{formatAmount(cost.amount)}</strong>
          </p>
          {!isClosed && (
            <VoidEntryButton
              entryId={cost.id}
              action={voidMonthlySupplyCost}
              description={`${SUPPLY_COST_LABEL} de ${formatAmount(cost.amount)}`}
            />
          )}
        </>
      ) : (
        <>
          <p>Falta el costo de insumos de este mes: la ganancia todavía no lo descuenta.</p>
          {!isClosed && (
            <Link href={`${ACCOUNTING_PATH}/costo?mes=${month}`} className="font-bold text-orange-dark">
              Registrar costo
            </Link>
          )}
        </>
      )}
    </div>
  );
}
