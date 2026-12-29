"use server";

import { revalidatePath } from "next/cache";
import { ACCOUNTING_PATH, SALES_CATEGORY } from "@/data/accounting";
import { CLOSING_NOTE, collectedMethods, comandaPaymentMethods, COMANDAS_PATH } from "@/data/comandas";
import { loyaltyProgram } from "@/data/loyalty";
import { CUSTOMER_NAME_MAX_LENGTH } from "@/data/orderMenu";
import { SUPPLIES_PATH } from "@/data/supplies";
import { requireAdmin, requireStaff } from "@/lib/adminAccess";
import { buildComandaLines, calculateComandaTotal, summarizeDay } from "@/lib/comandas";
import { CLOSED_MONTH_MESSAGE } from "@/lib/accountingDates";
import { getToday, isValidDate } from "@/lib/dates";
import { isMonthClosed } from "@/models/monthClosureModel";
import { formatAmount, formatPrice } from "@/lib/format";
import { readField } from "@/lib/formData";
import { normalizePhone } from "@/lib/phone";
import { createEntries, hasActiveSales } from "@/models/accountingModel";
import {
  createComanda,
  findComandaDates,
  listComandasByDate,
  payCredit,
  voidComanda,
  type CreatedComanda,
} from "@/models/comandaModel";
import type { StampOutcome } from "@/models/loyaltyCardModel";
import type { ComandaInput } from "@/types/comanda";

export interface ComandaState {
  error?: string;
  success?: string;
  warnings?: string[];
}

const CLOSED_DAY_MESSAGE = "Las ventas de ese día ya están en Contabilidad. Anúlalas allí antes de cambiar sus comandas.";

const missedStampWarnings: Record<Exclude<StampOutcome, "sumado">, string> = {
  "bajo-minimo": `No sumó sello: la compra mínima es de ${formatPrice(loyaltyProgram.minimumPurchase)}.`,
  "sin-tarjeta": "No sumó sello: no hay ninguna tarjeta con ese teléfono.",
  "tarjeta-llena": "No sumó sello: la tarjeta está llena. Canjea el premio y agrega el sello desde Sellos.",
};

function readComandaId(formData: FormData): number | null {
  const id = Number(readField(formData, "comandaId"));
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function buildComandaWarnings({ productsWithoutRecipe, shortSupplies, stampOutcome }: CreatedComanda): string[] {
  const warnings: string[] = [];
  if (stampOutcome && stampOutcome !== "sumado") warnings.push(missedStampWarnings[stampOutcome]);
  if (productsWithoutRecipe.length > 0) {
    warnings.push(`Sin receta, no se descontaron insumos: ${productsWithoutRecipe.join(", ")}.`);
  }
  if (shortSupplies.length > 0) warnings.push(`Existencia en negativo: ${shortSupplies.join(", ")}.`);
  return warnings;
}

export async function registerComanda({ customer, paymentMethod, items, phone }: ComandaInput): Promise<ComandaState> {
  const { userId } = await requireStaff();
  const name = customer.trim();
  const method = comandaPaymentMethods.find(({ value }) => value === paymentMethod);
  const lines = buildComandaLines(items);
  const rawPhone = phone.trim();
  const loyaltyPhone = rawPhone ? normalizePhone(rawPhone) : null;

  if (!name || name.length > CUSTOMER_NAME_MAX_LENGTH) return { error: "Escribe el nombre del cliente." };
  if (!method) return { error: "Elige la forma de pago." };
  if (!lines) return { error: "Revisa los productos de la comanda." };
  if (rawPhone && !loyaltyPhone) return { error: "Escribe un teléfono de 8 dígitos o déjalo vacío." };

  const date = getToday();
  const total = calculateComandaTotal(lines);
  try {
    if (await hasActiveSales(date)) return { error: CLOSED_DAY_MESSAGE };
    const created = await createComanda(
      { date, customer: name, paymentMethod: method.value, total, lines, loyaltyPhone },
      userId,
    );
    revalidatePath(COMANDAS_PATH, "layout");
    revalidatePath(SUPPLIES_PATH);
    return {
      success: `Comanda #${created.number} de ${name}: ${formatAmount(total)}.${
        created.stampOutcome === "sumado" ? " Se sumó 1 sello." : ""
      }`,
      warnings: buildComandaWarnings(created),
    };
  } catch (error) {
    console.error("Error al guardar la comanda:", error);
    return { error: "No pudimos guardar la comanda. Intenta de nuevo." };
  }
}

export async function voidComandaAction(_previousState: ComandaState, formData: FormData): Promise<ComandaState> {
  const { userId } = await requireStaff();
  const comandaId = readComandaId(formData);
  const dates = comandaId && (await findComandaDates(comandaId));
  if (!comandaId || !dates) return { error: "No encontramos la comanda." };
  const isClosed = (await hasActiveSales(dates.date)) || (dates.paidOn !== null && (await hasActiveSales(dates.paidOn)));
  if (isClosed) return { error: CLOSED_DAY_MESSAGE };
  await voidComanda(comandaId, userId);
  revalidatePath(COMANDAS_PATH, "layout");
  revalidatePath(SUPPLIES_PATH);
  return {};
}

export async function collectCredit(_previousState: ComandaState, formData: FormData): Promise<ComandaState> {
  await requireStaff();
  const comandaId = readComandaId(formData);
  const method = collectedMethods.find(({ value }) => value === readField(formData, "method"));
  const today = getToday();
  if (!comandaId || !method) return { error: "Elige cómo pagó." };
  if (await hasActiveSales(today)) {
    return { error: "Hoy ya está cerrado. Registra el cobro mañana o anula las ventas de hoy en Contabilidad." };
  }
  await payCredit(comandaId, today, method.value);
  revalidatePath(COMANDAS_PATH, "layout");
  return {};
}

export async function closeDay(_previousState: ComandaState, formData: FormData): Promise<ComandaState> {
  const { userId } = await requireAdmin();
  const date = readField(formData, "date");
  if (!isValidDate(date) || date > getToday()) return { error: "La fecha no es válida." };

  try {
    if (await isMonthClosed(date.slice(0, 7))) return { error: CLOSED_MONTH_MESSAGE };
    if (await hasActiveSales(date)) return { error: "Ese día ya tiene ventas registradas en Contabilidad." };
    const { collected, collectedTotal } = summarizeDay(date, await listComandasByDate(date));
    if (collectedTotal === 0) return { error: "No hay ventas cobradas ese día." };
    await createEntries(
      collected
        .filter(({ amount }) => amount > 0)
        .map(({ method, amount }) => ({
          date,
          type: "ingreso",
          category: SALES_CATEGORY,
          paymentMethod: method,
          amount,
          supplier: null,
          receipt: null,
          note: CLOSING_NOTE,
        })),
      userId,
    );
    revalidatePath(ACCOUNTING_PATH, "layout");
    revalidatePath(COMANDAS_PATH, "layout");
    return { success: `Ventas enviadas a Contabilidad: ${formatAmount(collectedTotal)}.` };
  } catch (error) {
    console.error("Error al cerrar el día:", error);
    return { error: "No pudimos cerrar el día. Intenta de nuevo." };
  }
}
