"use client";

import { useState } from "react";
import { fieldControlClasses } from "@/components/ui/fieldStyles";
import { matchesSearch } from "@/lib/search";
import type { Recipe } from "@/models/recipeModel";

export function RecipeList({ recipes }: { recipes: Recipe[] }) {
  const [search, setSearch] = useState("");
  const matchCount = recipes.filter(({ productName }) => matchesSearch(productName, search)).length;

  if (recipes.length === 0) return <p className="text-muted">Aún no hay recetas registradas.</p>;

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-2xl">Recetas registradas ({recipes.length})</h2>
      <input
        type="search"
        aria-label="Buscar receta"
        placeholder="Buscar receta por producto"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className={fieldControlClasses}
      />
      {matchCount === 0 && <p className="text-muted">Ninguna receta coincide con la búsqueda.</p>}
      <ul hidden={matchCount === 0} className="rounded-card border-2 border-cream-dark bg-white px-4">
        {recipes.map(({ productId, productName, items }) => (
          <li
            key={productId}
            hidden={!matchesSearch(productName, search)}
            className="border-b border-cream-dark last:border-b-0"
          >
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
