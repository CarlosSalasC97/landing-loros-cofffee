import Image from "next/image";
import Link from "next/link";
import { MobileNav } from "@/components/layout/MobileNav";
import { ChristmasGarland } from "@/components/ui/ChristmasGarland";
import { Container } from "@/components/ui/Container";
import { navLinks, siteConfig } from "@/data/site";

export function Header() {
  return (
    <header className="sticky top-0 z-10 border-b-[3px] border-orange bg-black text-cream">
      <Container className="flex items-center justify-between gap-x-6 py-2 lg:py-2.5">
        <Link
          href="/"
          className="flex items-center gap-3 no-underline"
          aria-label={`${siteConfig.name}, inicio`}
        >
          <Image src="/images/logo.png" alt="" width={56} height={50} priority className="h-auto w-11 lg:w-14" />
          <span className="whitespace-nowrap font-heading text-xl lg:text-2xl">{siteConfig.name}</span>
        </Link>
        <nav aria-label="Navegación principal" className="hidden lg:block">
          <ul className="flex gap-x-4 whitespace-nowrap xl:gap-x-7">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-block py-2.5 text-[15px] font-semibold no-underline hover:text-orange"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <MobileNav />
      </Container>
      <ChristmasGarland />
    </header>
  );
}
