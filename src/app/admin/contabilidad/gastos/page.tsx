import type { Metadata } from "next";
import { ExpenseForm } from "@/components/accounting/ExpenseForm";
import { BackToAccountingLink } from "@/components/accounting/BackToAccountingLink";
import { CategoryList } from "@/components/accounting/CategoryList";
import { NewCategoryForm } from "@/components/accounting/NewCategoryForm";
import { AdminPageShell } from "@/components/admin/AdminPageShell";
import { expenseCategories } from "@/data/accounting";
import { siteConfig } from "@/data/site";
import { requireAdmin } from "@/lib/adminAccess";
import { getToday } from "@/lib/dates";
import { listCustomCategories } from "@/models/categoryModel";
import { listSupplies } from "@/models/supplyModel";

export const metadata: Metadata = {
  title: `Registrar gasto | ${siteConfig.name}`,
  robots: { index: false },
};

export default async function ExpensesPage() {
  await requireAdmin();
  const [supplies, customCategories] = await Promise.all([listSupplies(), listCustomCategories()]);

  return (
    <AdminPageShell title="Registrar gasto" description="Guarda el número de factura siempre que lo tengas.">
      <ExpenseForm today={getToday()} supplies={supplies} categories={[...expenseCategories, ...customCategories]} />
      <section className="flex flex-col gap-4">
        <h2 className="text-[28px]">Nueva categoría</h2>
        <NewCategoryForm />
        <CategoryList categories={customCategories} />
      </section>
      <BackToAccountingLink />
    </AdminPageShell>
  );
}
