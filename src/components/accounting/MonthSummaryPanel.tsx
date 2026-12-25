import { cn } from "@/lib/cn";
import { formatAmount } from "@/lib/format";
import type { LabeledTotal, MonthSummary } from "@/types/accounting";

function TotalCard({ label, amount, className }: LabeledTotal & { className?: string }) {
  return (
    <div className={cn("rounded-card border-2 border-cream-dark bg-white p-5", className)}>
      <p className="text-[13px] font-bold uppercase tracking-[1px]">{label}</p>
      <p className="font-heading text-[28px] leading-tight">{formatAmount(amount)}</p>
    </div>
  );
}

function Breakdown({ title, totals, emptyMessage }: { title: string; totals: LabeledTotal[]; emptyMessage: string }) {
  return (
    <section className="rounded-card border-2 border-cream-dark bg-white p-5">
      <h2 className="mb-3 text-xl">{title}</h2>
      {totals.length === 0 && <p className="text-muted">{emptyMessage}</p>}
      <dl className="flex flex-col gap-2">
        {totals.map(({ label, amount }) => (
          <div key={label} className="flex justify-between gap-4">
            <dt>{label}</dt>
            <dd className="font-semibold tabular-nums">{formatAmount(amount)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function MonthSummaryPanel({ summary }: { summary: MonthSummary }) {
  const isLoss = summary.profit < 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <TotalCard label="Ingresos" amount={summary.income} />
        <TotalCard label="Gastos" amount={summary.expenses} />
        <TotalCard
          label={isLoss ? "Pérdida" : "Ganancia"}
          amount={Math.abs(summary.profit)}
          className={isLoss ? "text-red" : "text-green"}
        />
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-3">
        <Breakdown title="Ventas por método" totals={summary.incomeByMethod} emptyMessage="Sin ventas este mes." />
        <Breakdown title="Gastos por categoría" totals={summary.expensesByCategory} emptyMessage="Sin gastos este mes." />
        <Breakdown
          title="Compras de insumos"
          totals={[
            { label: "Total comprado", amount: summary.supplyPurchases },
            { label: "Sin comprobante", amount: summary.supplyPurchasesWithoutReceipt },
            { label: "Inventario al cierre", amount: summary.inventory },
          ]}
          emptyMessage=""
        />
      </div>
    </div>
  );
}
