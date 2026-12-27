import Link from "next/link";
import { loyaltyProgram } from "@/data/loyalty";
import { ADMIN_HOME } from "@/data/adminNav";
import { formatPhone } from "@/lib/phone";
import type { LoyaltyCard } from "@/models/loyaltyCardModel";

export function CardStampList({ cards }: { cards: LoyaltyCard[] }) {
  if (cards.length === 0) return <p className="text-muted">Aún no hay tarjetas registradas.</p>;

  const totalStamps = cards.reduce((total, card) => total + card.stamps, 0);

  return (
    <section aria-labelledby="sellos-a-hoy" className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 id="sellos-a-hoy" className="text-[28px]">
          Sellos a hoy
        </h2>
        <p className="text-muted">
          {totalStamps} sellos en {cards.length} tarjetas
        </p>
      </div>
      <ul className="rounded-card border-2 border-cream-dark bg-white px-4">
        {cards.map((card) => (
          <li key={card.id} className="border-b border-cream-dark last:border-b-0">
            <Link
              href={`${ADMIN_HOME}?telefono=${card.phone}`}
              className="flex items-center justify-between gap-4 py-3 no-underline hover:text-orange-dark"
            >
              <span className="flex flex-col">
                <span className="font-semibold">{card.name}</span>
                <span className="text-sm text-muted">{formatPhone(card.phone)}</span>
              </span>
              <span className="font-heading text-2xl">
                {card.stamps}
                <span className="text-sm text-muted">/{loyaltyProgram.stampsForReward}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
