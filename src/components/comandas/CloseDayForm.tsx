"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError";
import { FormSuccess } from "@/components/ui/FormSuccess";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { closeDay, type ComandaState } from "@/controllers/comandaController";

const initialState: ComandaState = {};

export function CloseDayForm({ date, isClosed }: { date: string; isClosed: boolean }) {
  const [state, formAction, isPending] = useActionState(closeDay, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="date" value={date} />
      <FormError message={state.error} />
      <FormSuccess message={state.success} />
      {isClosed ? (
        <p className="font-bold text-green">Las ventas de este día ya están en Contabilidad.</p>
      ) : (
        <SubmitButton isPending={isPending} pendingLabel="Enviando…" variant="dark">
          Cerrar el día y enviar a Contabilidad
        </SubmitButton>
      )}
    </form>
  );
}
