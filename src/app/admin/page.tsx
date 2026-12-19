import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { logout } from "@/controllers/authController";
import { siteConfig } from "@/data/site";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: `Panel | ${siteConfig.name}`,
  robots: { index: false },
};

export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <>
      <header className="border-b-[3px] border-orange bg-black text-cream">
        <Container className="flex items-center justify-between gap-6 py-4">
          <span className="font-heading text-xl sm:text-2xl">{siteConfig.name}</span>
          <form action={logout}>
            <button
              type="submit"
              className="inline-flex min-h-10 items-center rounded-full border-2 border-current px-5 text-sm font-bold transition duration-200 hover:bg-white/10"
            >
              Cerrar sesión
            </button>
          </form>
        </Container>
      </header>
      <main>
        <Container className="flex flex-col gap-3 py-16">
          <span className="text-[13px] font-bold uppercase tracking-[3px] text-orange">Panel administrativo</span>
          <h1 className="text-[clamp(34px,5vw,46px)]">Hola, {session.username}</h1>
          <p className="max-w-[660px] text-lg text-muted">Iniciaste sesión correctamente.</p>
        </Container>
      </main>
    </>
  );
}
