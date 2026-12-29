import { formatDate } from "@/lib/dates";
import type { CardMovement } from "@/models/loyaltyCardModel";

const movementLabels: Record<CardMovement["type"], string> = {
  bienvenida: "Sellos de bienvenida",
  compra: "Compra",
  canje: "Premio canjeado",
};

function formatSignedAmount(amount: number): string {
  return amount < 0 ? `−${Math.abs(amount)}` : `+${amount}`;
}

export function CardHistory({ movements }: { movements: CardMovement[] }) {
  return (
    <section aria-labelledby="historial" className="rounded-card bg-cream p-5 text-black">
      <h2 id="historial" className="text-xl">
        Historial
      </h2>
      <ul className="divide-y divide-cream-dark">
        {movements.map(({ id, type, amount, date }) => (
          <li key={id} className="flex items-center justify-between gap-4 py-3">
            <div>
              <p className="font-semibold">{movementLabels[type]}</p>
              <p className="text-sm text-muted">{formatDate(date)}</p>
            </div>
            <span className="font-heading text-xl tabular-nums">{formatSignedAmount(amount)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
