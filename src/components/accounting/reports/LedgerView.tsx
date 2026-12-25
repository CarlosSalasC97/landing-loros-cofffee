import { DebitCreditTable } from "@/components/accounting/reports/DebitCreditTable";
import { formatDay } from "@/lib/dates";
import { formatAmount } from "@/lib/format";
import type { LedgerAccount } from "@/types/ledger";

function LedgerItem({ account, opening, lines, debits, credits, balance }: LedgerAccount) {
  return (
    <details className="border-b border-cream-dark last:border-b-0">
      <summary className="flex min-h-12 cursor-pointer items-center gap-3 py-2">
        <span className="min-w-0 flex-1 font-semibold">{account.label}</span>
        <span className="shrink-0 font-bold tabular-nums">{formatAmount(balance)}</span>
      </summary>
      <div className="flex flex-col gap-2 pb-4">
        <p className="text-sm text-muted">Saldo anterior: {formatAmount(opening)}</p>
        <DebitCreditTable
          caption={`Movimientos de ${account.label}`}
          firstColumn="Movimiento"
          lines={lines.map(({ date, description, debit, credit }) => ({
            label: `${formatDay(date)} · ${description}`,
            debit,
            credit,
          }))}
        />
        <p className="text-sm text-muted">
          Debe {formatAmount(debits)} · Haber {formatAmount(credits)} · Saldo {formatAmount(balance)}
        </p>
      </div>
    </details>
  );
}

export function LedgerView({ ledger }: { ledger: LedgerAccount[] }) {
  const usedAccounts = ledger.filter(({ opening, lines }) => opening !== 0 || lines.length > 0);
  if (usedAccounts.length === 0) return <p className="text-muted">No hay cuentas con movimientos.</p>;
  return (
    <div className="flex flex-col gap-3">
      <p className="text-muted">Toca una cuenta para ver sus movimientos. Las que están en cero no aparecen aquí.</p>
      <div className="rounded-card border-2 border-cream-dark bg-white px-5">
        {usedAccounts.map((ledgerAccount) => (
          <LedgerItem key={ledgerAccount.account.code} {...ledgerAccount} />
        ))}
      </div>
    </div>
  );
}
