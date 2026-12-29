import { EQUIPMENT_CATEGORY, expenseCategories, SALES_CATEGORY, SUPPLY_COST_LABEL } from "@/data/accounting";
import { EQUIPMENT_DISPOSAL_LABEL } from "@/data/ledger";

const CODE_MAX_LENGTH = 30;

export function toCategoryCode(name: string): string {
  return name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .slice(0, CODE_MAX_LENGTH)
    .replace(/^_+|_+$/g, "");
}

// baja_equipo ocupa la cuenta contable gasto_baja_equipo.
const reservedCodes = new Set([
  SALES_CATEGORY,
  EQUIPMENT_CATEGORY,
  "baja_equipo",
  ...[SUPPLY_COST_LABEL, EQUIPMENT_DISPOSAL_LABEL].map(toCategoryCode),
  ...expenseCategories.flatMap(({ value, label }) => [value, toCategoryCode(label)]),
]);

export function isReservedCategoryCode(code: string): boolean {
  return reservedCodes.has(code);
}
