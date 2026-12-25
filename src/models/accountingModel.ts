import "server-only";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { query, withTransaction } from "@/lib/db";
import { lockEntryWithoutPayments } from "@/models/balanceModel";
import { addPurchasedSupplies, removePurchasedSupplies } from "@/models/inventoryModel";
import { shiftMonth } from "@/lib/dates";
import type { AccountingEntry, EntryType, NewAccountingEntry, PaymentMethod } from "@/types/accounting";

const FIRST_DATE = "2000-01-01";

interface EntryRow extends RowDataPacket {
  id: number;
  fecha: string;
  tipo: EntryType;
  categoria: string;
  metodo_pago: PaymentMethod;
  monto: string;
  proveedor: string | null;
  comprobante: string | null;
  nota: string | null;
  registrado_por: string | null;
  anulado: number;
  insumos: string | null;
  con_abonos: number;
}

function toEntry(row: EntryRow): AccountingEntry {
  return {
    id: row.id,
    date: row.fecha,
    type: row.tipo,
    category: row.categoria,
    paymentMethod: row.metodo_pago,
    amount: Number(row.monto),
    supplier: row.proveedor,
    receipt: row.comprobante,
    note: row.nota,
    recordedBy: row.registrado_por ?? "",
    isVoided: Boolean(row.anulado),
    supplies: row.insumos,
    hasPayments: Boolean(row.con_abonos),
  };
}

async function listEntriesBetween(start: string, end: string): Promise<AccountingEntry[]> {
  const rows = await query<EntryRow>(
    `SELECT m.id, DATE_FORMAT(m.fecha, '%Y-%m-%d') AS fecha, m.tipo, m.categoria, m.metodo_pago, m.monto,
            m.proveedor, m.comprobante, m.nota, COALESCE(u.nombre, u.nombre_usuario) AS registrado_por,
            m.anulado_en IS NOT NULL AS anulado,
            (SELECT GROUP_CONCAT(CONCAT(i.nombre, ' ', TRIM(TRAILING '.00' FROM c.cantidad), ' ', i.unidad) SEPARATOR ', ')
             FROM compras_insumos c JOIN insumos i ON i.id = c.insumo_id
             WHERE c.movimiento_id = m.id) AS insumos,
            EXISTS (SELECT 1 FROM operaciones_balance o WHERE o.deuda_id = m.id AND o.anulado_en IS NULL) AS con_abonos
     FROM movimientos_contables m
     JOIN usuarios u ON u.id = m.usuario_id
     WHERE m.fecha >= ? AND m.fecha < ?
     ORDER BY m.fecha DESC, m.id DESC`,
    [start, end],
  );
  return rows.map(toEntry);
}

export async function listEntriesByMonth(month: string): Promise<AccountingEntry[]> {
  return listEntriesBetween(`${month}-01`, `${shiftMonth(month, 1)}-01`);
}

export async function listEntriesUntilMonth(month: string): Promise<AccountingEntry[]> {
  return listEntriesBetween(FIRST_DATE, `${shiftMonth(month, 1)}-01`);
}

export async function createEntries(entries: NewAccountingEntry[], userId: number): Promise<void> {
  await withTransaction(async (connection) => {
    for (const entry of entries) {
      const [result] = await connection.execute<ResultSetHeader>(
        `INSERT INTO movimientos_contables
           (fecha, tipo, categoria, metodo_pago, monto, proveedor, comprobante, nota, usuario_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          entry.date,
          entry.type,
          entry.category,
          entry.paymentMethod,
          entry.amount,
          entry.supplier,
          entry.receipt,
          entry.note,
          userId,
        ],
      );
      await addPurchasedSupplies(connection, result.insertId, entry.supplies ?? []);
    }
  });
}

export async function voidEntry(entryId: number, userId: number): Promise<boolean> {
  return withTransaction(async (connection) => {
    if (!(await lockEntryWithoutPayments(connection, entryId))) return false;
    const [result] = await connection.execute<ResultSetHeader>(
      "UPDATE movimientos_contables SET anulado_en = NOW(), anulado_por = ? WHERE id = ? AND anulado_en IS NULL",
      [userId, entryId],
    );
    const isVoided = result.affectedRows > 0;
    if (isVoided) await removePurchasedSupplies(connection, entryId);
    return isVoided;
  });
}

export async function hasActiveSales(date: string): Promise<boolean> {
  const rows = await query<RowDataPacket>(
    "SELECT 1 FROM movimientos_contables WHERE fecha = ? AND tipo = 'ingreso' AND anulado_en IS NULL LIMIT 1",
    [date],
  );
  return rows.length > 0;
}
