import type { NavLink } from "@/types";

export const ADMIN_HOME = "/admin";

/** Para sumar una página al panel, crea la ruta en src/app/admin y agrégala aquí. */
export const adminNavLinks: NavLink[] = [
  { label: "Sellos", href: ADMIN_HOME },
  { label: "Insumos", href: `${ADMIN_HOME}/insumos` },
  { label: "Productos", href: `${ADMIN_HOME}/productos` },
  { label: "Recetas", href: `${ADMIN_HOME}/recetas` },
];
