"use server";

import { revalidatePath } from "next/cache";
import type { AccountingFormState } from "@/controllers/accountingController";
import { ACCOUNTING_PATH, accountingLimits } from "@/data/accounting";
import { liabilityOrigins, liabilityTypes, moneyAccounts, withoutSupplies } from "@/data/liabilities";
import { findDateError } from "@/lib/accountingDates";
import {
  INVALID_POSITIVE_AMOUNT_MESSAGE,
  parseAmount,
  readRecordId,
} from "@/lib/accountingFields";
import { requireAdmin } from "@/lib/adminAccess";
import { formatAmount } from "@/lib/format";
import { readValues } from "@/lib/formData";
import { listExpenseCategories } from "@/models/categoryModel";
import {
  createLiability,
  createLiabilityPayment,
  voidLiability,
  voidLiabilityPayment,
} from "@/models/liabilityModel";

function revalidateAccounting(): void {
  revalidatePath(ACCOUNTING_PATH, "layout");
}

export async function registerLiability(
  _previousState: AccountingFormState,
  formData: FormData,
): Promise<AccountingFormState> {
  const { userId } = await requireAdmin();
  const values = readValues(formData, ["type", "origin", "creditor", "date", "amount", "destination", "category", "note"]);
  const type = liabilityTypes.find(({ value }) => value === values.type);
  const origin = liabilityOrigins.find(({ value }) => value === values.origin)?.value;
  const amount = parseAmount(values.amount);

  if (!type) return { error: "Elige el tipo de pasivo.", values };
  if (!origin) return { error: "Elige de dónde viene la deuda.", values };
  if (!values.creditor) return { error: "Escribe a quién se le debe.", values };
  const dateError = await findDateError(values.date);
  if (dateError) return { error: dateError, values };
  if (!amount) return { error: INVALID_POSITIVE_AMOUNT_MESSAGE, values };
  if (values.creditor.length > accountingLimits.supplierMaxLength || values.note.length > accountingLimits.noteMaxLength) {
    return { error: "Acorta el acreedor o la nota.", values };
  }

  const destination = origin === "dinero" ? moneyAccounts.find(({ value }) => value === values.destination)?.value : null;
  if (destination === undefined) return { error: "Elige a dónde entró el dinero.", values };
  const category =
    origin === "gasto"
      ? withoutSupplies(await listExpenseCategories()).find(({ value }) => value === values.category)?.value
      : null;
  if (category === undefined) return { error: "Elige la categoría del gasto.", values };

  try {
    await createLiability(
      {
        date: values.date,
        type: type.value,
        origin,
        creditor: values.creditor,
        amount,
        destination,
        category,
        note: values.note || null,
      },
      userId,
    );
  } catch (error) {
    console.error("Error al guardar el pasivo:", error);
    return { error: "No pudimos guardar el pasivo. Intenta de nuevo.", values };
  }
  revalidateAccounting();
  return { success: `${type.label} registrado por ${formatAmount(amount)}.`, values: { date: values.date } };
}

export async function registerLiabilityPayment(
  _previousState: AccountingFormState,
  formData: FormData,
): Promise<AccountingFormState> {
  const { userId } = await requireAdmin();
  const values = readValues(formData, ["liability", "date", "amount", "method"]);
  const liabilityId = Number(values.liability);
  const amount = parseAmount(values.amount);
  const method = moneyAccounts.find(({ value }) => value === values.method)?.value;

  if (!Number.isSafeInteger(liabilityId) || liabilityId <= 0) return { error: "Elige la deuda que vas a abonar.", values };
  const dateError = await findDateError(values.date);
  if (dateError) return { error: dateError, values };
  if (!amount) return { error: INVALID_POSITIVE_AMOUNT_MESSAGE, values };
  if (!method) return { error: "Elige de dónde sale el dinero.", values };

  try {
    const isSaved = await createLiabilityPayment({ liabilityId, date: values.date, method, amount }, userId);
    if (!isSaved) return { error: "El abono supera el saldo pendiente o es anterior a la deuda.", values };
  } catch (error) {
    console.error("Error al guardar el abono:", error);
    return { error: "No pudimos guardar el abono. Intenta de nuevo.", values };
  }
  revalidateAccounting();
  return { success: `Abono registrado por ${formatAmount(amount)}.`, values: { date: values.date } };
}

export async function voidLiabilityRecord(formData: FormData): Promise<void> {
  const { userId } = await requireAdmin();
  const liabilityId = readRecordId(formData);
  if (!liabilityId) return;
  await voidLiability(liabilityId, userId);
  revalidateAccounting();
}

export async function voidLiabilityPaymentRecord(formData: FormData): Promise<void> {
  const { userId } = await requireAdmin();
  const paymentId = readRecordId(formData);
  if (!paymentId) return;
  await voidLiabilityPayment(paymentId, userId);
  revalidateAccounting();
}
