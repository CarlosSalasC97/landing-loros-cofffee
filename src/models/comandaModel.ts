import "server-only";
import type { QueryResultRow } from "pg";
import { isDuplicateError, query, withTransaction } from "@/lib/db";
import { consumeRecipe, returnConsumedStock, takeConsumedStock } from "@/models/consumptionModel";
import { addComandaStamp, removeComandaStamp, type StampOutcome } from "@/models/loyaltyCardModel";
import type { CollectedMethod, Comanda, ComandaPaymentMethod, NewComanda } from "@/types/comanda";

const NUMBER_ATTEMPTS = 3;

export interface CreatedComanda {
  number: number;
  productsWithoutRecipe: string[];
  shortSupplies: string[];
  stampOutcome: StampOutcome | null;
}

interface ComandaLineRow extends QueryResultRow {
  id: number;
  numero: number;
  fecha: string;
  cliente: string;
  forma_pago: ComandaPaymentMethod;
  total: string;
  pagada_en: string | null;
  pagada_con: CollectedMethod | null;
  anulado: boolean;
  producto: string;
  detalle: string;
  cantidad: number;
  precio_unitario: string;
}

async function listComandas(condition: string, params: string[]): Promise<Comanda[]> {
  const rows = await query<ComandaLineRow>(
    `SELECT c.id, c.numero, to_char(c.fecha, 'YYYY-MM-DD') AS fecha, c.cliente, c.forma_pago, c.total,
            to_char(c.pagada_en, 'YYYY-MM-DD') AS pagada_en, c.pagada_con, c.anulado_en IS NOT NULL AS anulado,
            l.producto, l.detalle, l.cantidad, l.precio_unitario
     FROM comandas c
     JOIN comanda_lineas l ON l.comanda_id = c.id
     WHERE ${condition}
     ORDER BY c.numero DESC, l.id`,
    params,
  );
  const comandas = new Map<number, Comanda>();
  for (const row of rows) {
    const comanda = comandas.get(row.id) ?? {
      id: row.id,
      number: row.numero,
      date: row.fecha,
      customer: row.cliente,
      paymentMethod: row.forma_pago,
      total: Number(row.total),
      paidOn: row.pagada_en,
      paidWith: row.pagada_con,
      isVoided: Boolean(row.anulado),
      lines: [],
    };
    comanda.lines.push({
      product: row.producto,
      detail: row.detalle,
      quantity: row.cantidad,
      unitPrice: Number(row.precio_unitario),
    });
    comandas.set(row.id, comanda);
  }
  return [...comandas.values()];
}

/** Las comandas de la fecha y los créditos de otros días que se cobraron en ella. */
export function listComandasByDate(date: string): Promise<Comanda[]> {
  return listComandas("c.fecha = $1 OR c.pagada_en = $2", [date, date]);
}

export function listPendingCredits(): Promise<Comanda[]> {
  return listComandas("c.forma_pago = 'credito' AND c.pagada_en IS NULL AND c.anulado_en IS NULL", []);
}

async function insertComanda(
  { date, customer, paymentMethod, total, lines, loyaltyPhone }: NewComanda,
  userId: number,
): Promise<CreatedComanda> {
  return withTransaction(async (connection) => {
    const { rows: [{ numero }] } = await connection.query(
      "SELECT COALESCE(MAX(numero), 0) + 1 AS numero FROM comandas",
    );
    const { rows: [{ id }] } = await connection.query(
      "INSERT INTO comandas (numero, fecha, cliente, forma_pago, total, usuario_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id",
      [numero, date, customer, paymentMethod, total, userId],
    );
    const productsWithoutRecipe = new Set<string>();
    for (const line of lines) {
      const { rows: [{ id: lineId }] } = await connection.query(
        "INSERT INTO comanda_lineas (comanda_id, producto, detalle, cantidad, precio_unitario) VALUES ($1, $2, $3, $4, $5) RETURNING id",
        [id, line.product, line.detail, line.quantity, line.unitPrice],
      );
      for (const recipeProduct of line.recipeProducts) {
        const hasRecipe = await consumeRecipe(connection, lineId, recipeProduct, line.quantity);
        if (!hasRecipe) productsWithoutRecipe.add(recipeProduct);
      }
    }
    const shortSupplies = await takeConsumedStock(connection, id);
    const stampOutcome = loyaltyPhone
      ? await addComandaStamp(connection, { comandaId: id, phone: loyaltyPhone, total }, userId)
      : null;
    return { number: Number(numero), productsWithoutRecipe: [...productsWithoutRecipe], shortSupplies, stampOutcome };
  });
}

/** Si dos cajas piden el mismo a la vez, la llave única obliga a reintentar. */
export async function createComanda(comanda: NewComanda, userId: number): Promise<CreatedComanda> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await insertComanda(comanda, userId);
    } catch (error) {
      if (!isDuplicateError(error) || attempt === NUMBER_ATTEMPTS) throw error;
    }
  }
}

export async function findComandaDates(comandaId: number): Promise<{ date: string; paidOn: string | null } | null> {
  const rows = await query(
    `SELECT to_char(fecha, 'YYYY-MM-DD') AS date, to_char(pagada_en, 'YYYY-MM-DD') AS paid_on
     FROM comandas WHERE id = $1`,
    [comandaId],
  );
  return rows.length ? { date: rows[0].date, paidOn: rows[0].paid_on } : null;
}

export async function voidComanda(comandaId: number, userId: number): Promise<void> {
  await withTransaction(async (connection) => {
    const { rowCount } = await connection.query(
      "UPDATE comandas SET anulado_en = NOW(), anulado_por = $1 WHERE id = $2 AND anulado_en IS NULL",
      [userId, comandaId],
    );
    if (rowCount !== 1) return;
    await returnConsumedStock(connection, comandaId);
    await removeComandaStamp(connection, comandaId);
  });
}

export async function payCredit(comandaId: number, date: string, method: CollectedMethod): Promise<void> {
  await query(
    `UPDATE comandas SET pagada_en = $1, pagada_con = $2
     WHERE id = $3 AND forma_pago = 'credito' AND pagada_en IS NULL AND anulado_en IS NULL`,
    [date, method, comandaId],
  );
}
