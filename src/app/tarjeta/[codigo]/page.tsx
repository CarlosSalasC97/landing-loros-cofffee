import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CardHistory } from "@/components/loyalty/CardHistory";
import { StampGrid } from "@/components/loyalty/StampGrid";
import { Container } from "@/components/ui/Container";
import { signOutOfCard } from "@/controllers/loyaltyController";
import { loyaltyProgram } from "@/data/loyalty";
import { siteConfig } from "@/data/site";
import { formatPhone } from "@/lib/phone";
import { findCardByCode, listCardMovements } from "@/models/loyaltyCardModel";

export const metadata: Metadata = {
  title: `Mi tarjeta | ${siteConfig.name}`,
  robots: { index: false },
};

interface CardPageProps {
  params: Promise<{ codigo: string }>;
}

function firstName(fullName: string): string {
  return fullName.split(/\s+/)[0];
}

export default async function LoyaltyCardPage({ params }: CardPageProps) {
  const { codigo } = await params;
  const card = await findCardByCode(codigo);
  if (!card) notFound();

  const movements = await listCardMovements(card.id);
  const { stampsForReward, reward, purchaseRule } = loyaltyProgram;
  const hasReward = card.stamps >= stampsForReward;
  const stampsLeft = stampsForReward - card.stamps;

  return (
    <main className="min-h-screen bg-gradient-to-b from-black to-brown py-10 text-cream">
      <Container className="flex max-w-[480px]! flex-col gap-8">
        <Link href="/" className="flex items-center gap-3 self-center no-underline" aria-label={`${siteConfig.name}, inicio`}>
          <Image src="/images/logo.png" alt="" width={56} height={51} priority className="h-auto w-12" />
          <span className="font-heading text-2xl">{siteConfig.name}</span>
        </Link>

        <article className="flex flex-col gap-6 rounded-card border-[3px] border-orange bg-brown-light/60 p-7 shadow-2xl">
          <header className="flex items-start justify-between gap-4">
            <div>
              <span className="text-[13px] font-bold uppercase tracking-[3px] text-orange">Tarjeta de lealtad</span>
              <h1 className="mt-1 text-[clamp(30px,7vw,38px)]">Hola, {firstName(card.name)}</h1>
            </div>
            <p className="shrink-0 text-right font-heading text-[34px] leading-none">
              {card.stamps}
              <span className="text-lg text-cream-dark/70">/{stampsForReward}</span>
            </p>
          </header>

          <StampGrid stamps={card.stamps} />

          <p className="text-center text-sm text-cream-dark/80">{purchaseRule}</p>

          <p
            className={
              hasReward
                ? "rounded-photo bg-orange px-4 py-3 text-center font-bold text-black"
                : "text-center text-on-dark"
            }
          >
            {hasReward
              ? `¡Ganaste una ${reward}! Muestra esta tarjeta en caja para canjearla.`
              : `Te faltan ${stampsLeft} ${stampsLeft === 1 ? "sello" : "sellos"} para tu ${reward}.`}
          </p>
        </article>

        <div className="flex flex-col items-center gap-1 rounded-card bg-cream p-5 text-center text-black">
          <span className="text-[13px] font-bold uppercase tracking-[1px] text-muted">Muestra en caja tu número</span>
          <span className="font-heading text-3xl tracking-[2px]">{formatPhone(card.phone)}</span>
        </div>

        <CardHistory movements={movements} />

        <form action={signOutOfCard} className="self-center">
          <button type="submit" className="text-sm font-semibold text-cream-dark/80 underline-offset-4 hover:text-orange hover:underline">
            ¿No eres {firstName(card.name)}? Usar otra tarjeta
          </button>
        </form>
      </Container>
    </main>
  );
}
