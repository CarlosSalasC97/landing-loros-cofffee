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
  stock: number;
  price: number | null;
  priceQuantity: number | null;
}

export type SupplyChanges = Omit<SupplySummary, "name">;

interface SupplyRow extends RowDataPacket {
  id: number;
  nombre: string;
  unidad: string;
  existencia: string;
  precio: string | null;
  cantidad_precio: string | null;
}

function toNullableNumber(value: string | null): number | null {
  return value === null ? null : Number(value);
}

export async function listSupplies(): Promise<SupplySummary[]> {
  const rows = await query<SupplyRow>("SELECT id, nombre, unidad, existencia, precio, cantidad_precio FROM insumos ORDER BY nombre");
  return rows.map((row) => ({
    id: row.id,
    name: row.nombre,
    unit: row.unidad,
    stock: Number(row.existencia),
    price: toNullableNumber(row.precio),
    priceQuantity: toNullableNumber(row.cantidad_precio),
  }));
}

export async function createSupply({ name, unit, stock }: NewSupply): Promise<void> {
  await query("INSERT INTO insumos (nombre, unidad, existencia) VALUES (?, ?, ?)", [name, unit, stock]);
}

export async function updateSupply({ id, unit, stock, price, priceQuantity }: SupplyChanges): Promise<void> {
  await query("UPDATE insumos SET unidad = ?, existencia = ?, precio = ?, cantidad_precio = ? WHERE id = ?", [
    unit,
    stock,
    price,
    priceQuantity,
    id,
  ]);
}
