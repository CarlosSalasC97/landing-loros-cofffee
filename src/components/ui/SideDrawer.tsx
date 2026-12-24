"use client";

import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { CloseIcon, MenuIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

interface SideDrawerProps {
  id: string;
  label: string;
  header: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}

export function SideDrawer({ id, label, header, footer, children }: SideDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const closeDrawer = () => setIsOpen(false);

  // Cerrar al tocar cualquier enlace evita pasarle onClick a cada uno desde quien usa el drawer.
  const closeOnLinkClick = (event: MouseEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest("a")) closeDrawer();
  };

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
        aria-controls={id}
        aria-label={`Abrir ${label.toLowerCase()}`}
        className="inline-flex size-11 items-center justify-center rounded-full border-2 border-cream/30 transition-colors duration-200 hover:border-orange hover:text-orange"
      >
        <MenuIcon size={22} />
      </button>

      <div
        onClick={closeDrawer}
        aria-hidden="true"
        className={cn(
          "fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-300",
          isOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <aside
        id={id}
        aria-label={label}
        inert={!isOpen}
        onClick={closeOnLinkClick}
        className={cn(
          "fixed inset-y-0 right-0 z-50 flex w-72 max-w-[82vw] flex-col border-l-[3px] border-orange bg-gradient-to-b from-black to-brown text-cream shadow-2xl transition-transform duration-300 ease-out",
          isOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flex items-center justify-between gap-3 border-b border-brown-light px-5 py-4">
          {header}
          <button
            type="button"
            onClick={closeDrawer}
            aria-label={`Cerrar ${label.toLowerCase()}`}
            className="inline-flex size-10 items-center justify-center rounded-full transition-colors duration-200 hover:bg-white/10 hover:text-orange"
          >
            <CloseIcon size={22} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">{children}</div>

        {footer && <div className="border-t border-brown-light px-5 py-4">{footer}</div>}
      </aside>
    </div>
  );
}
