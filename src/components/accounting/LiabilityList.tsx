import { VoidEntryButton } from "@/components/accounting/VoidEntryButton";
import { voidLiabilityPaymentRecord, voidLiabilityRecord } from "@/controllers/liabilityController";
import { liabilityOrigins, liabilityTypes, moneyAccounts } from "@/data/liabilities";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/dates";
import { formatAmount } from "@/lib/format";
import { getPendingAmount } from "@/lib/liabilities";
import type { Liability, LiabilityPayment } from "@/types/ledger";

function findLabel(options: Array<{ value: string; label: string }>, value: string): string {
  return options.find((option) => option.value === value)?.label ?? value;
}

function PaymentItem({ id, date, method, amount, isVoided, closedMonths }: LiabilityPayment & { closedMonths: string[] }) {
  const formattedAmount = formatAmount(amount);

  return (
    <li className="flex flex-wrap items-center gap-x-4 text-sm">
      <p className={cn("flex-1 text-muted", isVoided && "line-through")}>
        Abono del {formatDate(date)} desde {findLabel(moneyAccounts, method).toLowerCase()}: {formattedAmount}
      </p>
      {isVoided ? (
        <span className="font-bold text-muted">Anulado</span>
      ) : (
        !closedMonths.includes(date.slice(0, 7)) && <VoidEntryButton entryId={id} action={voidLiabilityPaymentRecord} description={`abono de ${formattedAmount}`} />
      )}
    </li>
  );
}

function LiabilityItem({ liability, closedMonths }: { liability: Liability; closedMonths: string[] }) {
  const { id, date, type, origin, creditor, amount, categoryLabel, note, isVoided, payments } = liability;
  const pending = getPendingAmount(liability);
  const formattedAmount = formatAmount(amount);
  const details = [
    findLabel(liabilityTypes, type),
    findLabel(liabilityOrigins, origin),
    categoryLabel,
    formatDate(date),
    note,
  ];
  const hasActivePayments = payments.some((payment) => !payment.isVoided);
  const canVoid = !isVoided && !hasActivePayments && !closedMonths.includes(date.slice(0, 7));

  return (
    <li className="border-b border-cream-dark py-3 last:border-b-0">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <div className={cn("min-w-0 flex-1 basis-52", isVoided && "opacity-60")}>
          <p className="font-semibold">{creditor}</p>
          <p className="break-words text-sm text-muted">{details.filter(Boolean).join(" · ")}</p>
        </div>
        <div className="text-right">
          <p className={cn("font-bold tabular-nums", isVoided && "text-muted line-through")}>{formattedAmount}</p>
          {!isVoided && <p className="text-sm text-muted">{pending > 0 ? `Debes ${formatAmount(pending)}` : "Pagado"}</p>}
        </div>
        {isVoided && <span className="text-sm font-bold text-muted">Anulado</span>}
        {canVoid && (
          <VoidEntryButton entryId={id} action={voidLiabilityRecord} description={`pasivo de ${formattedAmount}`} />
        )}
      </div>
      {payments.length > 0 && (
        <ul className="mt-1 pl-4">
          {payments.map((payment) => (
            <PaymentItem key={payment.id} {...payment} closedMonths={closedMonths} />
          ))}
        </ul>
      )}
    </li>
  );
}

interface LiabilityListProps {
  liabilities: Liability[];
  closedMonths: string[];
}

export function LiabilityList({ liabilities, closedMonths }: LiabilityListProps) {
  if (liabilities.length === 0) return <p className="text-muted">Aún no hay pasivos registrados.</p>;

  return (
    <ul className="rounded-card border-2 border-cream-dark bg-white px-5">
      {liabilities.map((liability) => (
        <LiabilityItem key={liability.id} liability={liability} closedMonths={closedMonths} />
      ))}
    </ul>
  );
}
