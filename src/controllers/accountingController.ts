"use server";

import { revalidatePath } from "next/cache";
import {
  ACCOUNTING_PATH,
  accountingLimits,
  expensePaymentMethods,
  paymentMethods,
  SALES_CATEGORY,
  SUPPLIES_CATEGORY,
} from "@/data/accounting";
import { CLOSED_MONTH_MESSAGE, findDateError } from "@/lib/accountingDates";
import {
  INVALID_POSITIVE_AMOUNT_MESSAGE,
  parseAmount,
  readRecordId,
} from "@/lib/accountingFields";
import { requireAdmin } from "@/lib/adminAccess";
import { getToday, isValidMonth } from "@/lib/dates";
import { formatAmount } from "@/lib/format";
import { readValues } from "@/lib/formData";
import { parseSupplyLines, supplyLineFields } from "@/lib/supplyLines";
import {
  DISPOSAL_OPERATION,
  findExpenseOperation,
  findOperationType,
  isDebtPayment,
  type ExpenseOperation,
} from "@/data/ledger";
import { getFixedAssetsValue } from "@/lib/ledger";
import { createEntries, hasActiveSales, listEntriesUntilMonth, voidEntry } from "@/models/accountingModel";
import { createOperation, listOperations, voidOperation } from "@/models/balanceModel";
import { listExpenseCategories } from "@/models/categoryModel";
import { createSupplyCost, hasActiveSupplyCost, voidSupplyCost } from "@/models/inventoryModel";
import { isMonthClosed } from "@/models/monthClosureModel";
import type { NewAccountingEntry } from "@/types/accounting";

export interface AccountingFormState {
  error?: string;
  success?: string;
  values?: Record<string, string>;
}

const INVALID_AMOUNT_MESSAGE = "Escribe montos válidos, sin negativos y con máximo dos decimales.";

function revalidateAccounting(): void {
  revalidatePath(ACCOUNTING_PATH, "layout");
}

async function saveEntries(
  entries: NewAccountingEntry[],
  userId: number,
  successMessage: string,
  values: Record<string, string>,
): Promise<AccountingFormState> {
  try {
    await createEntries(entries, userId);
  } catch (error) {
    console.error("Error al guardar el movimiento contable:", error);
    return { error: "No pudimos guardar el registro. Intenta de nuevo.", values };
  }
  revalidateAccounting();
  return { success: successMessage, values: { date: values.date } };
}

export async function registerDailySales(
  _previousState: AccountingFormState,
  formData: FormData,
): Promise<AccountingFormState> {
  const { userId } = await requireAdmin();
  const values = readValues(formData, ["date", "note", ...paymentMethods.map(({ value }) => value)]);

  const dateError = await findDateError(values.date);
  if (dateError) return { error: dateError, values };
  if (values.note.length > accountingLimits.noteMaxLength) return { error: "La nota es demasiado larga.", values };

  const amounts = paymentMethods.map(({ value }) => ({ method: value, amount: parseAmount(values[value] || "0") }));
  const entries: NewAccountingEntry[] = [];
  for (const { method, amount } of amounts) {
    if (amount === null) return { error: INVALID_AMOUNT_MESSAGE, values };
    if (amount === 0) continue;
    entries.push({
      date: values.date,
      type: "ingreso",
      category: SALES_CATEGORY,
      paymentMethod: method,
      amount,
      supplier: null,
      receipt: null,
      note: values.note || null,
    });
  }
  if (entries.length === 0) return { error: "Escribe al menos un monto de venta.", values };

  try {
    if (await hasActiveSales(values.date)) {
      return { error: "Ese día ya tiene ventas registradas. Anúlalas primero si necesitas corregirlas.", values };
    }
  } catch (error) {
    console.error("Error al consultar las ventas del día:", error);
    return { error: "No pudimos consultar las ventas del día. Intenta de nuevo.", values };
  }

  const total = entries.reduce((sum, entry) => sum + entry.amount, 0);
  return saveEntries(entries, userId, `Ventas registradas por ${formatAmount(total)}.`, values);
}

export async function registerExpense(
  _previousState: AccountingFormState,
  formData: FormData,
): Promise<AccountingFormState> {
  const { userId } = await requireAdmin();
  const values = readValues(formData, [
    "date", "category", "paymentMethod", "amount", "supplier", "receipt", "note", ...supplyLineFields(accountingLimits.purchaseLinesMax),
  ]);
  const amount = parseAmount(values.amount);
  const category = (await listExpenseCategories()).find(({ value }) => value === values.category);
  const method = expensePaymentMethods.find(({ value }) => value === values.paymentMethod);

  const dateError = await findDateError(values.date);
  if (dateError) return { error: dateError, values };
  if (!category) return { error: "Elige una categoría.", values };
  if (!amount) return { error: INVALID_POSITIVE_AMOUNT_MESSAGE, values };
  if (!method) return { error: "Elige un método de pago.", values };
  if (
    values.supplier.length > accountingLimits.supplierMaxLength ||
    values.receipt.length > accountingLimits.receiptMaxLength ||
    values.note.length > accountingLimits.noteMaxLength
  ) {
    return { error: "Acorta el proveedor, el comprobante o la nota.", values };
  }

  const supplies = category.value === SUPPLIES_CATEGORY ? parseSupplyLines(values, accountingLimits.purchaseLinesMax) : [];
  if (!supplies) return { error: "Cada insumo necesita su cantidad, mayor que cero.", values };

  const entry: NewAccountingEntry = {
    supplies,
    date: values.date,
    type: "gasto",
    category: category.value,
    paymentMethod: method.value,
    amount,
    supplier: values.supplier || null,
    receipt: values.receipt || null,
    note: values.note || null,
  };
  return saveEntries([entry], userId, `Gasto de ${category.label} registrado por ${formatAmount(amount)}.`, values);
}

export async function voidAccountingEntry(formData: FormData): Promise<void> {
  const { userId } = await requireAdmin();
  const entryId = readRecordId(formData);
  if (!entryId) return;
  await voidEntry(entryId, userId);
  revalidateAccounting();
}

export async function registerSupplyCost(
  _previousState: AccountingFormState,
  formData: FormData,
): Promise<AccountingFormState> {
  const { userId } = await requireAdmin();
  const values = readValues(formData, ["month", "amount"]);
  const amount = parseAmount(values.amount);

  if (!isValidMonth(values.month) || values.month > getToday().slice(0, 7)) {
    return { error: "Elige un mes que no sea futuro.", values };
  }
  if (!amount) return { error: INVALID_POSITIVE_AMOUNT_MESSAGE, values };

  try {
    if (await isMonthClosed(values.month)) return { error: CLOSED_MONTH_MESSAGE, values };
    if (await hasActiveSupplyCost(values.month)) {
      return { error: "Ese mes ya tiene un costo registrado. Anúlalo primero si necesitas corregirlo.", values };
    }
    await createSupplyCost(values.month, amount, userId);
  } catch (error) {
    console.error("Error al guardar el costo de insumos:", error);
    return { error: "No pudimos guardar el costo. Intenta de nuevo.", values };
  }
  revalidateAccounting();
  return { success: `Costo de insumos registrado por ${formatAmount(amount)}.` };
}

export async function voidMonthlySupplyCost(formData: FormData): Promise<void> {
  const { userId } = await requireAdmin();
  const costId = readRecordId(formData);
  if (!costId) return;
  await voidSupplyCost(costId, userId);
  revalidateAccounting();
}

async function registerPurchase(
  { label, category, paymentMethod }: ExpenseOperation,
  userId: number,
  values: Record<string, string>,
): Promise<AccountingFormState> {
  const amount = parseAmount(values.amount);

  const dateError = await findDateError(values.date);
  if (dateError) return { error: dateError, values };
  if (!amount) return { error: INVALID_POSITIVE_AMOUNT_MESSAGE, values };
  if (values.supplier.length > accountingLimits.supplierMaxLength || values.note.length > accountingLimits.noteMaxLength) {
    return { error: "Acorta el proveedor o la nota.", values };
  }

  const entry: NewAccountingEntry = {
    date: values.date,
    type: "gasto",
    category,
    paymentMethod,
    amount,
    supplier: values.supplier || null,
    receipt: null,
    note: values.note || null,
  };
  const successMessage = `${label}: ${formatAmount(amount)}. Quedó en los movimientos de Contabilidad.`;
  return saveEntries([entry], userId, successMessage, values);
}

async function findFixedAssetsValue(date: string): Promise<number> {
  const [entries, operations] = await Promise.all([listEntriesUntilMonth(getToday().slice(0, 7)), listOperations()]);
  return getFixedAssetsValue({ entries, operations, supplyCosts: [] }, date);
}

export async function registerOperation(
  _previousState: AccountingFormState,
  formData: FormData,
): Promise<AccountingFormState> {
  const { userId } = await requireAdmin();
  const values = readValues(formData, ["operation", "debt", "date", "amount", "supplier", "note"]);
  const purchase = findExpenseOperation(values.operation);
  if (purchase) return registerPurchase(purchase, userId, values);

  const type = findOperationType(values.operation);
  const amount = parseAmount(values.amount);

  if (!type) return { error: "Elige una operación.", values };
  const debtId = isDebtPayment(type.value) ? Number(values.debt) : null;
  if (debtId !== null && (!Number.isSafeInteger(debtId) || debtId <= 0)) {
    return { error: "Elige la cuenta que vas a abonar.", values };
  }
  const dateError = await findDateError(values.date);
  if (dateError) return { error: dateError, values };
  if (!amount) return { error: INVALID_POSITIVE_AMOUNT_MESSAGE, values };
  if (values.note.length > accountingLimits.noteMaxLength) return { error: "La nota es demasiado larga.", values };

  const isDisposal = type.value === DISPOSAL_OPERATION;
  if (isDisposal && !values.note) return { error: "Anota qué equipo es y por qué lo das de baja.", values };

  try {
    if (isDisposal) {
      const available = await findFixedAssetsValue(values.date);
      if (amount > available) {
        return { error: `Para esa fecha solo puedes dar de baja hasta ${formatAmount(available)} en equipo.`, values };
      }
    }
    const isSaved = await createOperation(
      { date: values.date, operation: type.value, amount, debtId, note: values.note || null },
      userId,
    );
    if (!isSaved) return { error: "El abono supera el saldo pendiente o es anterior a la deuda.", values };
  } catch (error) {
    console.error("Error al guardar la operación:", error);
    return { error: "No pudimos guardar la operación. Intenta de nuevo.", values };
  }
  revalidateAccounting();
  return { success: `${type.label}: ${formatAmount(amount)}.`, values: { date: values.date } };
}

export async function voidBalanceOperation(formData: FormData): Promise<void> {
  const { userId } = await requireAdmin();
  const operationId = readRecordId(formData);
  if (!operationId) return;
  await voidOperation(operationId, userId);
  revalidateAccounting();
}
