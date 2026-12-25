import { formatAmount } from "@/lib/format";
import type { LabeledTotal } from "@/types/accounting";

export function AmountList({ totals, total }: { totals: LabeledTotal[]; total: LabeledTotal }) {
  return (
    <dl className="flex flex-col gap-2">
      {totals.map(({ label, amount }) => (
        <div key={label} className="flex justify-between gap-4">
          <dt>{label}</dt>
          <dd className="tabular-nums">{formatAmount(amount)}</dd>
        </div>
      ))}
      <div className="flex justify-between gap-4 border-t-2 border-brown pt-2 font-bold">
        <dt>{total.label}</dt>
        <dd className="tabular-nums">{formatAmount(total.amount)}</dd>
      </div>
    </dl>
  );
}
