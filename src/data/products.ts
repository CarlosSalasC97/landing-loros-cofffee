import type { CategoryOption, Product } from "@/types";

export const categoryOptions: CategoryOption[] = [
  { id: "todos", label: "Todo" },
  { id: "bebidas", label: "Bebidas" },
  { id: "granos", label: "Granos" },
  { id: "reposteria", label: "Repostería" },
];

/** Agrega `price` (en colones) a cada producto cuando tengas los precios. */
export const products: Product[] = [
  {
    id: "espresso",
    name: "Espresso",
    description: "Corto e intenso, de nuestro tueste de la casa.",
    category: "bebidas",
    image: { src: "/images/products/espresso.jpg", alt: "Taza de espresso" },
  },
  {
    id: "cappuccino",
    name: "Cappuccino",
    description: "Espresso con leche texturizada y espuma suave.",
    category: "bebidas",
    image: { src: "/images/products/cappuccino.jpg", alt: "Cappuccino con espuma" },
  },
  {
    id: "chorreado",
    name: "Chorreado",
    description: "Método tradicional costarricense, filtrado lento.",
    category: "bebidas",
    image: { src: "/images/products/chorreado.jpg", alt: "Café chorreado" },
  },
  {
    id: "cafe-grano",
    name: "Café en grano 340 g",
    description: "Tueste medio con notas de chocolate y caramelo.",
    category: "granos",
    image: { src: "/images/products/cafe-grano.jpg", alt: "Bolsa de café en grano" },
  },
  {
    id: "cafe-molido",
    name: "Café molido 340 g",
    description: "Molido a tu gusto: espresso, prensa o chorreador.",
    category: "granos",
    image: { src: "/images/products/cafe-molido.jpg", alt: "Bolsa de café molido" },
  },
  {
    id: "croissant",
    name: "Croissant de mantequilla",
    description: "Horneado cada mañana en nuestra cocina.",
    category: "reposteria",
    image: { src: "/images/products/croissant.jpg", alt: "Croissant recién horneado" },
  },
];
