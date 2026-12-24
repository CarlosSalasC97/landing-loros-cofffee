import Image from "next/image";
import Link from "next/link";
import { SideDrawer } from "@/components/ui/SideDrawer";
import { navLinks, siteConfig } from "@/data/site";

export function MobileNav() {
  return (
    <SideDrawer
      id="menu-movil"
      label="Menú"
      header={
        <Link href="/" className="flex items-center gap-3 no-underline">
          <Image src="/images/logo.png" alt="" width={56} height={51} className="h-auto w-10" />
          <span className="font-heading text-xl">{siteConfig.name}</span>
        </Link>
      }
    >
      <nav aria-label="Navegación principal">
        <ul className="flex flex-col gap-1">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="block rounded-photo px-4 py-3 text-[17px] font-semibold no-underline transition-colors duration-200 hover:bg-white/10 hover:text-orange"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </SideDrawer>
  );
}
