import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { RegisterCardForm } from "@/components/loyalty/RegisterCardForm";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { loyaltyProgram } from "@/data/loyalty";
import { siteConfig } from "@/data/site";
import { getRememberedCardCode } from "@/lib/cardCookie";
import { findCardByCode } from "@/models/loyaltyCardModel";

export const metadata: Metadata = {
  title: `Tarjeta de lealtad | ${siteConfig.name}`,
  description: `Junta ${loyaltyProgram.stampsForReward} sellos y llévate una ${loyaltyProgram.reward}.`,
};

export default async function LoyaltyLandingPage() {
  const rememberedCardCode = await getRememberedCardCode();
  const rememberedCard = rememberedCardCode ? await findCardByCode(rememberedCardCode) : null;
  if (rememberedCard) redirect(`/tarjeta/${rememberedCard.code}`);

  return (
    <main className="min-h-screen bg-cream">
      <section className="relative overflow-hidden bg-gradient-to-b from-black to-brown pb-36 pt-14 text-cream">
        <Container className="flex flex-col items-center gap-5 text-center">
          <Link href="/" aria-label={`${siteConfig.name}, inicio`}>
            <Image
              src="/images/logo.png"
              alt={`Logo de ${siteConfig.name}`}
              width={168}
              height={154}
              priority
              className="h-auto w-36 rounded-full border-[3px] border-orange bg-cream p-1 sm:w-40"
            />
          </Link>
          <span className="text-[13px] font-bold uppercase tracking-[3px] text-orange">Tarjeta de lealtad digital</span>
          <h1 className="text-[clamp(38px,7vw,56px)]">{siteConfig.name}</h1>
          <p className="max-w-[520px] text-lg opacity-92">
            Junta {loyaltyProgram.stampsForReward} sellos y llévate una{" "}
            <strong className="text-orange">{loyaltyProgram.reward}</strong>. Tu tarjeta vive en tu celular, sin
            descargar nada.
          </p>
          <ButtonLink href="/#catalogo" variant="outline" className="mt-2 w-full max-w-[360px]">
            Ver el menú
          </ButtonLink>
        </Container>
      </section>

      <Container className="relative -mt-24 flex max-w-[480px] flex-col gap-14 pb-16">
        <div className="rounded-card border-[3px] border-orange bg-cream p-7 shadow-2xl sm:p-8">
          <div className="mb-6 flex flex-col gap-1">
            <h2 className="text-[28px]">Crea tu tarjeta</h2>
            <p className="text-sm text-muted">Empiezas con {loyaltyProgram.welcomeStamps} sellos de bienvenida.</p>
          </div>
          <RegisterCardForm />
        </div>

        <section aria-labelledby="como-funciona" className="flex flex-col gap-6">
          <h2 id="como-funciona" className="text-center text-[30px]">
            Cómo funciona
          </h2>
          <ol className="flex flex-col gap-4">
            {loyaltyProgram.steps.map((step, index) => (
              <li key={step.title} className="flex items-start gap-4 rounded-card bg-cream-dark p-5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-orange font-heading text-lg text-black">
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-xl">{step.title}</h3>
                  <p className="text-[15px] text-muted">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <Link href="/login" className="text-center text-sm font-semibold text-muted no-underline hover:text-orange-dark">
          Acceso del personal
        </Link>
      </Container>
    </main>
  );
}
