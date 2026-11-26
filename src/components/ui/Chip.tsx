import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface ChipProps {
  children: ReactNode;
  selected?: boolean;
  onClick: () => void;
}

const baseClasses =
  "min-h-11 cursor-pointer rounded-full border-2 border-brown px-5 py-2.5 font-text text-sm font-semibold transition-colors duration-200";

export function Chip({ children, selected = false, onClick }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        baseClasses,
        selected ? "bg-brown text-cream" : "bg-transparent text-brown hover:bg-cream-dark",
      )}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
