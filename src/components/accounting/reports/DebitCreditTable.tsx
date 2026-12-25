import { formatAmount } from "@/lib/format";
import { sumMoney } from "@/lib/ledger";
import type { JournalLine } from "@/types/ledger";

const amountClasses = "py-1.5 pl-4 text-right tabular-nums whitespace-nowrap";

function formatCell(amount: number): string {
  return amount === 0 ? "" : formatAmount(amount);
}

interface DebitCreditTableProps {
  caption: string;
  firstColumn?: string;
  lines: JournalLine[];
  hasTotals?: boolean;
}

export function DebitCreditTable({ caption, firstColumn = "Cuenta", lines, hasTotals = false }: DebitCreditTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-[15px]">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b-2 border-cream-dark text-[13px] uppercase tracking-[1px]">
            <th scope="col" className="py-1.5 text-left">{firstColumn}</th>
            <th scope="col" className={amountClasses}>Debe</th>
            <th scope="col" className={amountClasses}>Haber</th>
          </tr>
        </thead>
        <tbody>
          {lines.map(({ label, debit, credit }, index) => (
            <tr key={index} className="border-b border-cream-dark last:border-b-0">
              <th scope="row" className="py-1.5 text-left font-normal">{label}</th>
              <td className={amountClasses}>{formatCell(debit)}</td>
              <td className={amountClasses}>{formatCell(credit)}</td>
            </tr>
          ))}
        </tbody>
        {hasTotals && (
          <tfoot>
            <tr className="border-t-2 border-brown font-bold">
              <th scope="row" className="py-2 text-left">Sumas iguales</th>
              <td className={amountClasses}>{formatAmount(sumMoney(lines.map(({ debit }) => debit)))}</td>
              <td className={amountClasses}>{formatAmount(sumMoney(lines.map(({ credit }) => credit)))}</td>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
