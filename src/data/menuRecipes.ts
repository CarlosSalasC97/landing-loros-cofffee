import type { OrderItem } from "@/types/order";

/** Nombre en la tabla `productos` de cada producto del menú; si depende de una opción, se indica por opción. */
const menuRecipes: Record<string, string | { group: string; byOption?: Record<string, string> }> = {
  crepa: "Crepas",
  "crepa-almendra": "Crepas almendra",
  waffles: "Waffles",
  pancakes: "Panqueques",
  capresso: "Capresso",
  milkshake: {
    group: "flavor",
    byOption: {
      Capuchino: "Malteada de Capuchino",
      Fresa: "Malteada de Fresa",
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

const sameName = (option: string): string => option;
const toppingRecipe = (option: string): string => `Topping: ${option}`;
const crepaRecipe = (option: string): string => `Crepa: ${option}`;
const waffleRecipe = (option: string): string => `Waffle: ${option}`;

const crepaOptionRecipes = {
  base: crepaRecipe,
  fruit: crepaRecipe,
  "ice-cream": () => crepaRecipe("Helado"),
  toppings: toppingRecipe,
};

/** Grupos cuyas opciones descuentan su propia receta. La porción cambia entre crepa y waffle, por eso van aparte. */
const optionRecipes: Record<string, Record<string, (option: string) => string>> = {
  crepa: crepaOptionRecipes,
  "crepa-almendra": crepaOptionRecipes,
  waffles: { base: waffleRecipe, fruit: waffleRecipe, toppings: toppingRecipe },
};
const sharedOptionRecipes = { extras: sameName };

/** Sin una relación propia, la opción o el producto se llama igual en `productos`. */
function findMainRecipe({ productId, selection }: OrderItem): string {
  const recipe = menuRecipes[productId];
  if (!recipe) return productId;
  if (typeof recipe === "string") return recipe;
  const option = selection[recipe.group]?.[0] ?? productId;
  return recipe.byOption?.[option] ?? option;
}

function findOptionRecipes({ productId, selection }: OrderItem): string[] {
  return Object.entries({ ...sharedOptionRecipes, ...optionRecipes[productId] }).flatMap(([groupId, toRecipeName]) =>
    (selection[groupId] ?? []).map(toRecipeName),
  );
}

export function findRecipeProducts(item: OrderItem): string[] {
  return [findMainRecipe(item), ...findOptionRecipes(item)];
}
