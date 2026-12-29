export type EntryType = "ingreso" | "gasto";

export type PaymentMethod = "efectivo" | "sinpe" | "tarjeta" | "credito";

export interface AccountingEntry {
  id: number;
  /** Fecha en formato AAAA-MM-DD. */
  date: string;
  type: EntryType;
  category: string;
  categoryLabel: string;
  paymentMethod: PaymentMethod;
  amount: number;
  supplier: string | null;
  receipt: string | null;
  note: string | null;
  recordedBy: string;
  isVoided: boolean;
  /** Insumos que entraron al inventario con esta compra. */
  supplies: string | null;
  /** Un gasto a crédito con abonos no se puede anular hasta anular los abonos. */
  hasPayments: boolean;
}

export interface PurchasedSupply {
  supplyId: number;
  quantity: number;
}

export interface SupplyCost {
  id: number;
  amount: number;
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
  supplies?: PurchasedSupply[];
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
  inventory: number;
}
