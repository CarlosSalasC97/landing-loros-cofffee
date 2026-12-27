import "server-only";
import type { RowDataPacket } from "mysql2/promise";
import { query } from "@/lib/db";

export interface NewRecipeItem {
  productId: number;
  supplyId: number;
  quantity: number;
}

export interface Recipe {
  productId: number;
  productName: string;
  items: { supplyId: number; supplyName: string; unit: string; quantity: number }[];
}

interface RecipeRow extends RowDataPacket {
  producto_id: number;
  producto: string;
  insumo_id: number;
  insumo: string;
  unidad: string;
  cantidad: string;
}

export async function listRecipes(): Promise<Recipe[]> {
  const rows = await query<RecipeRow>(
    `SELECT r.producto_id, p.nombre AS producto, r.insumo_id, i.nombre AS insumo, i.unidad, r.cantidad
     FROM recetas r
     JOIN productos p ON p.id = r.producto_id
     JOIN insumos i ON i.id = r.insumo_id
     ORDER BY p.nombre, i.nombre`,
  );
  const recipes = new Map<number, Recipe>();
  for (const row of rows) {
    const recipe = recipes.get(row.producto_id) ?? { productId: row.producto_id, productName: row.producto, items: [] };
    recipe.items.push({ supplyId: row.insumo_id, supplyName: row.insumo, unit: row.unidad, quantity: Number(row.cantidad) });
    recipes.set(row.producto_id, recipe);
  }
  return [...recipes.values()];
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
