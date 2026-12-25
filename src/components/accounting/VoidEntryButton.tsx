"use client";

import type { FormEvent } from "react";
import { voidAccountingEntry } from "@/controllers/accountingController";

const CONFIRMATION_MESSAGE = "¿Anular este movimiento? Dejará de sumar, pero seguirá visible en la lista.";

function confirmBeforeSubmit(event: FormEvent<HTMLFormElement>) {
  if (!window.confirm(CONFIRMATION_MESSAGE)) event.preventDefault();
}

export function VoidEntryButton({ entryId, description }: { entryId: number; description: string }) {
  return (
    <form action={voidAccountingEntry} onSubmit={confirmBeforeSubmit}>
      <input type="hidden" name="entryId" value={entryId} />
      <button
        type="submit"
        aria-label={`Anular ${description}`}
        className="min-h-10 cursor-pointer rounded-full px-3 text-sm font-bold text-red transition-colors duration-200 hover:bg-red/10"
      >
        Anular
      </button>
    </form>
  );
}
