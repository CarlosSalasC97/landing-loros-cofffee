"use client";

import { useActionState } from "react";
import { ConfirmSubmitButton } from "@/components/ui/ConfirmSubmitButton";
import { FormError } from "@/components/ui/FormError";
import { collectCredit, voidComandaAction, type ComandaState } from "@/controllers/comandaController";
import { collectedMethods, getPaymentLabel } from "@/data/comandas";
import { cn } from "@/lib/cn";
import { formatDay } from "@/lib/dates";
import { formatAmount } from "@/lib/format";
import type { Comanda } from "@/types/comanda";

const initialState: ComandaState = {};
const actionClasses = "min-h-10 cursor-pointer rounded-full px-3 text-sm font-bold transition-colors duration-200";

function describePayment({ paymentMethod, paidOn, paidWith }: Comanda): string {
  const label = getPaymentLabel(paymentMethod);
  if (paymentMethod !== "credito") return label;
  return paidOn && paidWith ? `${label}, pagado el ${formatDay(paidOn)} por ${getPaymentLabel(paidWith)}` : `${label} pendiente`;
}

function ComandaItem({ comanda }: { comanda: Comanda }) {
  const [voidState, voidAction] = useActionState(voidComandaAction, initialState);
  const [payState, payAction, isPaying] = useActionState(collectCredit, initialState);
  const { id, number, date, customer, total, lines, isVoided, paymentMethod, paidOn } = comanda;
  const isPendingCredit = !isVoided && paymentMethod === "credito" && !paidOn;

  return (
    <li className="flex flex-col gap-2 border-b border-cream-dark py-3 last:border-b-0">
      <div className={cn("flex justify-between gap-4", isVoided && "opacity-60")}>
        <div className="min-w-0">
          <p className="font-semibold">
            #{number} · {customer}
          </p>
          <p className="text-sm text-muted">{[formatDay(date), describePayment(comanda)].join(" · ")}</p>
          <ul className="text-sm text-muted">
            {lines.map((line, index) => (
              <li key={index} className="break-words">
                {[`${line.quantity} × ${line.product}`, line.detail].filter(Boolean).join(" · ")}
              </li>
            ))}
          </ul>
        </div>
        <p className={cn("font-bold tabular-nums", isVoided && "text-muted line-through")}>{formatAmount(total)}</p>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2">
        {isVoided && <span className="text-sm font-bold text-muted">Anulada</span>}
        {isPendingCredit && (
          <form action={payAction} className="flex gap-2">
            <input type="hidden" name="comandaId" value={id} />
            {collectedMethods.map(({ value, label }) => (
              <button
                key={value}
                type="submit"
                name="method"
                value={value}
                disabled={isPaying}
                className={cn(actionClasses, "border-2 border-brown text-brown hover:bg-cream-dark")}
              >
                Pagó en {label}
              </button>
            ))}
          </form>
        )}
        {!isVoided && (
          <form action={voidAction}>
            <input type="hidden" name="comandaId" value={id} />
            <ConfirmSubmitButton
              ariaLabel={`Anular comanda ${number}`}
              title={`¿Anular la comanda #${number}?`}
              message="Dejará de sumar, pero seguirá visible. Si dio un sello, también se quita."
              confirmLabel="Anular"
              className={cn(actionClasses, "text-red hover:bg-red/10 disabled:pointer-events-none disabled:opacity-60")}
            >
              Anular
            </ConfirmSubmitButton>
          </form>
        )}
      </div>
      <FormError message={voidState.error ?? payState.error} />
    </li>
  );
}

export function ComandaList({ title, comandas, emptyMessage }: { title: string; comandas: Comanda[]; emptyMessage: string }) {
  return (
    <section className="rounded-card border-2 border-cream-dark bg-white p-5">
      <h2 className="text-xl">
        {title} ({comandas.length})
      </h2>
      {comandas.length === 0 && <p className="mt-2 text-muted">{emptyMessage}</p>}
      <ul>
        {comandas.map((comanda) => (
          <ComandaItem key={comanda.id} comanda={comanda} />
        ))}
      </ul>
    </section>
  );
}
