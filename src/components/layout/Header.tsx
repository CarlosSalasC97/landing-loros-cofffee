import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { navLinks, siteConfig } from "@/data/site";

export function Header() {
  return (
    <header className="sticky top-0 z-10 border-b-[3px] border-orange bg-black text-cream">
      <Container className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-2.5">
        <Link
          href="/"
          className="flex items-center gap-3 no-underline"
          aria-label={`${siteConfig.name}, inicio`}
        >
          <Image src="/images/logo.png" alt="" width={56} height={51} priority />
          <span className="font-heading text-2xl">{siteConfig.name}</span>
        </Link>
        <nav aria-label="Navegación principal">
          <ul className="flex flex-wrap gap-x-7 gap-y-1">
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
      </Container>
    </header>
  );
}
