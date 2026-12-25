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
    <AdminPageShell title="Insumos" description="Toca un insumo para editar su precio, unidad o existencia.">
      <details className="rounded-card border-2 border-cream-dark bg-white px-5">
        <summary className="min-h-12 cursor-pointer content-center font-bold">Nuevo insumo</summary>
        <div className="pb-5 pt-2">
          <SupplyForm />
        </div>
      </details>
      <SupplyStockList supplies={supplies} />
    </AdminPageShell>
  );
}
