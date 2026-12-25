import type { Metadata } from "next";
import { BackToAccountingLink } from "@/components/accounting/BackToAccountingLink";
import { OperationForm } from "@/components/accounting/OperationForm";
import { OperationList } from "@/components/accounting/OperationList";
import { AdminPageShell } from "@/components/admin/AdminPageShell";
import { siteConfig } from "@/data/site";
import { requireAdmin } from "@/lib/adminAccess";
import { getToday } from "@/lib/dates";
import { listOpenDebts, listOperations } from "@/models/balanceModel";

export const metadata: Metadata = {
  title: `Capital, traslados y abonos | ${siteConfig.name}`,
  robots: { index: false },
};

export default async function OperationsPage() {
  await requireAdmin();
  const [debts, operations] = await Promise.all([listOpenDebts(), listOperations()]);

  return (
    <AdminPageShell
      title="Capital, traslados y abonos"
      description="Registra aportes, equipo, depósitos, retiros y pagos de cuentas pendientes."
    >
      <OperationForm today={getToday()} debts={debts} />
      <OperationList operations={operations} />
      <BackToAccountingLink />
    </AdminPageShell>
  );
}
