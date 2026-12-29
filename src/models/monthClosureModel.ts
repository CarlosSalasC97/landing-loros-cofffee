import "server-only";
import { query } from "@/lib/db";

export async function listClosedMonths(): Promise<string[]> {
  const rows = await query("SELECT to_char(mes, 'YYYY-MM') AS mes FROM meses_cerrados");
  return rows.map((row) => row.mes);
}

export async function isMonthClosed(month: string): Promise<boolean> {
  const rows = await query("SELECT 1 FROM meses_cerrados WHERE mes = $1", [`${month}-01`]);
  return rows.length > 0;
}

export async function saveMonthClosure(month: string, userId: number): Promise<void> {
  await query("INSERT INTO meses_cerrados (mes, usuario_id) VALUES ($1, $2) ON CONFLICT (mes) DO NOTHING", [
    `${month}-01`,
    userId,
  ]);
}

export async function deleteMonthClosure(month: string): Promise<void> {
  await query("DELETE FROM meses_cerrados WHERE mes = $1", [`${month}-01`]);
}

/** Condición SQL para que no se anulen registros de un mes cerrado. */
export function inOpenMonth(dateColumn: string): string {
  return `NOT EXISTS (SELECT 1 FROM meses_cerrados WHERE mes = date_trunc('month', ${dateColumn})::date)`;
}
