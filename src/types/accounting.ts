export type EntryType = "ingreso" | "gasto";

export type PaymentMethod = "efectivo" | "sinpe" | "tarjeta";

export interface AccountingEntry {
  id: number;
  /** Fecha en formato AAAA-MM-DD. */
  date: string;
  type: EntryType;
  category: string;
  paymentMethod: PaymentMethod;
  amount: number;
  supplier: string | null;
  receipt: string | null;
  note: string | null;
  recordedBy: string;
  isVoided: boolean;
}

export interface NewAccountingEntry {
  date: string;
  type: EntryType;
  category: string;
  paymentMethod: PaymentMethod;
  amount: number;
  supplier: string | null;
  receipt: string | null;
  note: string | null;
}

export interface LabeledTotal {
  label: string;
  amount: number;
}

export interface MonthSummary {
  income: number;
  expenses: number;
  profit: number;
  incomeByMethod: LabeledTotal[];
  expensesByCategory: LabeledTotal[];
  supplyPurchases: number;
  supplyPurchasesWithoutReceipt: number;
}
