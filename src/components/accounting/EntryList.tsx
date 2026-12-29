import { VoidEntryButton } from "@/components/accounting/VoidEntryButton";
import { getMethodLabel } from "@/data/accounting";
import { cn } from "@/lib/cn";
import { formatDay } from "@/lib/dates";
import { formatAmount } from "@/lib/format";
import type { AccountingEntry } from "@/types/accounting";

function describeDetails({ supplier, supplies, receipt, note, recordedBy }: AccountingEntry): string {
  return [supplier, supplies, receipt && `Comprobante ${receipt}`, note, recordedBy && `Registró ${recordedBy}`]
    .filter(Boolean)
    .join(" · ");
}

function EntryItem({ entry, isClosed }: { entry: AccountingEntry; isClosed: boolean }) {
  const isExpense = entry.type === "gasto";
  const category = entry.categoryLabel;
  const amount = formatAmount(entry.amount);

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-cream-dark py-3 last:border-b-0">
      <div className={cn("min-w-0 flex-1 basis-52", entry.isVoided && "opacity-60")}>
        <p className="font-semibold">
          {formatDay(entry.date)} · {category}
          <span className="font-normal text-muted"> · {getMethodLabel(entry.paymentMethod)}</span>
        </p>
        <p className="break-words text-sm text-muted">{describeDetails(entry)}</p>
      </div>
      <p
        className={cn(
          "font-bold tabular-nums",
          entry.isVoided ? "text-muted line-through" : isExpense ? "text-red" : "text-green",
        )}
      >
        {isExpense ? "−" : "+"}
        {amount}
      </p>
      <div className="flex w-20 justify-end">
        {entry.isVoided || entry.hasPayments ? (
          <span className="text-sm font-bold text-muted">{entry.isVoided ? "Anulado" : "Con abonos"}</span>
        ) : (
          !isClosed && <VoidEntryButton entryId={entry.id} description={`${category} de ${amount}`} />
        )}
      </div>
    </li>
  );
}

export function EntryList({ entries, isClosed }: { entries: AccountingEntry[]; isClosed: boolean }) {
  if (entries.length === 0) {
    return <p className="text-muted">No hay movimientos para mostrar.</p>;
  }
  return (
    <ul className="rounded-card border-2 border-cream-dark bg-white px-5">
      {entries.map((entry) => (
        <EntryItem key={entry.id} entry={entry} isClosed={isClosed} />
      ))}
    </ul>
  );
}
