import "server-only";
import type { PoolConnection, RowDataPacket } from "mysql2/promise";
import { SUPPLIES_CATEGORY } from "@/data/accounting";
import { query } from "@/lib/db";
import { shiftMonth } from "@/lib/dates";
import type { PurchasedSupply, SupplyCost } from "@/types/accounting";
import type { MonthlySupplyCost } from "@/types/ledger";

export async function addPurchasedSupplies(
  connection: PoolConnection,
  entryId: number,
  supplies: PurchasedSupply[],
): Promise<void> {
  for (const { supplyId, quantity } of supplies) {
    await connection.execute("INSERT INTO compras_insumos (movimiento_id, insumo_id, cantidad) VALUES (?, ?, ?)", [
      entryId,
      supplyId,
      quantity,
    ]);
    await connection.execute("UPDATE insumos SET existencia = existencia + ? WHERE id = ?", [quantity, supplyId]);
  }
}

export async function removePurchasedSupplies(connection: PoolConnection, entryId: number): Promise<void> {
  await connection.execute(
    `UPDATE insumos i
     JOIN (SELECT insumo_id, SUM(cantidad) AS cantidad FROM compras_insumos WHERE movimiento_id = ? GROUP BY insumo_id) c
       ON c.insumo_id = i.id
     SET i.existencia = i.existencia - c.cantidad`,
    [entryId],
  );
}

export async function findSupplyCost(month: string): Promise<SupplyCost | null> {
  const rows = await query<RowDataPacket>(
    "SELECT id, monto FROM costos_insumos WHERE mes = ? AND anulado_en IS NULL LIMIT 1",
    [`${month}-01`],
  );
  return rows[0] ? { id: rows[0].id, amount: Number(rows[0].monto) } : null;
}

export async function listSupplyCosts(): Promise<MonthlySupplyCost[]> {
  const rows = await query<RowDataPacket>(
    "SELECT DATE_FORMAT(mes, '%Y-%m') AS mes, monto FROM costos_insumos WHERE anulado_en IS NULL ORDER BY mes",
  );
  return rows.map((row) => ({ month: row.mes, amount: Number(row.monto) }));
}

export async function hasActiveSupplyCost(month: string): Promise<boolean> {
  return (await findSupplyCost(month)) !== null;
}

export async function createSupplyCost(month: string, amount: number, userId: number): Promise<void> {
  await query("INSERT INTO costos_insumos (mes, monto, usuario_id) VALUES (?, ?, ?)", [`${month}-01`, amount, userId]);
}

export async function voidSupplyCost(costId: number, userId: number): Promise<void> {
  await query("UPDATE costos_insumos SET anulado_en = NOW(), anulado_por = ? WHERE id = ? AND anulado_en IS NULL", [userId, costId]);
}

/** Valor en colones del inventario al terminar el mes: todo lo comprado menos todo lo consumido. */
export async function getInventoryValue(month: string): Promise<number> {
  const nextMonth = `${shiftMonth(month, 1)}-01`;
  const rows = await query<RowDataPacket>(
    `SELECT
       (SELECT COALESCE(SUM(monto), 0) FROM movimientos_contables
        WHERE tipo = 'gasto' AND categoria = ? AND fecha < ? AND anulado_en IS NULL)
       - (SELECT COALESCE(SUM(monto), 0) FROM costos_insumos WHERE mes < ? AND anulado_en IS NULL) AS valor`,
    [SUPPLIES_CATEGORY, nextMonth, nextMonth],
  );
  return Number(rows[0].valor);
}
