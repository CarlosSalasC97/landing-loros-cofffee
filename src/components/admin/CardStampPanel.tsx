import { UndoStampButton } from "@/components/admin/UndoStampButton";
import { StampGrid } from "@/components/loyalty/StampGrid";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { redeemCardReward, stampCard } from "@/controllers/loyaltyController";
import { loyaltyProgram } from "@/data/loyalty";
import { formatPhone } from "@/lib/phone";
import type { LoyaltyCard, UndoableMovement } from "@/models/loyaltyCardModel";

interface CardStampPanelProps {
  card: LoyaltyCard;
  undoableMovement: UndoableMovement | null;
}

export function CardStampPanel({ card, undoableMovement }: CardStampPanelProps) {
  const hasReward = card.stamps >= loyaltyProgram.stampsForReward;

  return (
    <article className="flex flex-col gap-6 rounded-card border-[3px] border-orange bg-gradient-to-b from-black to-brown p-7 text-cream">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[30px]">{card.name}</h2>
          <p className="text-on-dark">
            {formatPhone(card.phone)} · {card.rewardsRedeemed} premios canjeados
          </p>
        </div>
        <p className="font-heading text-[34px] leading-none">
          {card.stamps}
          <span className="text-lg text-cream-dark/70">/{loyaltyProgram.stampsForReward}</span>
        </p>
      </header>

      <StampGrid stamps={card.stamps} />

      <form action={hasReward ? redeemCardReward : stampCard}>
        <input type="hidden" name="cardId" value={card.id} />
        <input type="hidden" name="phone" value={card.phone} />
        <SubmitButton>{hasReward ? `Canjear ${loyaltyProgram.reward}` : "Agregar sello manual"}</SubmitButton>
      </form>

      {undoableMovement && <UndoStampButton card={card} movement={undoableMovement} />}
    </article>
  );
}
