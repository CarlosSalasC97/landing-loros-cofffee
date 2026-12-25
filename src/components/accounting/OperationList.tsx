import { VoidEntryButton } from "@/components/accounting/VoidEntryButton";
import { voidBalanceOperation } from "@/controllers/accountingController";
import { findOperationType } from "@/data/ledger";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/dates";
import { formatAmount } from "@/lib/format";
import type { BalanceOperation } from "@/types/ledger";

function OperationItem({ id, date, operation, amount, note, isVoided }: BalanceOperation) {
  const label = findOperationType(operation)?.label ?? operation;
  const formattedAmount = formatAmount(amount);

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-cream-dark py-3 last:border-b-0">
      <div className={cn("min-w-0 flex-1 basis-52", isVoided && "opacity-60")}>
        <p className="font-semibold">{label}</p>
        <p className="break-words text-sm text-muted">{[formatDate(date), note].filter(Boolean).join(" · ")}</p>
      </div>
      <p className={cn("font-bold tabular-nums", isVoided && "text-muted line-through")}>{formattedAmount}</p>
      {isVoided ? (
        <span className="text-sm font-bold text-muted">Anulado</span>
      ) : (
        <VoidEntryButton entryId={id} action={voidBalanceOperation} description={`${label} de ${formattedAmount}`} />
      )}
    </li>
  );
}

export function OperationList({ operations }: { operations: BalanceOperation[] }) {
  return (
    <details className="rounded-card border-2 border-cream-dark bg-white px-5">
      <summary className="min-h-12 cursor-pointer content-center font-bold">
        Operaciones registradas ({operations.length})
      </summary>
      {operations.length === 0 && <p className="pb-4 text-muted">Aún no hay operaciones.</p>}
      <ul>
        {operations.map((operation) => (
          <OperationItem key={operation.id} {...operation} />
        ))}
      </ul>
    </details>
  );
}
