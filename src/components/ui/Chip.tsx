import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface ChipProps {
  children: ReactNode;
  selected?: boolean;
  /** Menos relleno lateral, para repartir varios chips en una sola fila angosta. */
  compact?: boolean;
  onClick: () => void;
}

const baseClasses =
  "min-h-11 cursor-pointer rounded-full border-2 border-brown py-2.5 font-text font-semibold transition-colors duration-200";

export function Chip({ children, selected = false, compact = false, onClick }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        baseClasses,
        compact ? "px-1 text-xs leading-tight sm:text-sm" : "px-5 text-sm",
        selected ? "bg-brown text-cream" : "bg-transparent text-brown hover:bg-cream-dark",
      )}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
