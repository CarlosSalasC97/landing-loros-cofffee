import "server-only";
import type { QueryResultRow } from "pg";
import { expenseCategories } from "@/data/accounting";
import { query } from "@/lib/db";
import type { SelectOption } from "@/components/ui/SelectField";

interface CategoryRow extends QueryResultRow {
  codigo: string;
  nombre: string;
}

export async function listExpenseCategories(): Promise<SelectOption[]> {
  const rows = await query<CategoryRow>("SELECT codigo, nombre FROM categorias_gasto ORDER BY nombre");
  return [...expenseCategories, ...rows.map((row) => ({ value: row.codigo, label: row.nombre }))];
}

export async function createExpenseCategory(code: string, name: string, userId: number): Promise<void> {
  await query("INSERT INTO categorias_gasto (codigo, nombre, usuario_id) VALUES ($1, $2, $3)", [code, name, userId]);
}
