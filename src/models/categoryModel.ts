import "server-only";
import type { QueryResultRow } from "pg";
import type { SelectOption } from "@/components/ui/SelectField";
import { expenseCategories } from "@/data/accounting";
import { query } from "@/lib/db";

interface CategoryRow extends QueryResultRow {
  codigo: string;
  nombre: string;
}

export async function listCustomCategories(): Promise<SelectOption[]> {
  const rows = await query<CategoryRow>("SELECT codigo, nombre FROM categorias_gasto ORDER BY nombre");
  return rows.map((row) => ({ value: row.codigo, label: row.nombre }));
}

export async function listExpenseCategories(): Promise<SelectOption[]> {
  return [...expenseCategories, ...(await listCustomCategories())];
}

export async function createExpenseCategory(code: string, name: string, userId: number): Promise<void> {
  await query("INSERT INTO categorias_gasto (codigo, nombre, usuario_id) VALUES ($1, $2, $3)", [code, name, userId]);
}

export async function renameExpenseCategory(code: string, name: string): Promise<void> {
  await query("UPDATE categorias_gasto SET nombre = $1 WHERE codigo = $2", [name, code]);
}

/** Devuelve false si la categoría tiene gastos o pasivos, aunque estén anulados. */
export async function deleteExpenseCategory(code: string): Promise<boolean> {
  const rows = await query(
    `DELETE FROM categorias_gasto
     WHERE codigo = $1
       AND NOT EXISTS (SELECT 1 FROM movimientos_contables WHERE categoria = $1)
       AND NOT EXISTS (SELECT 1 FROM pasivos WHERE categoria = $1)
     RETURNING id`,
    [code],
  );
  return rows.length > 0;
}
