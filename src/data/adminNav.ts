import type { NavLink } from "@/types";

export const ADMIN_HOME = "/admin";

export interface AdminNavLink extends NavLink {
  adminOnly?: boolean;
}

/** Para sumar una página al panel, crea la ruta en src/app/admin y agrégala aquí. */
export const adminNavLinks: AdminNavLink[] = [
  { label: "Sellos", href: ADMIN_HOME },
  { label: "Comandas", href: `${ADMIN_HOME}/comandas` },
  { label: "Insumos", href: `${ADMIN_HOME}/insumos` },
  { label: "Productos", href: `${ADMIN_HOME}/productos` },
  { label: "Recetas", href: `${ADMIN_HOME}/recetas` },
  { label: "Contabilidad", href: `${ADMIN_HOME}/contabilidad`, adminOnly: true },
];
