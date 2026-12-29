import type { SelectOption } from "@/components/ui/SelectField";
import { ADVERTISING_CATEGORY, EQUIPMENT_CATEGORY } from "@/data/accounting";
import type { PaymentMethod } from "@/types/accounting";
import type { Account } from "@/types/ledger";

export const REPORTS_PATH = "/admin/contabilidad/reportes";
export const OPERATIONS_PATH = "/admin/contabilidad/operaciones";

export const CASH = "efectivo";
export const BANK = "banco";
export const SUPPLY_INVENTORY = "inventario_insumos";
export const PAYABLES = "cuentas_por_pagar";
export const NOTES_PAYABLE = "documentos_por_pagar";
export const TAXES_PAYABLE = "impuestos_por_pagar";
export const RETAINED_EARNINGS = "utilidades_acumuladas";
export const SALES_INCOME = "ingresos_ventas";
export const PROFIT_AND_LOSS_LABEL = "Ganancias y pérdidas";
export const EQUIPMENT_SALE_INCOME = "ingresos_venta_equipo";
export const EQUIPMENT_DISPOSAL = "gasto_baja_equipo";
export const EQUIPMENT_SALE_LABEL = "Venta de equipo";
export const EQUIPMENT_DISPOSAL_LABEL = "Baja de equipo";
export const DISPOSAL_OPERATION = "baja_equipo";

export const FIXED_ASSETS = "activos_fijos";
const CASH_CAPITAL = "capital_monetario";
const IN_KIND_CAPITAL = "capital_especies";

export function getExpenseAccount(category: string): string {
  return `gasto_${category}`;
}

const fixedAccounts: Account[] = [
  { code: CASH, label: "Efectivo", nature: "activo" },
  { code: BANK, label: "Banco", nature: "activo" },
  { code: "cuentas_por_cobrar", label: "Cuentas por cobrar", nature: "activo" },
  { code: SUPPLY_INVENTORY, label: "Inventario de cafetería", nature: "activo" },
  { code: FIXED_ASSETS, label: "Activos fijos", nature: "activo" },
  { code: NOTES_PAYABLE, label: "Documentos por pagar", nature: "pasivo" },
  { code: TAXES_PAYABLE, label: "Impuestos por pagar", nature: "pasivo" },
  { code: PAYABLES, label: "Cuentas por pagar", nature: "pasivo" },
  { code: CASH_CAPITAL, label: "Aporte de capital monetario", nature: "patrimonio" },
  { code: IN_KIND_CAPITAL, label: "Aporte de capital en especies", nature: "patrimonio" },
  { code: RETAINED_EARNINGS, label: "Utilidades acumuladas", nature: "patrimonio" },
  { code: SALES_INCOME, label: "Ingresos por ventas", nature: "ingreso" },
  { code: EQUIPMENT_SALE_INCOME, label: `Ingresos por ${EQUIPMENT_SALE_LABEL.toLowerCase()}`, nature: "ingreso" },
  { code: EQUIPMENT_DISPOSAL, label: `Gastos: ${EQUIPMENT_DISPOSAL_LABEL}`, nature: "gasto" },
];

export function buildAccounts(expenseCategories: SelectOption[]): Account[] {
  const expenseAccounts = expenseCategories.map(
    ({ value, label }): Account => ({ code: getExpenseAccount(value), label: `Gastos: ${label}`, nature: "gasto" }),
  );
  return [...fixedAccounts, ...expenseAccounts];
}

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
  { value: DISPOSAL_OPERATION, label: "Dar de baja equipo", debit: EQUIPMENT_DISPOSAL, credit: FIXED_ASSETS },
  { value: "venta_equipo_efectivo", label: "Venta de equipo usado, en efectivo", debit: CASH, credit: EQUIPMENT_SALE_INCOME },
  { value: "venta_equipo_banco", label: "Venta de equipo usado, al banco", debit: BANK, credit: EQUIPMENT_SALE_INCOME },
];

export interface ExpenseOperation {
  value: string;
  label: string;
  category: string;
  paymentMethod: PaymentMethod;
}

// Se guardan como movimientos, no como operaciones: así cuentan en el mes y, a crédito, admiten abonos.
export const expenseOperations: ExpenseOperation[] = [
  { value: "equipo_credito", label: "Compra de equipo a crédito", category: EQUIPMENT_CATEGORY, paymentMethod: "credito" },
  {
    value: "publicidad_efectivo",
    label: "Compra de servicios publicitarios en efectivo",
    category: ADVERTISING_CATEGORY,
    paymentMethod: "efectivo",
  },
  {
    value: "publicidad_banco",
    label: "Compra de servicios publicitarios desde el banco",
    category: ADVERTISING_CATEGORY,
    paymentMethod: "sinpe",
  },
  {
    value: "publicidad_credito",
    label: "Compra de servicios publicitarios a crédito",
    category: ADVERTISING_CATEGORY,
    paymentMethod: "credito",
  },
];

export const operationOptions = [...operationTypes, ...expenseOperations];

export function findExpenseOperation(value: string): ExpenseOperation | undefined {
  return expenseOperations.find((operation) => operation.value === value);
}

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
