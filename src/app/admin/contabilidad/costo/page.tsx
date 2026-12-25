import type { Metadata } from "next";
import { BackToAccountingLink } from "@/components/accounting/BackToAccountingLink";
import { SupplyCostForm } from "@/components/accounting/SupplyCostForm";
import { AdminPageShell } from "@/components/admin/AdminPageShell";
import { siteConfig } from "@/data/site";
import { requireAdmin } from "@/lib/adminAccess";
import { getToday, resolveMonth } from "@/lib/dates";

export const metadata: Metadata = {
  title: `Costo de insumos | ${siteConfig.name}`,
  robots: { index: false },
};

export default async function SupplyCostPage({ searchParams }: { searchParams: Promise<{ mes?: string | string[] }> }) {
  await requireAdmin();
  const { mes } = await searchParams;

  return (
    <AdminPageShell title="Costo de insumos" description="Anota cuánto de lo comprado se usó en el mes.">
      <SupplyCostForm month={resolveMonth(typeof mes === "string" ? mes : undefined)} currentMonth={getToday().slice(0, 7)} />
      <BackToAccountingLink />
    </AdminPageShell>
  );
}
