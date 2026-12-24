import type { NavLink } from "@/types";

export const ADMIN_HOME = "/admin";

/** Para sumar una página al panel, crea la ruta en src/app/admin y agrégala aquí. */
export const adminNavLinks: NavLink[] = [{ label: "Tarjetas", href: ADMIN_HOME }];
