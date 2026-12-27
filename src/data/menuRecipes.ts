import type { OrderItem } from "@/types/order";

/** Nombre en la tabla `productos` de cada producto del menú; si depende de una opción, se indica por opción. */
const menuRecipes: Record<string, string | { group: string; byOption?: Record<string, string> }> = {
  crepa: "Crepas",
  waffles: "Waffles",
  pancakes: "Panqueques",
  capresso: "Capresso",
  "pan-pizza": "Pan pizza",
  milkshake: {
    group: "flavor",
    byOption: {
      Capuchino: "Malteada de Capuchino",
      Fresa: "Malteada de Fresa",
      Melocotón: "Malteada de Melocotón",
      Chocolate: "Malteada de Chocolate",
      Mocca: "Malteada de Mocca",
      Irlandesa: "Malteada de Irlandesa",
      Carajillo: "Malteada Carajillo",
      "Vaca Negra": "Malteada Vaca Negra",
      Oreo: "Malteada Oreo",
      Vainilla: "Malteada Vainilla",
    },
  },
  "cold-coffee": { group: "drink" },
  "other-cold": { group: "drink" },
  "hot-drink": { group: "drink" },
};

/** Sin una relación propia, la opción o el producto se llama igual en `productos`. */
export function findRecipeProduct({ productId, selection }: OrderItem): string {
  const recipe = menuRecipes[productId];
  if (!recipe) return productId;
  if (typeof recipe === "string") return recipe;
  const option = selection[recipe.group]?.[0] ?? productId;
  return recipe.byOption?.[option] ?? option;
}
