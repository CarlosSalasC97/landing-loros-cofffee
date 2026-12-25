import type { Metadata } from "next";
import Link from "next/link";
import { BackToAccountingLink } from "@/components/accounting/BackToAccountingLink";
import { MonthNav } from "@/components/accounting/MonthNav";
import { ReportContent } from "@/components/accounting/reports/ReportContent";
import { AdminPageShell } from "@/components/admin/AdminPageShell";
import { ACCOUNTING_PATH } from "@/data/accounting";
import { REPORTS_PATH, reportViews } from "@/data/ledger";
import { siteConfig } from "@/data/site";
import { requireAdmin } from "@/lib/adminAccess";
import { cn } from "@/lib/cn";
import { formatMonth, resolveMonth } from "@/lib/dates";
import { buildMonthlyReport } from "@/lib/ledger";
import { listEntriesUntilMonth } from "@/models/accountingModel";
import { listOperations } from "@/models/balanceModel";
import { listSupplyCosts } from "@/models/inventoryModel";

export const metadata: Metadata = {
  title: `Reportes contables | ${siteConfig.name}`,
  robots: { index: false },
};

export default async function ReportsPage({ searchParams }: PageProps<"/admin/contabilidad/reportes">) {
  await requireAdmin();

  const { mes, vista } = await searchParams;
  const month = resolveMonth(typeof mes === "string" ? mes : undefined);
  const view = (reportViews.find(({ value }) => value === vista) ?? reportViews[0]).value;
  const [entries, supplyCosts, operations] = await Promise.all([
    listEntriesUntilMonth(month),
    listSupplyCosts(),
    listOperations(),
  ]);
  const report = buildMonthlyReport(month, { entries, supplyCosts, operations });

  return (
    <AdminPageShell title="Reportes contables" description="Se calculan solos con lo que registras en Contabilidad.">
      <MonthNav month={month} buildHref={(target) => `${REPORTS_PATH}?mes=${target}&vista=${view}`} />

      <nav aria-label="Elegir reporte" className="flex flex-wrap gap-2">
        {reportViews.map(({ value, label }) => (
          <Link
            key={value}
            href={`${REPORTS_PATH}?mes=${month}&vista=${value}`}
            aria-current={value === view ? "page" : undefined}
            className={cn(
              "inline-flex min-h-10 items-center rounded-full border-2 px-4 text-sm font-bold no-underline",
              value === view ? "border-black bg-black text-cream" : "border-brown text-brown hover:bg-cream-dark",
            )}
          >
            {label}
          </Link>
        ))}
      </nav>

      {report.monthsWithoutSupplyCost.length > 0 && (
        <div className="rounded-card border-2 border-orange bg-white px-5 py-3">
          <p>Falta el costo de insumos de estos meses, así que la utilidad y el inventario salen más altos:</p>
          <p className="flex flex-wrap gap-x-4">
            {report.monthsWithoutSupplyCost.map((pendingMonth) => (
              <Link key={pendingMonth} href={`${ACCOUNTING_PATH}/costo?mes=${pendingMonth}`} className="font-bold text-orange-dark">
                {formatMonth(pendingMonth)}
              </Link>
            ))}
          </p>
        </div>
      )}

      <ReportContent view={view} report={report} />
      <BackToAccountingLink />
    </AdminPageShell>
  );
}
