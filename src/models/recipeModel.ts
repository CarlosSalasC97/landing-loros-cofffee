import "server-only";
import type { RowDataPacket } from "mysql2/promise";
import { query } from "@/lib/db";

export interface NewRecipeItem {
  productId: number;
  supplyId: number;
  quantity: number;
}

export async function hasRecipeItem(productId: number, supplyId: number): Promise<boolean> {
  const rows = await query<RowDataPacket>(
    "SELECT 1 FROM recetas WHERE producto_id = ? AND insumo_id = ? LIMIT 1",
    [productId, supplyId],
  );
  return rows.length > 0;
}

export async function createRecipeItem({ productId, supplyId, quantity }: NewRecipeItem): Promise<void> {
  await query("INSERT INTO recetas (producto_id, insumo_id, cantidad) VALUES (?, ?, ?)", [
    productId,
    supplyId,
    quantity,
  ]);
}
