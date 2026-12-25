import Image from "next/image";
import Link from "next/link";
import { AdminNavLinks } from "@/components/admin/AdminNavLinks";
import { LogoutButton } from "@/components/admin/LogoutButton";
import { Container } from "@/components/ui/Container";
import { SideDrawer } from "@/components/ui/SideDrawer";
import { ADMIN_HOME, adminNavLinks } from "@/data/adminNav";
import { siteConfig } from "@/data/site";
import { isAdmin } from "@/lib/adminAccess";
import { getSession } from "@/lib/session";

function AdminBrand() {
  return (
    <Link href={ADMIN_HOME} className="flex items-center gap-3 no-underline" aria-label={`${siteConfig.name}, panel`}>
      <Image src="/images/logo.png" alt="" width={56} height={51} className="h-auto w-10 lg:w-12" />
      <span className="flex flex-col leading-tight">
        <span className="font-heading text-xl lg:text-2xl">{siteConfig.name}</span>
        <span className="text-[11px] font-bold uppercase tracking-[3px] text-orange">Panel</span>
      </span>
    </Link>
  );
}

export async function AdminHeader() {
  const userIsAdmin = isAdmin(await getSession());
  const links = adminNavLinks.filter((link) => !link.adminOnly || userIsAdmin);

  return (
    <header className="sticky top-0 z-10 border-b-[3px] border-orange bg-black text-cream">
      <Container className="flex items-center justify-between gap-x-6 py-2.5">
        <AdminBrand />

        <nav aria-label="Navegación del panel" className="hidden flex-1 lg:block">
          <AdminNavLinks layout="bar" links={links} />
        </nav>
        <LogoutButton className="hidden lg:block" />

        <SideDrawer id="menu-panel" label="Menú del panel" header={<AdminBrand />} footer={<LogoutButton />}>
          <nav aria-label="Navegación del panel">
            <AdminNavLinks layout="drawer" links={links} />
          </nav>
        </SideDrawer>
      </Container>
    </header>
  );
}
