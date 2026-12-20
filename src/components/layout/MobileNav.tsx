"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CloseIcon, MenuIcon } from "@/components/icons";
import { navLinks, siteConfig } from "@/data/site";
import { cn } from "@/lib/cn";

const SIDEBAR_ID = "menu-movil";

export function MobileNav() {
  const [isOpen, setIsOpen] = useState(false);
  const closeMenu = () => setIsOpen(false);

  useEffect(() => {
    if (!isOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-expanded={isOpen}
        aria-controls={SIDEBAR_ID}
        aria-label="Abrir menú"
        className="inline-flex size-11 items-center justify-center rounded-full border-2 border-cream/30 transition-colors duration-200 hover:border-orange hover:text-orange"
      >
        <MenuIcon size={22} />
      </button>

      <div
        onClick={closeMenu}
        aria-hidden="true"
        className={cn(
          "fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-300",
          isOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <aside
        id={SIDEBAR_ID}
        aria-label="Menú"
        inert={!isOpen}
        className={cn(
          "fixed inset-y-0 right-0 z-50 flex w-72 max-w-[82vw] flex-col border-l-[3px] border-orange bg-gradient-to-b from-black to-brown shadow-2xl transition-transform duration-300 ease-out",
          isOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flex items-center justify-between gap-3 border-b border-brown-light px-5 py-4">
          <Link href="/" onClick={closeMenu} className="flex items-center gap-3 no-underline">
            <Image src="/images/logo.png" alt="" width={56} height={51} className="h-auto w-10" />
            <span className="font-heading text-xl">{siteConfig.name}</span>
          </Link>
          <button
            type="button"
            onClick={closeMenu}
            aria-label="Cerrar menú"
            className="inline-flex size-10 items-center justify-center rounded-full transition-colors duration-200 hover:bg-white/10 hover:text-orange"
          >
            <CloseIcon size={22} />
          </button>
        </div>

        <nav aria-label="Navegación principal" className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={closeMenu}
                  className="block rounded-photo px-4 py-3 text-[17px] font-semibold no-underline transition-colors duration-200 hover:bg-white/10 hover:text-orange"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </div>
  );
}
