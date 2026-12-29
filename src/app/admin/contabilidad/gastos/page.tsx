import type { Metadata } from "next";
import { ExpenseForm } from "@/components/accounting/ExpenseForm";
import { BackToAccountingLink } from "@/components/accounting/BackToAccountingLink";
import { NewCategoryForm } from "@/components/accounting/NewCategoryForm";
import { AdminPageShell } from "@/components/admin/AdminPageShell";
import { siteConfig } from "@/data/site";
import { requireAdmin } from "@/lib/adminAccess";
import { getToday } from "@/lib/dates";
import { listExpenseCategories } from "@/models/categoryModel";
import { listSupplies } from "@/models/supplyModel";

export const metadata: Metadata = {
  title: `Registrar gasto | ${siteConfig.name}`,
  robots: { index: false },
};

export default async function ExpensesPage() {
  await requireAdmin();
  const [supplies, categories] = await Promise.all([listSupplies(), listExpenseCategories()]);

  return (
    <AdminPageShell title="Registrar gasto" description="Guarda el número de factura siempre que lo tengas.">
      <ExpenseForm today={getToday()} supplies={supplies} categories={categories} />
      <section className="flex flex-col gap-4">
        <h2 className="text-[28px]">Nueva categoría</h2>
        <NewCategoryForm />
      </section>
      <BackToAccountingLink />
    </AdminPageShell>
  );
}
