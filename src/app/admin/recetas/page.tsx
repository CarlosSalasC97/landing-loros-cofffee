import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminPageShell } from "@/components/admin/AdminPageShell";
import { RecipeForm } from "@/components/admin/RecipeForm";
import { RecipeList } from "@/components/admin/RecipeList";
import { siteConfig } from "@/data/site";
import { getSession } from "@/lib/session";
import { listProducts } from "@/models/productModel";
import { listRecipes } from "@/models/recipeModel";
import { listSupplies } from "@/models/supplyModel";

export const metadata: Metadata = {
  title: `Recetas | ${siteConfig.name}`,
  robots: { index: false },
};

export default async function RecipesPage() {
  if (!(await getSession())) redirect("/login");

  const [products, supplies, recipes] = await Promise.all([listProducts(), listSupplies(), listRecipes()]);
  const productOptions = products.map(({ id, name }) => ({ value: String(id), label: name }));
  const supplyOptions = supplies.map(({ id, name, unit }) => ({ value: String(id), label: `${name} (${unit})` }));
  const canRegister = productOptions.length > 0 && supplyOptions.length > 0;

  return (
    <AdminPageShell title="Recetas" description="Elige un producto y agrega, uno por uno, los insumos que lleva.">
      {canRegister ? (
        <RecipeForm productOptions={productOptions} supplyOptions={supplyOptions} />
      ) : (
        <p className="font-semibold text-red">Primero registra al menos un producto y un insumo.</p>
      )}
      <RecipeList recipes={recipes} />
    </AdminPageShell>
  );
}
