import Link from "next/link";
import { formatMonth, shiftMonth } from "@/lib/dates";

const monthLinkClasses =
  "inline-flex size-11 items-center justify-center rounded-full border-2 border-brown text-xl font-bold text-brown no-underline hover:bg-cream-dark";

interface MonthNavProps {
  month: string;
  buildHref: (month: string) => string;
}

export function MonthNav({ month, buildHref }: MonthNavProps) {
  return (
    <nav aria-label="Cambiar de mes" className="flex items-center gap-4">
      <Link href={buildHref(shiftMonth(month, -1))} className={monthLinkClasses} aria-label="Mes anterior">
        ‹
      </Link>
      <p className="min-w-44 text-center font-heading text-2xl first-letter:uppercase">{formatMonth(month)}</p>
      <Link href={buildHref(shiftMonth(month, 1))} className={monthLinkClasses} aria-label="Mes siguiente">
        ›
      </Link>
    </nav>
  );
}
