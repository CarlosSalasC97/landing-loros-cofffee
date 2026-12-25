import type { Metadata } from "next";
import { SalesForm } from "@/components/accounting/SalesForm";
import { BackToAccountingLink } from "@/components/accounting/BackToAccountingLink";
import { AdminPageShell } from "@/components/admin/AdminPageShell";
import { siteConfig } from "@/data/site";
import { requireAdmin } from "@/lib/adminAccess";
import { getToday } from "@/lib/dates";

export const metadata: Metadata = {
  title: `Registrar ventas | ${siteConfig.name}`,
  robots: { index: false },
};

export default async function SalesPage() {
  await requireAdmin();

  return (
    <AdminPageShell title="Registrar ventas" description="Anota el total del día por método de pago.">
      <SalesForm today={getToday()} />
      <BackToAccountingLink />
    </AdminPageShell>
  );
}
