import "server-only";
import { INVALID_DATE_MESSAGE, isAllowedDate } from "@/lib/accountingFields";
import { isMonthClosed } from "@/models/monthClosureModel";

export const CLOSED_MONTH_MESSAGE = "Ese mes está cerrado. Ábrelo en Contabilidad para hacer cambios.";

export async function findDateError(date: string): Promise<string | null> {
  if (!isAllowedDate(date)) return INVALID_DATE_MESSAGE;
  return (await isMonthClosed(date.slice(0, 7))) ? CLOSED_MONTH_MESSAGE : null;
}
