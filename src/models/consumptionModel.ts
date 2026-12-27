import "server-only";
import type { PoolClient } from "pg";

const COMANDA_CONSUMPTION = `
  SELECT c.insumo_id, SUM(c.cantidad) AS cantidad
  FROM consumos_insumos c
  JOIN comanda_lineas l ON l.id = c.linea_id
  WHERE l.comanda_id = $1
  GROUP BY c.insumo_id`;

/** Anota los insumos de la receta con su costo actual. Devuelve false si el producto no tiene receta. */
export async function consumeRecipe(
  connection: PoolClient,
  lineId: number,
  productName: string,
  quantity: number,
): Promise<boolean> {
  const { rowCount } = await connection.query(
    `INSERT INTO consumos_insumos (linea_id, insumo_id, cantidad, costo_unitario)
     SELECT $1::int, r.insumo_id, r.cantidad * $2::int, i.precio / NULLIF(i.cantidad_precio, 0)
     FROM recetas r
     JOIN productos p ON p.id = r.producto_id
     JOIN insumos i ON i.id = r.insumo_id
     WHERE p.nombre = $3`,
    [lineId, quantity, productName],
  );
  return (rowCount ?? 0) > 0;
}

async function lockConsumedSupplies(connection: PoolClient, comandaId: number): Promise<void> {
  // Bloquear siempre en el mismo orden evita que dos comandas simultáneas se esperen entre sí.
  await connection.query(
    `SELECT id FROM insumos WHERE id IN (SELECT insumo_id FROM (${COMANDA_CONSUMPTION}) consumo) ORDER BY id FOR UPDATE`,
    [comandaId],
  );
}

/** Devuelve los nombres de los insumos que quedaron en negativo. */
export async function takeConsumedStock(connection: PoolClient, comandaId: number): Promise<string[]> {
  await lockConsumedSupplies(connection, comandaId);
  const { rows } = await connection.query<{ nombre: string; existencia: string }>(
    `UPDATE insumos i SET existencia = i.existencia - consumo.cantidad
     FROM (${COMANDA_CONSUMPTION}) consumo
     WHERE consumo.insumo_id = i.id
     RETURNING i.nombre, i.existencia`,
    [comandaId],
  );
  return rows.filter(({ existencia }) => Number(existencia) < 0).map(({ nombre }) => nombre);
}

export async function returnConsumedStock(connection: PoolClient, comandaId: number): Promise<void> {
  await lockConsumedSupplies(connection, comandaId);
  await connection.query(
    `UPDATE insumos i SET existencia = i.existencia + consumo.cantidad
     FROM (${COMANDA_CONSUMPTION}) consumo
     WHERE consumo.insumo_id = i.id`,
    [comandaId],
  );
}
