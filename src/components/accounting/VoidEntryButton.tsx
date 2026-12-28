"use client";

import { ConfirmSubmitButton } from "@/components/ui/ConfirmSubmitButton";
import { voidAccountingEntry } from "@/controllers/accountingController";

interface VoidEntryButtonProps {
  entryId: number;
  description: string;
  action?: (formData: FormData) => Promise<void>;
}

export function VoidEntryButton({ entryId, description, action = voidAccountingEntry }: VoidEntryButtonProps) {
  return (
    <form action={action}>
      <input type="hidden" name="entryId" value={entryId} />
      <ConfirmSubmitButton
        ariaLabel={`Anular ${description}`}
        title="¿Anular este movimiento?"
        message="Dejará de sumar, pero seguirá visible en la lista."
        confirmLabel="Anular"
        className="min-h-10 cursor-pointer rounded-full px-3 text-sm font-bold text-red transition-colors duration-200 hover:bg-red/10 disabled:pointer-events-none disabled:opacity-60"
      >
        Anular
      </ConfirmSubmitButton>
    </form>
  );
}
