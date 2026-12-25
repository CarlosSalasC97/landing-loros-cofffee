"use server";

import { revalidatePath } from "next/cache";
import {
  ACCOUNTING_PATH,
  accountingLimits,
  expenseCategories,
  paymentMethods,
  SALES_CATEGORY,
  SUPPLIES_CATEGORY,
} from "@/data/accounting";
import { requireAdmin } from "@/lib/adminAccess";
import { getToday, isValidDate, isValidMonth } from "@/lib/dates";
import { formatAmount } from "@/lib/format";
import { readField } from "@/lib/formData";
import { supplyLimits } from "@/data/supplies";
import { createEntries, hasActiveSales, voidEntry } from "@/models/accountingModel";
import { createSupplyCost, hasActiveSupplyCost, voidSupplyCost } from "@/models/inventoryModel";
import type { NewAccountingEntry, PurchasedSupply } from "@/types/accounting";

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

function parsePurchasedSupplies(values: Record<string, string>): PurchasedSupply[] | null {
  const supplies: PurchasedSupply[] = [];
  for (let line = 0; line < accountingLimits.purchaseLinesMax; line++) {
    const supply = values[`insumo-${line}`];
    const quantity = values[`cantidad-${line}`];
    if (!supply && !quantity) continue;
    const supplyId = Number(supply);
    const amount = Number(quantity);
    const isValidLine =
      Number.isSafeInteger(supplyId) && supplyId > 0 && AMOUNT_PATTERN.test(quantity) && amount > 0 && amount <= supplyLimits.stockMax;
    if (!isValidLine) return null;
    supplies.push({ supplyId, quantity: amount });
  }
  return supplies;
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
  const lineFields = Array.from({ length: accountingLimits.purchaseLinesMax }, (_, line) => [`insumo-${line}`, `cantidad-${line}`]);
  const values = readValues(formData, [
    "date", "category", "paymentMethod", "amount", "supplier", "receipt", "note", ...lineFields.flat(),
  ]);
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

  const supplies = category.value === SUPPLIES_CATEGORY ? parsePurchasedSupplies(values) : [];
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
  const entryId = Number(readField(formData, "entryId"));
  if (!Number.isSafeInteger(entryId) || entryId <= 0) return;
  await voidEntry(entryId, userId);
  revalidatePath(ACCOUNTING_PATH);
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
  if (!amount) return { error: "Escribe un monto mayor que cero, con máximo dos decimales.", values };

  try {
    if (await hasActiveSupplyCost(values.month)) {
      return { error: "Ese mes ya tiene un costo registrado. Anúlalo primero si necesitas corregirlo.", values };
    }
    await createSupplyCost(values.month, amount, userId);
  } catch (error) {
    console.error("Error al guardar el costo de insumos:", error);
    return { error: "No pudimos guardar el costo. Intenta de nuevo.", values };
  }
  revalidatePath(ACCOUNTING_PATH);
  return { success: `Costo de insumos registrado por ${formatAmount(amount)}.` };
}

export async function voidMonthlySupplyCost(formData: FormData): Promise<void> {
  const { userId } = await requireAdmin();
  const costId = Number(readField(formData, "entryId"));
  if (!Number.isSafeInteger(costId) || costId <= 0) return;
  await voidSupplyCost(costId, userId);
  revalidatePath(ACCOUNTING_PATH);
}
