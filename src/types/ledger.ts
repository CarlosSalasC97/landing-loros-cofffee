import type { LabeledTotal } from "@/types/accounting";

export type AccountNature = "activo" | "pasivo" | "patrimonio" | "ingreso" | "gasto";

export interface Account {
  code: string;
  label: string;
  nature: AccountNature;
}

export interface BalanceOperation {
  id: number;
  date: string;
  operation: string;
  amount: number;
  debtId: number | null;
  note: string | null;
  isVoided: boolean;
}

export type NewBalanceOperation = Omit<BalanceOperation, "id" | "isVoided">;

export interface Debt {
  id: number;
  date: string;
  category: string;
  supplier: string | null;
  amount: number;
  pending: number;
}

export interface MonthlySupplyCost {
  month: string;
  amount: number;
}

/** Asiento simple: una cuenta al debe y otra al haber por el mismo monto. */
export interface Posting {
  date: string;
  description: string;
  debit: string;
  credit: string;
  amount: number;
}

export interface JournalLine {
  label: string;
  debit: number;
  credit: number;
}

export interface JournalEntry {
  date: string;
  description: string;
  lines: JournalLine[];
}

export interface LedgerLine {
  date: string;
  description: string;
  debit: number;
  credit: number;
}

export interface LedgerAccount {
  account: Account;
  opening: number;
  lines: LedgerLine[];
  debits: number;
  credits: number;
  balance: number;
}

export interface MonthlyReport {
  journal: JournalEntry[];
  ledger: LedgerAccount[];
  trialBalance: JournalLine[];
  income: LabeledTotal[];
  expenses: LabeledTotal[];
  incomeTotal: number;
  expensesTotal: number;
  profit: number;
  closingEntries: JournalEntry[];
  postClosingBalance: JournalLine[];
  balanceSheet: Record<"activo" | "pasivo" | "patrimonio", LabeledTotal[]>;
  monthsWithoutSupplyCost: string[];
}

