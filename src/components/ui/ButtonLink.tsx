import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "outline" | "dark" | "light";

interface ButtonLinkProps {
  href: string;
  children: ReactNode;
  variant?: ButtonVariant;
  /** Abre el enlace en una pestaña nueva (redes sociales, WhatsApp, mapas). */
  external?: boolean;
  className?: string;
}

const baseClasses =
  "inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border-2 px-[26px] py-3 font-text text-[15px] font-bold no-underline transition duration-200 hover:-translate-y-0.5";

const variantClasses: Record<ButtonVariant, string> = {
  primary: "border-transparent bg-orange text-black hover:bg-orange-light",
  outline: "border-current bg-transparent text-inherit hover:bg-white/10",
  dark: "border-transparent bg-black text-cream hover:bg-brown",
  light: "border-transparent bg-cream text-black hover:bg-white",
};

export function ButtonLink({
  href,
  children,
  variant = "primary",
  external = false,
  className,
}: ButtonLinkProps) {
  const classes = cn(baseClasses, variantClasses[variant], className);

  if (external) {
    return (
      <a href={href} className={classes} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  );
}
