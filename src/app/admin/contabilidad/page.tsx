import type { Metadata } from "next";
import Link from "next/link";
import { EntryFilters } from "@/components/accounting/EntryFilters";
import { EntryList } from "@/components/accounting/EntryList";
import { MonthSummaryPanel } from "@/components/accounting/MonthSummaryPanel";
import { SupplyCostStatus } from "@/components/accounting/SupplyCostStatus";
import { AdminPageShell } from "@/components/admin/AdminPageShell";
import { ACCOUNTING_PATH, entryTypeLabels, expenseCategories, paymentMethods } from "@/data/accounting";
import { siteConfig } from "@/data/site";
import { filterEntries, summarizeMonth } from "@/lib/accounting";
import { requireAdmin } from "@/lib/adminAccess";
import { formatMonth, resolveMonth, shiftMonth } from "@/lib/dates";
import { listEntriesByMonth } from "@/models/accountingModel";
import { findSupplyCost, getInventoryValue } from "@/models/inventoryModel";

export const metadata: Metadata = {
  title: `Contabilidad | ${siteConfig.name}`,
  robots: { index: false },
};

const actionLinkClasses =
  "inline-flex min-h-12 items-center justify-center rounded-full border-2 px-6 text-[15px] font-bold no-underline transition-colors duration-200";
const monthLinkClasses =
  "inline-flex size-11 items-center justify-center rounded-full border-2 border-brown text-xl font-bold text-brown no-underline hover:bg-cream-dark";

type SearchParam = string | string[] | undefined;

interface AccountingPageProps {
  searchParams: Promise<Record<"mes" | "tipo" | "categoria" | "metodo", SearchParam>>;
}

function pickAllowed(param: SearchParam, allowedValues: string[]): string | undefined {
  return typeof param === "string" && allowedValues.includes(param) ? param : undefined;
}

export default async function AccountingPage({ searchParams }: AccountingPageProps) {
  await requireAdmin();

  const { mes, tipo, categoria, metodo } = await searchParams;
  const month = resolveMonth(typeof mes === "string" ? mes : undefined);
  const filters = {
    type: pickAllowed(tipo, Object.keys(entryTypeLabels)),
    category: pickAllowed(categoria, expenseCategories.map(({ value }) => value)),
    paymentMethod: pickAllowed(metodo, paymentMethods.map(({ value }) => value)),
  };
  const [entries, supplyCost, inventory] = await Promise.all([
    listEntriesByMonth(month),
    findSupplyCost(month),
    getInventoryValue(month),
  ]);

  return (
    <AdminPageShell isWide title="Contabilidad" description="Ingresos, gastos y ganancia de cada mes.">
      <div className="flex flex-wrap gap-3">
        <Link href={`${ACCOUNTING_PATH}/ventas`} className={`${actionLinkClasses} border-orange bg-orange text-black hover:bg-orange-light`}>
          Registrar ventas
        </Link>
        <Link href={`${ACCOUNTING_PATH}/gastos`} className={`${actionLinkClasses} border-black bg-black text-cream hover:bg-brown`}>
          Registrar gasto
        </Link>
        <a
          href={`${ACCOUNTING_PATH}/exportar?mes=${month}`}
          className={`${actionLinkClasses} border-brown text-brown hover:bg-cream-dark`}
        >
          Exportar mes a Excel
        </a>
      </div>

      <nav aria-label="Cambiar de mes" className="flex items-center gap-4">
        <Link href={`${ACCOUNTING_PATH}?mes=${shiftMonth(month, -1)}`} className={monthLinkClasses} aria-label="Mes anterior">
          ‹
        </Link>
        <p className="min-w-44 text-center font-heading text-2xl first-letter:uppercase">{formatMonth(month)}</p>
        <Link href={`${ACCOUNTING_PATH}?mes=${shiftMonth(month, 1)}`} className={monthLinkClasses} aria-label="Mes siguiente">
          ›
        </Link>
      </nav>

      <SupplyCostStatus month={month} cost={supplyCost} />
      <MonthSummaryPanel summary={summarizeMonth(entries, supplyCost?.amount ?? 0, inventory)} />

      <section className="flex flex-col gap-4">
        <h2 className="text-[28px]">Movimientos</h2>
        <EntryFilters key={`${month}-${Object.values(filters).join("-")}`} month={month} filters={filters} />
        <EntryList entries={filterEntries(entries, filters)} />
      </section>
    </AdminPageShell>
  );
}
