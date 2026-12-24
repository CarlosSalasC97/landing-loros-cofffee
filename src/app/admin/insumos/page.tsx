import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminPageShell } from "@/components/admin/AdminPageShell";
import { SupplyForm } from "@/components/admin/SupplyForm";
import { siteConfig } from "@/data/site";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: `Insumos | ${siteConfig.name}`,
  robots: { index: false },
};

export default async function SuppliesPage() {
  if (!(await getSession())) redirect("/login");

  return (
    <AdminPageShell title="Registrar insumo" description="Anota el nombre, la unidad de medida y cuánto hay en existencia.">
      <SupplyForm />
    </AdminPageShell>
  );
}
