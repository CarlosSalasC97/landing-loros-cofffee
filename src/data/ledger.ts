import { expenseCategories } from "@/data/accounting";
import type { Account } from "@/types/ledger";

export const REPORTS_PATH = "/admin/contabilidad/reportes";
export const OPERATIONS_PATH = "/admin/contabilidad/operaciones";

export const CASH = "efectivo";
export const BANK = "banco";
export const SUPPLY_INVENTORY = "inventario_insumos";
export const PAYABLES = "cuentas_por_pagar";
export const RETAINED_EARNINGS = "utilidades_acumuladas";
export const SALES_INCOME = "ingresos_ventas";
export const PROFIT_AND_LOSS_LABEL = "Ganancias y pérdidas";

const FIXED_ASSETS = "activos_fijos";
const CASH_CAPITAL = "capital_monetario";
const IN_KIND_CAPITAL = "capital_especies";

export function getExpenseAccount(category: string): string {
  return `gasto_${category}`;
}

export const accounts: Account[] = [
  { code: CASH, label: "Efectivo", nature: "activo" },
  { code: BANK, label: "Banco", nature: "activo" },
  { code: "cuentas_por_cobrar", label: "Cuentas por cobrar", nature: "activo" },
  { code: SUPPLY_INVENTORY, label: "Inventario de cafetería", nature: "activo" },
  { code: FIXED_ASSETS, label: "Activos fijos", nature: "activo" },
  { code: "documentos_por_pagar", label: "Documentos por pagar", nature: "pasivo" },
  { code: "impuestos_por_pagar", label: "Impuestos por pagar", nature: "pasivo" },
  { code: PAYABLES, label: "Cuentas por pagar", nature: "pasivo" },
  { code: CASH_CAPITAL, label: "Aporte de capital monetario", nature: "patrimonio" },
  { code: IN_KIND_CAPITAL, label: "Aporte de capital en especies", nature: "patrimonio" },
  { code: RETAINED_EARNINGS, label: "Utilidades acumuladas", nature: "patrimonio" },
  { code: SALES_INCOME, label: "Ingresos por ventas", nature: "ingreso" },
  ...expenseCategories.map(
    ({ value, label }): Account => ({ code: getExpenseAccount(value), label: `Gastos: ${label}`, nature: "gasto" }),
  ),
];

export interface OperationType {
  value: string;
  label: string;
  debit: string;
  credit: string;
}

export const operationTypes: OperationType[] = [
  { value: "deposito", label: "Depósito de efectivo al banco", debit: BANK, credit: CASH },
  { value: "retiro", label: "Retiro del banco a efectivo", debit: CASH, credit: BANK },
  { value: "abono_efectivo", label: "Abono a cuenta por pagar, en efectivo", debit: PAYABLES, credit: CASH },
  { value: "abono_banco", label: "Abono a cuenta por pagar, desde el banco", debit: PAYABLES, credit: BANK },
  { value: "aporte_efectivo", label: "Aporte de capital en efectivo", debit: CASH, credit: CASH_CAPITAL },
  { value: "aporte_banco", label: "Aporte de capital al banco", debit: BANK, credit: CASH_CAPITAL },
  { value: "aporte_equipo", label: "Aporte de equipo (en especie)", debit: FIXED_ASSETS, credit: IN_KIND_CAPITAL },
  { value: "equipo_efectivo", label: "Compra de equipo en efectivo", debit: FIXED_ASSETS, credit: CASH },
  { value: "equipo_banco", label: "Compra de equipo desde el banco", debit: FIXED_ASSETS, credit: BANK },
];

export function findOperationType(value: string): OperationType | undefined {
  return operationTypes.find((operation) => operation.value === value);
}

export function isDebtPayment(value: string): boolean {
  return findOperationType(value)?.debit === PAYABLES;
}

export const reportViews = [
  { value: "resultados", label: "Estado de resultados" },
  { value: "mayor", label: "Mayor" },
  { value: "comprobacion", label: "Balance de comprobación" },
  { value: "cierre", label: "Cierre" },
  { value: "balance", label: "Balance general" },
  { value: "diario", label: "Diario" },
] as const;

export type ReportView = (typeof reportViews)[number]["value"];
