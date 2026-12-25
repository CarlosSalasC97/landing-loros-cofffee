import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminPageShell } from "@/components/admin/AdminPageShell";
import { SupplyForm } from "@/components/admin/SupplyForm";
import { SupplyStockList } from "@/components/admin/SupplyStockList";
import { siteConfig } from "@/data/site";
import { getSession } from "@/lib/session";
import { listSupplies } from "@/models/supplyModel";

export const metadata: Metadata = {
  title: `Insumos | ${siteConfig.name}`,
  robots: { index: false },
};

export default async function SuppliesPage() {
  if (!(await getSession())) redirect("/login");
  const supplies = await listSupplies();

  return (
    <AdminPageShell title="Insumos" description="Registra cada insumo y edita su precio o su existencia cuando cambien.">
      <SupplyForm />
      <SupplyStockList supplies={supplies} />
    </AdminPageShell>
  );
}
