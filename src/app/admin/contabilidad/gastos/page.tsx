import type { Metadata } from "next";
import { ExpenseForm } from "@/components/accounting/ExpenseForm";
import { BackToAccountingLink } from "@/components/accounting/BackToAccountingLink";
import { AdminPageShell } from "@/components/admin/AdminPageShell";
import { siteConfig } from "@/data/site";
import { requireAdmin } from "@/lib/adminAccess";
import { getToday } from "@/lib/dates";
import { listSupplies } from "@/models/supplyModel";

export const metadata: Metadata = {
  title: `Registrar gasto | ${siteConfig.name}`,
  robots: { index: false },
};

export default async function ExpensesPage() {
  await requireAdmin();
  const supplies = await listSupplies();

  return (
    <AdminPageShell title="Registrar gasto" description="Guarda el número de factura siempre que lo tengas.">
      <ExpenseForm today={getToday()} supplies={supplies} />
      <BackToAccountingLink />
    </AdminPageShell>
  );
}
