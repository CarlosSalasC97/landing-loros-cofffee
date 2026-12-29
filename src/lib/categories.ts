import type { SelectOption } from "@/components/ui/SelectField";
import { EQUIPMENT_CATEGORY, expenseCategories, SALES_CATEGORY, SUPPLY_COST_LABEL } from "@/data/accounting";
import { EQUIPMENT_DISPOSAL_LABEL } from "@/data/ledger";

function toNameKey(name: string): string {
  return name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const reservedKeys = new Set(
  [
    SALES_CATEGORY,
    EQUIPMENT_CATEGORY,
    SUPPLY_COST_LABEL,
    EQUIPMENT_DISPOSAL_LABEL,
    ...expenseCategories.flatMap(({ value, label }) => [value, label]),
  ].map(toNameKey),
);

export function hasLettersOrDigits(name: string): boolean {
  return toNameKey(name) !== "";
}

export function isCategoryNameTaken(name: string, categories: SelectOption[], ownCode?: string): boolean {
  const key = toNameKey(name);
  return reservedKeys.has(key) || categories.some(({ value, label }) => value !== ownCode && toNameKey(label) === key);
}

// El código no sale del nombre: así renombrar no deja ocupado el nombre anterior.
export function createCategoryCode(): string {
  return `propia_${Date.now().toString(36)}`;
}
