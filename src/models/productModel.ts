import "server-only";
import type { RowDataPacket } from "mysql2/promise";
import { query } from "@/lib/db";

export interface ProductSummary {
  id: number;
  name: string;
}

interface ProductRow extends RowDataPacket {
  id: number;
  nombre: string;
}

export async function listProducts(): Promise<ProductSummary[]> {
  const rows = await query<ProductRow>("SELECT id, nombre FROM productos ORDER BY nombre");
  return rows.map((row) => ({ id: row.id, name: row.nombre }));
}

export async function createProduct(name: string): Promise<void> {
  await query("INSERT INTO productos (nombre) VALUES (?)", [name]);
}
