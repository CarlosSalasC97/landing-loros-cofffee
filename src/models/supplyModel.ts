import "server-only";
import type { QueryResultRow } from "pg";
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

export interface SupplyChanges extends Omit<SupplySummary, "name" | "stock"> {
  stockChange: number;
}

interface SupplyRow extends QueryResultRow {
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
  await query("INSERT INTO insumos (nombre, unidad, existencia) VALUES ($1, $2, $3)", [name, unit, stock]);
}

export async function deleteSupply(id: number): Promise<void> {
  await query("DELETE FROM insumos WHERE id = $1", [id]);
}

export async function updateSupply({ id, unit, stockChange, price, priceQuantity }: SupplyChanges): Promise<void> {
  await query("UPDATE insumos SET unidad = $1, existencia = existencia + $2, precio = $3, cantidad_precio = $4 WHERE id = $5", [
    unit,
    stockChange,
    price,
    priceQuantity,
    id,
  ]);
}
