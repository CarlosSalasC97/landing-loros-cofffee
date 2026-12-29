import type { SelectOption } from "@/components/ui/SelectField";
import type { EntryType, PaymentMethod } from "@/types/accounting";

export const ACCOUNTING_PATH = "/admin/contabilidad";

export const SALES_CATEGORY = "ventas";
export const SUPPLIES_CATEGORY = "insumos";
export const SUPPLY_COST_LABEL = "Costo de insumos";
export const ADVERTISING_CATEGORY = "publicidad";
export const EQUIPMENT_CATEGORY = "equipo";
// Comprar insumos o equipo no resta ganancia: se convierte en un activo del negocio.
export const assetCategories = [SUPPLIES_CATEGORY, EQUIPMENT_CATEGORY];

export const paymentMethods: Array<{ value: PaymentMethod; label: string }> = [
  { value: "efectivo", label: "Efectivo" },
  { value: "sinpe", label: "SINPE Móvil" },
  { value: "tarjeta", label: "Tarjeta" },
];

export const expensePaymentMethods: typeof paymentMethods = [
  ...paymentMethods,
  { value: "credito", label: "A crédito (queda por pagar)" },
];

export const expenseCategories: SelectOption[] = [
  { value: SUPPLIES_CATEGORY, label: "Insumos" },
  { value: "reparacion", label: "Reparación" },
  { value: ADVERTISING_CATEGORY, label: "Publicidad" },
  { value: "luz", label: "Servicio de luz" },
  { value: "agua", label: "Servicio de agua" },
  { value: "salarios", label: "Salarios" },
  { value: "gasolina", label: "Gasolina" },
  { value: "papeleria", label: "Papelería" },
  { value: "alquiler", label: "Alquiler" },
  { value: "fletes", label: "Fletes" },
  { value: "impuestos", label: "Impuestos" },
];

export const entryTypeLabels: Record<EntryType, string> = {
  ingreso: "Ingreso",
  gasto: "Gasto",
};

export const accountingLimits = {
  amountMax: 99_999_999,
  amountStep: 0.01,
  supplierMaxLength: 100,
  receiptMaxLength: 50,
  noteMaxLength: 255,
  categoryNameMaxLength: 30,
  purchaseLinesMax: 15,
};

const categoryLabels = new Map(
  [
    { value: SALES_CATEGORY, label: "Ventas" },
    { value: EQUIPMENT_CATEGORY, label: "Equipo" },
    ...expenseCategories,
  ].map(({ value, label }) => [value, label]),
);
const methodLabels = new Map<string, string>(expensePaymentMethods.map(({ value, label }) => [value, label]));

export function getCategoryLabel(category: string): string {
  return categoryLabels.get(category) ?? category;
}

export function getMethodLabel(method: string): string {
  return methodLabels.get(method) ?? method;
}
