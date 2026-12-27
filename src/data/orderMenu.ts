import type { OrderCategory, OrderGroup, OrderOption, OrderProduct } from "@/types/order";

export const CUSTOMER_NAME_MAX_LENGTH = 40;

const EXTRA_PRICE = 500;

export const orderCategories: OrderCategory[] = [
  { id: "bakery", label: "Repostería" },
  { id: "cold-drinks", label: "Bebidas frías" },
  { id: "hot-drinks", label: "Bebidas calientes" },
];

const unpriced = (...labels: string[]): OrderOption[] => labels.map((label) => ({ label }));

const extrasGroup = (...labels: string[]): OrderGroup => ({
  id: "extras",
  label: "Extras",
  options: labels.map((label) => ({ label, price: EXTRA_PRICE })),
});

const drinkExtras = extrasGroup("Helado", "Licor", "Chantilly extra", "Topping extra");
const bakeryExtras = extrasGroup("Helado", "Chantilly extra", "Topping extra");

const bakeryItem = (id: string, label: string, basePrice: number): OrderProduct => ({
  id,
  category: "bakery",
  label,
  basePrice,
  groups: [bakeryExtras],
});

const drinkGroup = (options: OrderOption[]): OrderGroup => ({
  id: "drink",
  label: "Bebida",
  max: 1,
  required: true,
  options,
});

const sweetBase: OrderGroup = {
  id: "base",
  label: "Base dulce",
  max: 1,
  required: true,
  options: unpriced("Leche condensada", "Crema de avellanas", "Dulce de leche"),
};

const fruitGroup = (max: number): OrderGroup => ({
  id: "fruit",
  label: "Fruta",
  max,
  options: unpriced("Banano", "Fresa", "Melocotón"),
});

const toppings: OrderGroup = {
  id: "toppings",
  label: "Toppings",
  additionalPrice: EXTRA_PRICE,
  options: unpriced("Maní", "Almendras", "Chispas de colores", "Oreo"),
};

export const orderProducts: OrderProduct[] = [
  {
    id: "crepa",
    category: "bakery",
    label: "Crepa",
    basePrice: 2500,
    groups: [
      sweetBase,
      fruitGroup(2),
      { id: "ice-cream", label: "Helado", max: 1, options: unpriced("Vainilla", "Caramelo", "CremaChip", "Napolitano") },
      toppings,
    ],
  },
  {
    id: "waffles",
    category: "bakery",
    label: "Waffles",
    basePrice: 2000,
    groups: [sweetBase, fruitGroup(1), toppings],
  },
  bakeryItem("almond-crepa", "Crepa almendra", 2600),
  bakeryItem("pancakes", "Panqueques", 2000),
  bakeryItem("capresso", "Capresso", 2500),
  { id: "pan-pizza", category: "bakery", label: "Pan pizza", basePrice: 2500, groups: [] },
  {
    id: "milkshake",
    category: "cold-drinks",
    label: "Malteada",
    groups: [
      {
        id: "flavor",
        label: "Sabor",
        max: 1,
        required: true,
        options: [
          "Capuchino",
          "Fresa",
          "Melocotón",
          "Chocolate",
          "Mocca",
          "Irlandesa",
          "Carajillo",
          "Vaca Negra",
          "Oreo",
          "Vainilla",
        ].map((label) => ({ label, price: 2800 })),
      },
      drinkExtras,
    ],
  },
  {
    id: "cold-coffee",
    category: "cold-drinks",
    label: "Café frío",
    groups: [
      drinkGroup([
        { label: "Loro's Frost", price: 2200 },
        { label: "Affogato", price: 2600 },
        { label: "Frapuccino", price: 1700 },
        { label: "Frapuccino Mocca", price: 1800 },
        { label: "Frapuccino Irlandés", price: 2000 },
      ]),
      drinkExtras,
    ],
  },
  {
    id: "other-cold",
    category: "cold-drinks",
    label: "Batido y chocolate",
    groups: [
      drinkGroup([
        { label: "Batido de fresas", price: 1700 },
        { label: "Batido de melocotón", price: 1700 },
        { label: "Chocolate frío", price: 1500 },
      ]),
      drinkExtras,
    ],
  },
  {
    id: "hot-drink",
    category: "hot-drinks",
    label: "Bebida caliente",
    groups: [
      drinkGroup([
        { label: "Capuchino", price: 1500 },
        { label: "Latte", price: 1600 },
        { label: "Flat White", price: 1600 },
        { label: "Mocca", price: 1750 },
        { label: "Irlandés", price: 2000 },
        { label: "Americano", price: 1100 },
        { label: "Lungo", price: 1200 },
        { label: "Chocolate caliente", price: 1200 },
      ]),
      drinkExtras,
    ],
  },
];
