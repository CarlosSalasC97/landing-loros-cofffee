import { accountingLimits } from "@/data/accounting";
import { getToday, isValidDate } from "@/lib/dates";
import { AMOUNT_PATTERN, readField } from "@/lib/formData";

export const INVALID_DATE_MESSAGE = "Elige una fecha válida que no sea futura.";
export const INVALID_POSITIVE_AMOUNT_MESSAGE = "Escribe un monto mayor que cero, con máximo dos decimales.";

export function isAllowedDate(date: string): boolean {
  return isValidDate(date) && date <= getToday();
}

export function parseAmount(value: string): number | null {
  if (!AMOUNT_PATTERN.test(value)) return null;
  const amount = Number(value);
  return amount <= accountingLimits.amountMax ? amount : null;
}

export function readRecordId(formData: FormData): number | null {
  const id = Number(readField(formData, "entryId"));
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}
