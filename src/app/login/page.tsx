import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { LoginForm } from "@/components/auth/LoginForm";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  title: `Iniciar sesión | ${siteConfig.name}`,
  robots: { index: false },
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-6 py-12">
      <div className="w-full max-w-[420px] overflow-hidden rounded-card border-[3px] border-orange bg-cream shadow-2xl">
        <div className="flex flex-col items-center gap-3 bg-brown px-8 pb-7 pt-8 text-center text-cream">
          <Link href="/" aria-label={`${siteConfig.name}, inicio`}>
            <Image src="/images/logo.png" alt="" width={84} height={77} priority className="h-auto w-20" />
          </Link>
          <span className="text-[13px] font-bold uppercase tracking-[3px] text-orange">Panel administrativo</span>
          <h1 className="text-[clamp(30px,6vw,38px)]">{siteConfig.name}</h1>
        </div>

        <div className="flex flex-col gap-6 px-8 py-8">
          <LoginForm />
          <Link href="/" className="text-center text-sm font-semibold text-muted no-underline hover:text-orange-dark">
            ← Volver al sitio
          </Link>
        </div>
      </div>
    </main>
  );
}
