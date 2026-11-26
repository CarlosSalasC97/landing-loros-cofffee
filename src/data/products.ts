import type { CategoryOption, Product } from "@/types";

export const categoryOptions: CategoryOption[] = [
  { id: "todos", label: "Todo" },
  { id: "crepas", label: "Crepas" },
  { id: "malteadas", label: "Malteadas" },
  { id: "cafe", label: "Café" },
];

/** Agrega `price` (en colones) a cada producto cuando tengas los precios. */
export const products: Product[] = [
  {
    id: "crepa-helado",
    name: "Crepa con helado",
    description:
      "Crujiente por fuera, cremosa por dentro. Elige relleno de Nutella o leche condensada, con chantilly, chocolate y chispitas de colores.",
    category: "crepas",
    image: { src: "/images/menu/crepa-helado.jpg", alt: "Crepa con bola de helado, chantilly y chocolate" },
  },
  {
    id: "crepa-fresa-banano",
    name: "Crepa de fresa y banano",
    description:
      "Hecha al momento con fresa y banano frescos. Relleno de Nutella o leche condensada; toppings de maní, almendras o chispitas.",
    category: "crepas",
    image: { src: "/images/menu/crepa-fresa-banano.jpg", alt: "Crepas con fresa, banano y chantilly" },
  },
  {
    id: "malteada-fresa",
    name: "Malteada de fresa",
    description: "Dulce, cremosa y perfecta: pura fresa, con chantilly y chispitas de colores.",
    category: "malteadas",
    image: { src: "/images/menu/malteada-fresa.jpg", alt: "Malteada de fresa con chantilly" },
  },
  {
    id: "malteada-oreo",
    name: "Malteada de Oreo",
    description: "Galleta Oreo, chocolate y crema batida en cada sorbo.",
    category: "malteadas",
    image: { src: "/images/menu/malteada-oreo.jpg", alt: "Malteada de Oreo con crema batida y chocolate" },
  },
  {
    id: "cafe-frio",
    name: "Café frío",
    description: "Café helado con crema, preparado al momento y listo para llevar.",
    category: "cafe",
    image: { src: "/images/menu/cafe-frio.jpg", alt: "Café frío con crema en vaso para llevar" },
  },
];
