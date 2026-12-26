import "server-only";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { query, withTransaction } from "@/lib/db";
import type { CollectedMethod, Comanda, ComandaPaymentMethod, NewComanda } from "@/types/comanda";

const NUMBER_ATTEMPTS = 3;
const DUPLICATE_ERROR = "ER_DUP_ENTRY";

interface ComandaLineRow extends RowDataPacket {
  id: number;
  numero: number;
  fecha: string;
  cliente: string;
  forma_pago: ComandaPaymentMethod;
  total: string;
  pagada_en: string | null;
  pagada_con: CollectedMethod | null;
  anulado: number;
  producto: string;
  detalle: string;
  cantidad: number;
  precio_unitario: string;
}

async function listComandas(condition: string, params: string[]): Promise<Comanda[]> {
  const rows = await query<ComandaLineRow>(
    `SELECT c.id, c.numero, DATE_FORMAT(c.fecha, '%Y-%m-%d') AS fecha, c.cliente, c.forma_pago, c.total,
            DATE_FORMAT(c.pagada_en, '%Y-%m-%d') AS pagada_en, c.pagada_con, c.anulado_en IS NOT NULL AS anulado,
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
  return listComandas("c.fecha = ? OR c.pagada_en = ?", [date, date]);
}

export function listPendingCredits(): Promise<Comanda[]> {
  return listComandas("c.forma_pago = 'credito' AND c.pagada_en IS NULL AND c.anulado_en IS NULL", []);
}

async function insertComanda({ date, customer, paymentMethod, total, lines }: NewComanda, userId: number): Promise<number> {
  return withTransaction(async (connection) => {
    const [[{ numero }]] = await connection.execute<RowDataPacket[]>(
      "SELECT COALESCE(MAX(numero), 0) + 1 AS numero FROM comandas",
    );
    const [result] = await connection.execute<ResultSetHeader>(
      "INSERT INTO comandas (numero, fecha, cliente, forma_pago, total, usuario_id) VALUES (?, ?, ?, ?, ?, ?)",
      [numero, date, customer, paymentMethod, total, userId],
    );
    for (const line of lines) {
      await connection.execute(
        "INSERT INTO comanda_lineas (comanda_id, producto, detalle, cantidad, precio_unitario) VALUES (?, ?, ?, ?, ?)",
        [result.insertId, line.product, line.detail, line.quantity, line.unitPrice],
      );
    }
    return Number(numero);
  });
}

/** Devuelve el número asignado. Si dos cajas piden el mismo a la vez, la llave única obliga a reintentar. */
export async function createComanda(comanda: NewComanda, userId: number): Promise<number> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await insertComanda(comanda, userId);
    } catch (error) {
      const isDuplicate = (error as { code?: string }).code === DUPLICATE_ERROR;
      if (!isDuplicate || attempt === NUMBER_ATTEMPTS) throw error;
    }
  }
}

export async function findComandaDates(comandaId: number): Promise<{ date: string; paidOn: string | null } | null> {
  const rows = await query<RowDataPacket>(
    `SELECT DATE_FORMAT(fecha, '%Y-%m-%d') AS date, DATE_FORMAT(pagada_en, '%Y-%m-%d') AS paidOn
     FROM comandas WHERE id = ?`,
    [comandaId],
  );
  return rows.length ? { date: rows[0].date, paidOn: rows[0].paidOn } : null;
}

export async function voidComanda(comandaId: number, userId: number): Promise<void> {
  await query("UPDATE comandas SET anulado_en = NOW(), anulado_por = ? WHERE id = ? AND anulado_en IS NULL", [
    userId,
    comandaId,
  ]);
}

export async function payCredit(comandaId: number, date: string, method: CollectedMethod): Promise<void> {
  await query(
    `UPDATE comandas SET pagada_en = ?, pagada_con = ?
     WHERE id = ? AND forma_pago = 'credito' AND pagada_en IS NULL AND anulado_en IS NULL`,
    [date, method, comandaId],
  );
}
