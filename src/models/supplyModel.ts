import "server-only";
import type { RowDataPacket } from "mysql2/promise";
import { query } from "@/lib/db";

export interface NewSupply {
  name: string;
  unit: string;
  stock: number;
}

export interface SupplySummary {
  id: number;
  name: string;
  unit: string;
}

interface SupplyRow extends RowDataPacket {
  id: number;
  nombre: string;
  unidad: string;
}

export async function listSupplies(): Promise<SupplySummary[]> {
  const rows = await query<SupplyRow>("SELECT id, nombre, unidad FROM insumos ORDER BY nombre");
  return rows.map((row) => ({ id: row.id, name: row.nombre, unit: row.unidad }));
}

export async function createSupply({ name, unit, stock }: NewSupply): Promise<void> {
  await query("INSERT INTO insumos (nombre, unidad, existencia) VALUES (?, ?, ?)", [name, unit, stock]);
}
