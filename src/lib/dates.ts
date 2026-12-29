export const BUSINESS_TIME_ZONE = "America/Costa_Rica";
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_PATTERN = /^20\d{2}-(0[1-9]|1[0-2])$/;

const isoDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: BUSINESS_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const monthFormatter = new Intl.DateTimeFormat("es-CR", { timeZone: "UTC", month: "long", year: "numeric" });
const dayFormatter = new Intl.DateTimeFormat("es-CR", { timeZone: "UTC", day: "2-digit", month: "short" });
const dateFormatter = new Intl.DateTimeFormat("es-CR", { timeZone: "UTC", dateStyle: "medium" });

function toUtcDate(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

export function getToday(): string {
  return isoDateFormatter.format(new Date());
}

export function isValidDate(date: string): boolean {
  if (!DATE_PATTERN.test(date)) return false;
  const parsed = toUtcDate(date);
  // Date convierte fechas inexistentes como 2026-02-30 en otro día; comparar detecta ese caso.
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date);
}

export function isValidMonth(month: string): boolean {
  return MONTH_PATTERN.test(month);
}

export function resolveMonth(month: string | null | undefined): string {
  return month && isValidMonth(month) ? month : getToday().slice(0, 7);
}

export function shiftMonth(month: string, offset: number): string {
  const date = toUtcDate(`${month}-01`);
  date.setUTCMonth(date.getUTCMonth() + offset);
  return date.toISOString().slice(0, 7);
}

export function getMonthEnd(month: string): string {
  const date = toUtcDate(`${shiftMonth(month, 1)}-01`);
  date.setUTCDate(0);
  return date.toISOString().slice(0, 10);
}

export function formatMonth(month: string): string {
  return monthFormatter.format(toUtcDate(`${month}-01`));
}

export function formatDate(date: string): string {
  return dateFormatter.format(toUtcDate(date));
}

export function formatDay(date: string): string {
  return dayFormatter.format(toUtcDate(date));
}

export function resolveDate(date: string | null | undefined): string {
  return date && isValidDate(date) ? date : getToday();
}
