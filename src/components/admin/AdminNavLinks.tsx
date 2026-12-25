"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ADMIN_HOME } from "@/data/adminNav";
import { cn } from "@/lib/cn";
import type { NavLink } from "@/types";

type Layout = "bar" | "drawer";

const listStyles: Record<Layout, string> = {
  bar: "flex gap-x-2",
  drawer: "flex flex-col gap-1",
};

const linkStyles: Record<Layout, string> = {
  bar: "inline-block rounded-full px-4 py-2 text-[15px]",
  drawer: "block rounded-photo px-4 py-3 text-[17px]",
};

function isActiveLink(pathname: string, href: string): boolean {
  if (href === ADMIN_HOME) return pathname === ADMIN_HOME;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminNavLinks({ layout, links }: { layout: Layout; links: NavLink[] }) {
  const pathname = usePathname();

  return (
    <ul className={listStyles[layout]}>
      {links.map((link) => {
        const isActive = isActiveLink(pathname, link.href);
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                linkStyles[layout],
                "font-semibold no-underline transition-colors duration-200",
                isActive ? "bg-orange text-black" : "hover:bg-white/10 hover:text-orange",
              )}
            >
              {link.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
