"use client";

import { useActionState, type FormEvent } from "react";
import { FormError } from "@/components/ui/FormError";
import { deleteSupplyAction, type DeleteSupplyState } from "@/controllers/supplyController";

const initialState: DeleteSupplyState = {};

export function DeleteSupplyButton({ id, name }: { id: number; name: string }) {
  const [state, formAction, isPending] = useActionState(deleteSupplyAction, initialState);

  const confirmDelete = (event: FormEvent<HTMLFormElement>) => {
    if (!window.confirm(`¿Borrar "${name}"? Esta acción no se puede deshacer.`)) event.preventDefault();
  };

  return (
    <form action={formAction} onSubmit={confirmDelete} className="flex flex-col gap-3 pb-5">
      <input type="hidden" name="supplyId" value={id} />
      <FormError message={state.error} />
      <button
        type="submit"
        disabled={isPending}
        aria-label={`Borrar insumo ${name}`}
        className="min-h-12 cursor-pointer rounded-full border-2 border-red/30 px-6 text-[15px] font-bold text-red transition-colors duration-200 hover:bg-red/10 disabled:pointer-events-none disabled:opacity-60"
      >
        {isPending ? "Borrando…" : "Borrar insumo"}
      </button>
    </form>
  );
}
