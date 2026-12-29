import type { Metadata } from "next";
import { BackToAccountingLink } from "@/components/accounting/BackToAccountingLink";
import { OperationForm } from "@/components/accounting/OperationForm";
import { OperationList } from "@/components/accounting/OperationList";
import { AdminPageShell } from "@/components/admin/AdminPageShell";
import { siteConfig } from "@/data/site";
import { requireAdmin } from "@/lib/adminAccess";
import { getToday } from "@/lib/dates";
import { getFixedAssetsValue } from "@/lib/ledger";
import { listEntriesUntilMonth } from "@/models/accountingModel";
import { listOpenDebts, listOperations } from "@/models/balanceModel";
import { listClosedMonths } from "@/models/monthClosureModel";

export const metadata: Metadata = {
  title: `Capital, traslados y abonos | ${siteConfig.name}`,
  robots: { index: false },
};

export default async function OperationsPage() {
  await requireAdmin();
  const today = getToday();
  const [debts, operations, entries, closedMonths] = await Promise.all([
    listOpenDebts(),
    listOperations(),
    listEntriesUntilMonth(today.slice(0, 7)),
    listClosedMonths(),
  ]);
  const fixedAssets = getFixedAssetsValue({ entries, operations, supplyCosts: [] }, today);

  return (
    <AdminPageShell
      title="Capital, traslados y abonos"
      description="Registra aportes, equipo, bajas, depósitos, retiros y pagos de cuentas pendientes."
    >
      <OperationForm today={today} debts={debts} fixedAssets={fixedAssets} />
      <OperationList operations={operations} closedMonths={closedMonths} />
      <BackToAccountingLink />
    </AdminPageShell>
  );
}
