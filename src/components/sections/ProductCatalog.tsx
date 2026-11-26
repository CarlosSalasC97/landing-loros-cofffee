"use client";

import { useMemo, useState } from "react";
import { ProductCard } from "@/components/cards/ProductCard";
import { Chip } from "@/components/ui/Chip";
import { type CategoryFilter, filterProductsByCategory } from "@/lib/products";
import type { CategoryOption, Product } from "@/types";

interface ProductCatalogProps {
  products: Product[];
  categories: CategoryOption[];
}

export function ProductCatalog({ products, categories }: ProductCatalogProps) {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("todos");

  const visibleProducts = useMemo(
    () => filterProductsByCategory(products, activeCategory),
    [products, activeCategory],
  );

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar productos por categoría">
        {categories.map((category) => (
          <Chip
            key={category.id}
            selected={category.id === activeCategory}
            onClick={() => setActiveCategory(category.id)}
          >
            {category.label}
          </Chip>
        ))}
      </div>

      <ul className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-6">
        {visibleProducts.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </div>
  );
}
