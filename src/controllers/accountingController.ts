"use server";

import { revalidatePath } from "next/cache";
import {
  ACCOUNTING_PATH,
  accountingLimits,
  expenseCategories,
  paymentMethods,
  SALES_CATEGORY,
} from "@/data/accounting";
import { requireAdmin } from "@/lib/adminAccess";
import { getToday, isValidDate } from "@/lib/dates";
import { formatAmount } from "@/lib/format";
import { readField } from "@/lib/formData";
import { createEntries, hasActiveSales, voidEntry } from "@/models/accountingModel";
import type { NewAccountingEntry } from "@/types/accounting";

export interface AccountingFormState {
  error?: string;
  success?: string;
  values?: Record<string, string>;
}

const INVALID_DATE_MESSAGE = "Elige una fecha válida que no sea futura.";
const INVALID_AMOUNT_MESSAGE = "Escribe montos válidos, sin negativos y con máximo dos decimales.";
const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;

function readValues(formData: FormData, fields: string[]): Record<string, string> {
  return Object.fromEntries(fields.map((field) => [field, readField(formData, field)]));
}

function isAllowedDate(date: string): boolean {
  return isValidDate(date) && date <= getToday();
}

function parseAmount(value: string): number | null {
  if (!AMOUNT_PATTERN.test(value)) return null;
  const amount = Number(value);
  return amount <= accountingLimits.amountMax ? amount : null;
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
  revalidatePath(ACCOUNTING_PATH);
  return { success: successMessage, values: { date: values.date } };
}

export async function registerDailySales(
  _previousState: AccountingFormState,
  formData: FormData,
): Promise<AccountingFormState> {
  const { userId } = await requireAdmin();
  const values = readValues(formData, ["date", "note", ...paymentMethods.map(({ value }) => value)]);

  if (!isAllowedDate(values.date)) return { error: INVALID_DATE_MESSAGE, values };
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
  const values = readValues(formData, ["date", "category", "paymentMethod", "amount", "supplier", "receipt", "note"]);
  const amount = parseAmount(values.amount);
  const category = expenseCategories.find(({ value }) => value === values.category);
  const method = paymentMethods.find(({ value }) => value === values.paymentMethod);

  if (!isAllowedDate(values.date)) return { error: INVALID_DATE_MESSAGE, values };
  if (!category) return { error: "Elige una categoría.", values };
  if (!amount) return { error: "Escribe un monto mayor que cero, con máximo dos decimales.", values };
  if (!method) return { error: "Elige un método de pago.", values };
  if (
    values.supplier.length > accountingLimits.supplierMaxLength ||
    values.receipt.length > accountingLimits.receiptMaxLength ||
    values.note.length > accountingLimits.noteMaxLength
  ) {
    return { error: "Acorta el proveedor, el comprobante o la nota.", values };
  }

  const entry: NewAccountingEntry = {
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
  const entryId = Number(readField(formData, "entryId"));
  if (!Number.isSafeInteger(entryId) || entryId <= 0) return;
  await voidEntry(entryId, userId);
  revalidatePath(ACCOUNTING_PATH);
}
