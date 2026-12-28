"use client";

import { ConfirmSubmitButton } from "@/components/ui/ConfirmSubmitButton";
import { undoCardMovement } from "@/controllers/loyaltyController";
import type { LoyaltyCard, UndoableMovement } from "@/models/loyaltyCardModel";

const undoCopy: Record<UndoableMovement["type"], { label: string; title: string; detail: string }> = {
  compra: { label: "Eliminar último sello", title: "¿Eliminar el último sello?", detail: "Se quitará un sello a" },
  canje: { label: "Deshacer último canje", title: "¿Deshacer el último canje?", detail: "Se devolverán los sellos a" },
};

export function UndoStampButton({ card, movement }: { card: LoyaltyCard; movement: UndoableMovement }) {
  const { label, title, detail } = undoCopy[movement.type];

  return (
    <form action={undoCardMovement}>
      <input type="hidden" name="cardId" value={card.id} />
      <input type="hidden" name="phone" value={card.phone} />
      <input type="hidden" name="movementId" value={movement.id} />
      <ConfirmSubmitButton
        pendingLabel="Eliminando…"
        title={title}
        message={`${detail} ${card.name}.`}
        confirmLabel="Eliminar"
        className="min-h-12 w-full cursor-pointer rounded-full border-2 border-cream/30 px-6 text-[15px] font-bold text-cream transition-colors duration-200 hover:bg-cream/10 disabled:pointer-events-none disabled:opacity-60"
      >
        {label}
      </ConfirmSubmitButton>
    </form>
  );
}
