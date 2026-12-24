import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminPageShell } from "@/components/admin/AdminPageShell";
import { ProductForm } from "@/components/admin/ProductForm";
import { siteConfig } from "@/data/site";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: `Productos | ${siteConfig.name}`,
  robots: { index: false },
};

export default async function ProductsPage() {
  if (!(await getSession())) redirect("/login");

  return (
    <AdminPageShell title="Registrar producto" description="Anota el nombre del producto nuevo.">
      <ProductForm />
    </AdminPageShell>
  );
}
