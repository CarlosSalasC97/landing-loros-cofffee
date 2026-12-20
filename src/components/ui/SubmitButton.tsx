import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SubmitButtonProps {
  children: ReactNode;
  pendingLabel?: string;
  isPending?: boolean;
  variant?: "primary" | "dark";
  className?: string;
}

const variantClasses = {
  primary: "bg-orange text-black hover:bg-orange-light",
  dark: "bg-black text-cream hover:bg-brown",
};

export function SubmitButton({ children, pendingLabel, isPending = false, variant = "primary", className }: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={isPending}
      className={cn(
        "inline-flex min-h-12 items-center justify-center rounded-full border-2 border-transparent px-[26px] py-3 text-[15px] font-bold transition duration-200 hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-60",
        variantClasses[variant],
        className,
      )}
    >
      {isPending && pendingLabel ? pendingLabel : children}
    </button>
  );
}
