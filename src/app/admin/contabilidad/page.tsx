import type { Metadata } from "next";
import Link from "next/link";
import { EntryFilters } from "@/components/accounting/EntryFilters";
import { EntryList } from "@/components/accounting/EntryList";
import { MonthClosure } from "@/components/accounting/MonthClosure";
import { MonthNav } from "@/components/accounting/MonthNav";
import { MonthSummaryPanel } from "@/components/accounting/MonthSummaryPanel";
import { SupplyCostStatus } from "@/components/accounting/SupplyCostStatus";
import { AdminPageShell } from "@/components/admin/AdminPageShell";
import { ACCOUNTING_PATH, entryTypeLabels, expensePaymentMethods } from "@/data/accounting";
import { OPERATIONS_PATH, REPORTS_PATH } from "@/data/ledger";
import { LIABILITIES_PATH } from "@/data/liabilities";
import { siteConfig } from "@/data/site";
import { filterEntries, summarizeMonth } from "@/lib/accounting";
import { requireAdmin } from "@/lib/adminAccess";
import { getToday, resolveMonth } from "@/lib/dates";
import { getLiabilityExpenses } from "@/lib/liabilities";
import { listEntriesByMonth } from "@/models/accountingModel";
import { listOperations } from "@/models/balanceModel";
import { listExpenseCategories } from "@/models/categoryModel";
import { findSupplyCost, getInventoryValue } from "@/models/inventoryModel";
import { listLiabilities } from "@/models/liabilityModel";
import { isMonthClosed } from "@/models/monthClosureModel";

export const metadata: Metadata = {
  title: `Contabilidad | ${siteConfig.name}`,
  robots: { index: false },
};

const actionLinkClasses =
  "inline-flex min-h-12 items-center justify-center rounded-full border-2 px-6 text-[15px] font-bold no-underline transition-colors duration-200";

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
  const categories = await listExpenseCategories();
  const filters = {
    type: pickAllowed(tipo, Object.keys(entryTypeLabels)),
    category: pickAllowed(categoria, categories.map(({ value }) => value)),
    paymentMethod: pickAllowed(metodo, expensePaymentMethods.map(({ value }) => value)),
  };
  const [entries, operations, supplyCost, inventory, liabilities, isClosed] = await Promise.all([
    listEntriesByMonth(month),
    listOperations(),
    findSupplyCost(month),
    getInventoryValue(month),
    listLiabilities(),
    isMonthClosed(month),
  ]);

  const monthOperations = operations.filter(({ date }) => date.startsWith(month));

  return (
    <AdminPageShell isWide title="Contabilidad" description="Ingresos, gastos y ganancia de cada mes.">
      <div className="flex flex-wrap gap-3">
        <Link href={`${ACCOUNTING_PATH}/ventas`} className={`${actionLinkClasses} border-orange bg-orange text-black hover:bg-orange-light`}>
          Registrar ventas
        </Link>
        <Link href={`${ACCOUNTING_PATH}/gastos`} className={`${actionLinkClasses} border-black bg-black text-cream hover:bg-brown`}>
          Registrar gasto
        </Link>
        <Link href={OPERATIONS_PATH} className={`${actionLinkClasses} border-brown text-brown hover:bg-cream-dark`}>
          Capital, traslados y abonos
        </Link>
        <Link href={LIABILITIES_PATH} className={`${actionLinkClasses} border-brown text-brown hover:bg-cream-dark`}>
          Pasivos
        </Link>
        <Link
          href={`${REPORTS_PATH}?mes=${month}`}
          className={`${actionLinkClasses} border-brown text-brown hover:bg-cream-dark`}
        >
          Reportes contables
        </Link>
        <a
          href={`${ACCOUNTING_PATH}/exportar?mes=${month}`}
          className={`${actionLinkClasses} border-brown text-brown hover:bg-cream-dark`}
        >
          Exportar mes a Excel
        </a>
      </div>

      <MonthNav month={month} buildHref={(target) => `${ACCOUNTING_PATH}?mes=${target}`} />

      {month < getToday().slice(0, 7) && <MonthClosure month={month} isClosed={isClosed} />}

      <SupplyCostStatus month={month} cost={supplyCost} isClosed={isClosed} />
      <MonthSummaryPanel
        summary={summarizeMonth(
          entries,
          monthOperations,
          supplyCost?.amount ?? 0,
          inventory,
          getLiabilityExpenses(liabilities, month),
          categories,
        )}
      />

      <section className="flex flex-col gap-4">
        <h2 className="text-[28px]">Movimientos</h2>
        <EntryFilters key={`${month}-${Object.values(filters).join("-")}`} month={month} filters={filters} categories={categories} />
        <EntryList entries={filterEntries(entries, filters)} isClosed={isClosed} />
      </section>
    </AdminPageShell>
  );
}
