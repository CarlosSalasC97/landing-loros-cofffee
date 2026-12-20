import Image from "next/image";
import Link from "next/link";
import { ChristmasGarland } from "@/components/ui/ChristmasGarland";
import { Container } from "@/components/ui/Container";
import { navLinks, siteConfig } from "@/data/site";

export function Header() {
  return (
    <header className="sticky top-0 z-10 border-b-[3px] border-orange bg-black text-cream">
      <Container className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-2 sm:gap-y-3 sm:py-2.5">
        <Link
          href="/"
          className="flex items-center gap-3 no-underline"
          aria-label={`${siteConfig.name}, inicio`}
        >
          <Image src="/images/logo.png" alt="" width={56} height={51} priority className="h-auto w-11 sm:w-14" />
          <span className="font-heading text-xl sm:text-2xl">{siteConfig.name}</span>
        </Link>
        <nav aria-label="Navegación principal" className="w-full sm:w-auto">
          <ul className="flex flex-wrap justify-center gap-x-4 sm:justify-between sm:gap-x-7">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-block py-2 text-sm sm:py-2.5 sm:text-[15px] font-semibold no-underline hover:text-orange"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
      <ChristmasGarland />
    </header>
  );
}
