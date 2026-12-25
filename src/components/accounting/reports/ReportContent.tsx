import { AmountList } from "@/components/accounting/reports/AmountList";
import { DebitCreditTable } from "@/components/accounting/reports/DebitCreditTable";
import { JournalEntries } from "@/components/accounting/reports/JournalEntries";
import { LedgerView } from "@/components/accounting/reports/LedgerView";
import { ReportCard } from "@/components/accounting/reports/ReportCard";
import type { ReportView } from "@/data/ledger";
import { cn } from "@/lib/cn";
import { formatAmount } from "@/lib/format";
import { sumMoney } from "@/lib/ledger";
import type { MonthlyReport } from "@/types/ledger";

function IncomeStatement({ report }: { report: MonthlyReport }) {
  const isLoss = report.profit < 0;
  return (
    <>
      <ReportCard title="Ingresos">
        <AmountList totals={report.income} total={{ label: "Total de ingresos", amount: report.incomeTotal }} />
      </ReportCard>
      <ReportCard title="Gastos">
        <AmountList totals={report.expenses} total={{ label: "Total de gastos", amount: report.expensesTotal }} />
      </ReportCard>
      <ReportCard title={isLoss ? "Pérdida del mes" : "Utilidad del mes"}>
        <p className={cn("font-heading text-[28px] leading-tight", isLoss ? "text-red" : "text-green")}>
          {formatAmount(Math.abs(report.profit))}
        </p>
      </ReportCard>
    </>
  );
}

function BalanceSheet({ balanceSheet: { activo, pasivo, patrimonio } }: MonthlyReport) {
  const liabilitiesTotal = sumMoney(pasivo.map(({ amount }) => amount));
  const equityTotal = sumMoney(patrimonio.map(({ amount }) => amount));
  return (
    <>
      <ReportCard title="Activos">
        <AmountList totals={activo} total={{ label: "Total de activos", amount: sumMoney(activo.map(({ amount }) => amount)) }} />
      </ReportCard>
      <ReportCard title="Pasivos">
        <AmountList totals={pasivo} total={{ label: "Total de pasivos", amount: liabilitiesTotal }} />
      </ReportCard>
      <ReportCard title="Patrimonio">
        <AmountList totals={patrimonio} total={{ label: "Total de patrimonio", amount: equityTotal }} />
      </ReportCard>
      <ReportCard title="Pasivos + patrimonio">
        <p className="font-heading text-[28px] leading-tight">{formatAmount(sumMoney([liabilitiesTotal, equityTotal]))}</p>
      </ReportCard>
    </>
  );
}

function Closing({ report }: { report: MonthlyReport }) {
  return (
    <>
      <JournalEntries entries={report.closingEntries} />
      <ReportCard title="Balanza de comprobación post cierre">
        <DebitCreditTable caption="Balanza post cierre" lines={report.postClosingBalance} hasTotals />
      </ReportCard>
    </>
  );
}

export function ReportContent({ view, report }: { view: ReportView; report: MonthlyReport }) {
  switch (view) {
    case "resultados":
      return <IncomeStatement report={report} />;
    case "mayor":
      return <LedgerView ledger={report.ledger} />;
    case "comprobacion":
      return (
        <ReportCard title="Balance de comprobación">
          <DebitCreditTable caption="Balance de comprobación" lines={report.trialBalance} hasTotals />
        </ReportCard>
      );
    case "cierre":
      return <Closing report={report} />;
    case "balance":
      return <BalanceSheet {...report} />;
    case "diario":
      return <JournalEntries entries={report.journal} />;
  }
}
