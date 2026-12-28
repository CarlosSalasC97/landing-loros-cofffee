"use client";

import type { FormEvent } from "react";
import { useFormStatus } from "react-dom";
import { undoCardMovement } from "@/controllers/loyaltyController";
import type { LoyaltyCard, UndoableMovement } from "@/models/loyaltyCardModel";

const undoCopy: Record<UndoableMovement["type"], { label: string; question: string }> = {
  compra: { label: "Eliminar último sello", question: "¿Eliminar el último sello de" },
  canje: { label: "Deshacer último canje", question: "¿Devolver los sellos del último canje de" },
};

function UndoSubmit({ label }: { label: string }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="min-h-12 w-full cursor-pointer rounded-full border-2 border-cream/30 px-6 text-[15px] font-bold text-cream transition-colors duration-200 hover:bg-cream/10 disabled:pointer-events-none disabled:opacity-60"
    >
      {pending ? "Eliminando…" : label}
    </button>
  );
}

export function UndoStampButton({ card, movement }: { card: LoyaltyCard; movement: UndoableMovement }) {
  const { label, question } = undoCopy[movement.type];

  const confirmUndo = (event: FormEvent<HTMLFormElement>) => {
    if (!window.confirm(`${question} ${card.name}?`)) event.preventDefault();
  };

  return (
    <form action={undoCardMovement} onSubmit={confirmUndo}>
      <input type="hidden" name="cardId" value={card.id} />
      <input type="hidden" name="phone" value={card.phone} />
      <input type="hidden" name="movementId" value={movement.id} />
      <UndoSubmit label={label} />
    </form>
  );
}
