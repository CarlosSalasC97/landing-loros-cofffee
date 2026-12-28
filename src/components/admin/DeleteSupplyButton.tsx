"use client";

import { useActionState } from "react";
import { ConfirmSubmitButton } from "@/components/ui/ConfirmSubmitButton";
import { FormError } from "@/components/ui/FormError";
import { deleteSupplyAction, type DeleteSupplyState } from "@/controllers/supplyController";

const initialState: DeleteSupplyState = {};

export function DeleteSupplyButton({ id, name }: { id: number; name: string }) {
  const [state, formAction] = useActionState(deleteSupplyAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-3 pb-5">
      <input type="hidden" name="supplyId" value={id} />
      <FormError message={state.error} />
      <ConfirmSubmitButton
        pendingLabel="Borrando…"
        ariaLabel={`Borrar insumo ${name}`}
        title={`¿Borrar "${name}"?`}
        message="Esta acción no se puede deshacer."
        confirmLabel="Borrar"
        className="min-h-12 cursor-pointer rounded-full border-2 border-red/30 px-6 text-[15px] font-bold text-red transition-colors duration-200 hover:bg-red/10 disabled:pointer-events-none disabled:opacity-60"
      >
        Borrar insumo
      </ConfirmSubmitButton>
    </form>
  );
}
