import "server-only";
import type { PoolClient, QueryResultRow } from "pg";
import { getCategoryLabel } from "@/data/accounting";
import { query, withTransaction } from "@/lib/db";
import { inOpenMonth } from "@/models/monthClosureModel";
import type { BalanceOperation, Debt, NewBalanceOperation } from "@/types/ledger";

interface OperationRow extends QueryResultRow {
  id: number;
  fecha: string;
  operacion: string;
  monto: string;
  deuda_id: number | null;
  nota: string | null;
  anulado: boolean;
}

interface DebtRow extends QueryResultRow {
  id: number;
  fecha: string;
  categoria: string;
  categoria_nombre: string | null;
  proveedor: string | null;
  monto: string;
  pendiente: string;
}

export async function listOperations(): Promise<BalanceOperation[]> {
  const rows = await query<OperationRow>(
    `SELECT id, to_char(fecha, 'YYYY-MM-DD') AS fecha, operacion, monto, deuda_id, nota,
            anulado_en IS NOT NULL AS anulado
     FROM operaciones_balance
     ORDER BY fecha DESC, id DESC`,
  );
  return rows.map((row) => ({
    id: row.id,
    date: row.fecha,
    operation: row.operacion,
    amount: Number(row.monto),
    debtId: row.deuda_id,
    note: row.nota,
    isVoided: Boolean(row.anulado),
  }));
}

export async function listOpenDebts(): Promise<Debt[]> {
  const rows = await query<DebtRow>(
    `SELECT d.id, to_char(d.fecha, 'YYYY-MM-DD') AS fecha, d.categoria, g.nombre AS categoria_nombre, d.proveedor, d.monto,
            d.monto - COALESCE(SUM(o.monto), 0) AS pendiente
     FROM movimientos_contables d
     LEFT JOIN categorias_gasto g ON g.codigo = d.categoria
     LEFT JOIN operaciones_balance o ON o.deuda_id = d.id AND o.anulado_en IS NULL
     WHERE d.metodo_pago = 'credito' AND d.anulado_en IS NULL
     GROUP BY d.id, d.fecha, d.categoria, g.nombre, d.proveedor, d.monto
     HAVING d.monto - COALESCE(SUM(o.monto), 0) > 0
     ORDER BY d.fecha, d.id`,
  );
  return rows.map((row) => ({
    id: row.id,
    date: row.fecha,
    category: row.categoria,
    categoryLabel: row.categoria_nombre ?? getCategoryLabel(row.categoria),
    supplier: row.proveedor,
    amount: Number(row.monto),
    pending: Number(row.pendiente),
  }));
}

/** Bloquea la deuda y devuelve lo pagado, para que dos abonos simultáneos no superen el saldo. */
async function lockDebtPayments(connection: PoolClient, debtId: number): Promise<number> {
  const { rows: payments } = await connection.query(
    "SELECT monto FROM operaciones_balance WHERE deuda_id = $1 AND anulado_en IS NULL FOR UPDATE",
    [debtId],
  );
  return payments.reduce((total, { monto }) => total + Math.round(Number(monto) * 100), 0) / 100;
}

export async function lockEntryWithoutPayments(connection: PoolClient, entryId: number): Promise<boolean> {
  await connection.query("SELECT id FROM movimientos_contables WHERE id = $1 FOR UPDATE", [entryId]);
  return (await lockDebtPayments(connection, entryId)) === 0;
}

async function canPayDebt(connection: PoolClient, debtId: number, date: string, amount: number): Promise<boolean> {
  const { rows: debts } = await connection.query(
    `SELECT monto FROM movimientos_contables
     WHERE id = $1 AND metodo_pago = 'credito' AND anulado_en IS NULL AND fecha <= $2 FOR UPDATE`,
    [debtId, date],
  );
  if (debts.length === 0) return false;
  const paid = await lockDebtPayments(connection, debtId);
  return Math.round((paid + amount) * 100) <= Math.round(Number(debts[0].monto) * 100);
}

/** Devuelve false si el abono no corresponde a una deuda vigente o supera su saldo. */
export async function createOperation(operation: NewBalanceOperation, userId: number): Promise<boolean> {
  const { date, operation: type, amount, debtId, note } = operation;
  return withTransaction(async (connection) => {
    if (debtId !== null && !(await canPayDebt(connection, debtId, date, amount))) return false;
    await connection.query(
      "INSERT INTO operaciones_balance (fecha, operacion, monto, deuda_id, nota, usuario_id) VALUES ($1, $2, $3, $4, $5, $6)",
      [date, type, amount, debtId, note, userId],
    );
    return true;
  });
}

export async function voidOperation(operationId: number, userId: number): Promise<void> {
  await query(
    `UPDATE operaciones_balance SET anulado_en = NOW(), anulado_por = $1
     WHERE id = $2 AND anulado_en IS NULL AND ${inOpenMonth("fecha")}`,
    [userId, operationId],
  );
}
