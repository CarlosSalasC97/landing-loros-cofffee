import {
  assetCategories,
  entryTypeLabels,
  expenseCategories,
  getCategoryLabel,
  getMethodLabel,
  paymentMethods,
  SUPPLIES_CATEGORY,
  SUPPLY_COST_LABEL,
} from "@/data/accounting";
import type { AccountingEntry, MonthSummary } from "@/types/accounting";

const CSV_SEPARATOR = ";";
const FORMULA_START = /^[=+\-@\t\r]/;
const ONLY_DIGITS = /^\d+$/;
const CSV_HEADERS = [
  "Fecha",
  "Tipo",
  "Categoría",
  "Método de pago",
  "Monto",
  "Proveedor",
  "Comprobante",
  "Nota",
  "Registrado por",
  "Estado",
  "Insumos",
];

function sumAmounts(entries: AccountingEntry[]): number {
  const cents = entries.reduce((total, entry) => total + Math.round(entry.amount * 100), 0);
  return cents / 100;
}

export function summarizeMonth(entries: AccountingEntry[], supplyCost: number, inventory: number): MonthSummary {
  const activeEntries = entries.filter((entry) => !entry.isVoided);
  const incomes = activeEntries.filter((entry) => entry.type === "ingreso");
  const expenses = activeEntries.filter((entry) => entry.type === "gasto");
  const supplyPurchases = expenses.filter((entry) => entry.category === SUPPLIES_CATEGORY);
  const incomeTotal = sumAmounts(incomes);
  // De los insumos solo se descuenta lo consumido, que llega en supplyCost.
  const operatingExpenses = expenses.filter((entry) => !assetCategories.includes(entry.category));
  const expensesTotal = Math.round((sumAmounts(operatingExpenses) + supplyCost) * 100) / 100;

  return {
    income: incomeTotal,
    expenses: expensesTotal,
    profit: Math.round((incomeTotal - expensesTotal) * 100) / 100,
    incomeByMethod: paymentMethods.map(({ value, label }) => ({
      label,
      amount: sumAmounts(incomes.filter((entry) => entry.paymentMethod === value)),
    })),
    expensesByCategory: expenseCategories
      .map(({ value, label }) => ({
        label,
        amount: sumAmounts(operatingExpenses.filter((entry) => entry.category === value)),
      }))
      .concat({ label: SUPPLY_COST_LABEL, amount: supplyCost })
      .filter(({ amount }) => amount > 0)
      .sort((first, second) => second.amount - first.amount),
    supplyPurchases: sumAmounts(supplyPurchases),
    supplyPurchasesWithoutReceipt: sumAmounts(supplyPurchases.filter((entry) => !entry.receipt)),
    inventory,
  };
}

function toCsvText(value: string): string {
  // Excel ejecuta como fórmula el texto que empieza con estos signos; el apóstrofo lo evita.
  const safeValue = FORMULA_START.test(value) ? `'${value}` : value;
  return `"${safeValue.replaceAll('"', '""')}"`;
}

function toCsvReceipt(receipt: string): string {
  // Excel redondea los números de más de 15 dígitos; la forma ="..." conserva la factura completa.
  return ONLY_DIGITS.test(receipt) ? `"=""${receipt}"""` : toCsvText(receipt);
}

function toCsvAmount(amount: number): string {
  return amount.toFixed(2).replace(".", ",");
}

export function buildEntriesCsv(entries: AccountingEntry[]): string {
  const rows = entries.map((entry) =>
    [
      entry.date,
      entryTypeLabels[entry.type],
      toCsvText(getCategoryLabel(entry.category)),
      toCsvText(getMethodLabel(entry.paymentMethod)),
      toCsvAmount(entry.amount),
      toCsvText(entry.supplier ?? ""),
      toCsvReceipt(entry.receipt ?? ""),
      toCsvText(entry.note ?? ""),
      toCsvText(entry.recordedBy),
      entry.isVoided ? "Anulado" : "Vigente",
      toCsvText(entry.supplies ?? ""),
    ].join(CSV_SEPARATOR),
  );
  return [CSV_HEADERS.join(CSV_SEPARATOR), ...rows].join("\r\n");
}

export interface EntryFilterValues {
  type?: string;
  category?: string;
  paymentMethod?: string;
}

export function filterEntries(entries: AccountingEntry[], filters: EntryFilterValues): AccountingEntry[] {
  return entries.filter(
    (entry) =>
      (!filters.type || entry.type === filters.type) &&
      (!filters.category || entry.category === filters.category) &&
      (!filters.paymentMethod || entry.paymentMethod === filters.paymentMethod),
  );
}
