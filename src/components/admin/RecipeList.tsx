import type { Recipe } from "@/models/recipeModel";

export function RecipeList({ recipes }: { recipes: Recipe[] }) {
  if (recipes.length === 0) return <p className="text-muted">Aún no hay recetas registradas.</p>;

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-2xl">Recetas registradas ({recipes.length})</h2>
      <ul className="rounded-card border-2 border-cream-dark bg-white px-4">
        {recipes.map(({ productId, productName, items }) => (
          <li key={productId} className="border-b border-cream-dark last:border-b-0">
            <details>
              <summary className="cursor-pointer py-3 font-semibold">
                {productName} <span className="font-normal text-muted">· {items.length} insumos</span>
              </summary>
              <ul className="flex flex-col gap-1 pb-3">
                {items.map(({ supplyId, supplyName, unit, quantity }) => (
                  <li key={supplyId} className="flex justify-between gap-4">
                    <span>{supplyName}</span>
                    <span className="text-muted">
                      {quantity} {unit}
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}
