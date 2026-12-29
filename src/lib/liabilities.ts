import type { Liability } from "@/types/ledger";

export function getPendingAmount({ amount, payments }: Liability): number {
  const paid = payments.filter(({ isVoided }) => !isVoided).reduce((total, payment) => total + Math.round(payment.amount * 100), 0);
  return (Math.round(amount * 100) - paid) / 100;
}

export function listOpenLiabilities(liabilities: Liability[]): Liability[] {
  return liabilities.filter((liability) => !liability.isVoided && getPendingAmount(liability) > 0);
}

export function getLiabilityExpenses(liabilities: Liability[], month: string): Array<{ category: string; amount: number }> {
  return liabilities.flatMap(({ date, category, amount, isVoided }) =>
    category && !isVoided && date.startsWith(month) ? [{ category, amount }] : [],
  );
}
