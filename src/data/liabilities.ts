import type { SelectOption } from "@/components/ui/SelectField";
import { ACCOUNTING_PATH, SUPPLIES_CATEGORY } from "@/data/accounting";
import { BANK, CASH, NOTES_PAYABLE, PAYABLES, TAXES_PAYABLE } from "@/data/ledger";
import type { LiabilityOrigin, LiabilityType, MoneyAccount } from "@/types/ledger";

export const LIABILITIES_PATH = `${ACCOUNTING_PATH}/pasivos`;

export const liabilityTypes: Array<{ value: LiabilityType; label: string; account: string }> = [
  { value: "prestamo", label: "Préstamo o pagaré", account: NOTES_PAYABLE },
  { value: "impuesto", label: "Impuesto por pagar", account: TAXES_PAYABLE },
  { value: "cuenta", label: "Otra cuenta por pagar", account: PAYABLES },
];

export const liabilityOrigins: Array<{ value: LiabilityOrigin; label: string }> = [
  { value: "dinero", label: "Entró dinero" },
  { value: "gasto", label: "Es un gasto sin pagar" },
  { value: "anterior", label: "Deuda que ya existía antes de la app" },
];

export const moneyAccounts: Array<{ value: MoneyAccount; label: string }> = [
  { value: CASH, label: "Efectivo" },
  { value: BANK, label: "Banco" },
];

// Los insumos son un activo que entra por inventario, no un gasto que se pueda deber aquí.
export function withoutSupplies(categories: SelectOption[]): SelectOption[] {
  return categories.filter(({ value }) => value !== SUPPLIES_CATEGORY);
}
