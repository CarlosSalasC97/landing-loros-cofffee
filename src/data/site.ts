import type { NavLink } from "@/types";

/**
 * Datos generales del negocio. Los valores entre corchetes son
 * marcadores que hay que reemplazar por la información real.
 */
const DEFAULT_SITE_URL = "http://localhost:3000";

export const siteConfig = {
  /** Define NEXT_PUBLIC_SITE_URL con el dominio real al publicar; las vistas previas (Open Graph) lo necesitan. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? DEFAULT_SITE_URL,
  name: "Loro's Coffee",
  tagline: "Café de especialidad",
  description:
    "Café de especialidad tostado en casa y preparado a mano por un equipo que ama lo que hace.",
  whatsapp: {
    display: "6361-4598",
    /** Número completo con código de país (Costa Rica: 506). */
    international: "50663614598",
    defaultMessage: "¡Hola Loro's Coffee! Quisiera hacer una consulta.",
  },
  address: "Detrás de la Escuela Central de Río Claro, Puntarenas",
  hours: "Lunes a sábado, de 11:00 a. m. a 9:00 p. m.",
  mapsEmbedUrl: "https://www.google.com/maps?q=8.6778534,-83.0632863&z=17&output=embed",
  mapsUrl: "https://www.google.com/maps/place/Loro's+Coffee/@8.6778534,-83.0658612,861m/data=!3m2!1e3!4b1!4m6!3m5!1s0x8fa44ffa2a8a9e3d:0xa70568f652c4817f!8m2!3d8.6778534!4d-83.0632863!16s%2Fg%2F11nvjkvl1s",
} as const;

export const ORDER_PAGE_PATH = "/arma-tu-pedido";

export const navLinks: NavLink[] = [
  { label: "Nosotros", href: "/#equipo" },
  { label: "Catálogo", href: "/#catalogo" },
  { label: "Arma tu pedido!!", href: ORDER_PAGE_PATH },
  { label: "Redes", href: "/#redes" },
  { label: "Contacto", href: "/#contacto" },
  { label: "Mi tarjeta", href: "/tarjeta" },
  { label: "Iniciar sesión", href: "/login" },
];
