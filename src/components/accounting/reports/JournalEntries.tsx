import { DebitCreditTable } from "@/components/accounting/reports/DebitCreditTable";
import { ReportCard } from "@/components/accounting/reports/ReportCard";
import { formatDay } from "@/lib/dates";
import type { JournalEntry } from "@/types/ledger";

export function JournalEntries({ entries }: { entries: JournalEntry[] }) {
  if (entries.length === 0) return <p className="text-muted">No hay asientos este mes.</p>;
  return entries.map(({ date, description, lines }, index) => {
    const title = `${index + 1}. ${description}`;
    return (
      <ReportCard key={index} title={title}>
        <p className="mb-2 text-sm text-muted">{formatDay(date)}</p>
        <DebitCreditTable caption={title} lines={lines} />
      </ReportCard>
    );
  });
}
