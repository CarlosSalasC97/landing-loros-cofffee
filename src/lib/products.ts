import type { CategoryOption, Product } from "@/types";

export type CategoryFilter = CategoryOption["id"];

export function filterProductsByCategory(
  products: readonly Product[],
  category: CategoryFilter,
): Product[] {
  if (category === "todos") return [...products];
  return products.filter((product) => product.category === category);
}
