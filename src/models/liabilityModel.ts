import "server-only";
import type { QueryResultRow } from "pg";
import { getCategoryLabel } from "@/data/accounting";
import { query, withTransaction } from "@/lib/db";
import { inOpenMonth } from "@/models/monthClosureModel";
import type {
  Liability,
  LiabilityOrigin,
  LiabilityPayment,
  LiabilityType,
  MoneyAccount,
  NewLiability,
  NewLiabilityPayment,
} from "@/types/ledger";

interface LiabilityRow extends QueryResultRow {
  id: number;
  fecha: string;
  tipo: LiabilityType;
  origen: LiabilityOrigin;
  acreedor: string;
  monto: string;
  destino: MoneyAccount | null;
  categoria: string | null;
  categoria_nombre: string | null;
  nota: string | null;
  anulado: boolean;
}

interface PaymentRow extends QueryResultRow {
  id: number;
  pasivo_id: number;
  fecha: string;
  metodo: MoneyAccount;
  monto: string;
  anulado: boolean;
}

function toPayment(row: PaymentRow): LiabilityPayment {
  return {
    id: row.id,
    date: row.fecha,
    method: row.metodo,
    amount: Number(row.monto),
    isVoided: Boolean(row.anulado),
  };
}

export async function listLiabilities(): Promise<Liability[]> {
  const [rows, paymentRows] = await Promise.all([
    query<LiabilityRow>(
      `SELECT p.id, to_char(p.fecha, 'YYYY-MM-DD') AS fecha, p.tipo, p.origen, p.acreedor, p.monto, p.destino, p.categoria,
              g.nombre AS categoria_nombre, p.nota, p.anulado_en IS NOT NULL AS anulado
       FROM pasivos p
       LEFT JOIN categorias_gasto g ON g.codigo = p.categoria
       ORDER BY p.fecha DESC, p.id DESC`,
    ),
    query<PaymentRow>(
      `SELECT id, pasivo_id, to_char(fecha, 'YYYY-MM-DD') AS fecha, metodo, monto, anulado_en IS NOT NULL AS anulado
       FROM abonos_pasivos
       ORDER BY fecha, id`,
    ),
  ]);
  return rows.map((row) => ({
    id: row.id,
    date: row.fecha,
    type: row.tipo,
    origin: row.origen,
    creditor: row.acreedor,
    amount: Number(row.monto),
    destination: row.destino,
    category: row.categoria,
    categoryLabel: row.categoria && (row.categoria_nombre ?? getCategoryLabel(row.categoria)),
    note: row.nota,
    isVoided: Boolean(row.anulado),
    payments: paymentRows.filter((payment) => payment.pasivo_id === row.id).map(toPayment),
  }));
}

export async function createLiability(liability: NewLiability, userId: number): Promise<void> {
  const { date, type, origin, creditor, amount, destination, category, note } = liability;
  await query(
    `INSERT INTO pasivos (fecha, tipo, origen, acreedor, monto, destino, categoria, nota, usuario_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [date, type, origin, creditor, amount, destination, category, note, userId],
  );
}

/** Devuelve false si el abono no corresponde a un pasivo vigente, es anterior a él o supera su saldo. */
export async function createLiabilityPayment(payment: NewLiabilityPayment, userId: number): Promise<boolean> {
  const { liabilityId, date, method, amount } = payment;
  return withTransaction(async (connection) => {
    // El bloqueo evita que dos abonos simultáneos superen el saldo.
    const { rows: liabilities } = await connection.query(
      "SELECT monto FROM pasivos WHERE id = $1 AND anulado_en IS NULL AND fecha <= $2 FOR UPDATE",
      [liabilityId, date],
    );
    if (liabilities.length === 0) return false;
    const { rows } = await connection.query(
      "SELECT COALESCE(SUM(monto), 0) AS pagado FROM abonos_pasivos WHERE pasivo_id = $1 AND anulado_en IS NULL",
      [liabilityId],
    );
    const total = Math.round(Number(rows[0].pagado) * 100) + Math.round(amount * 100);
    if (total > Math.round(Number(liabilities[0].monto) * 100)) return false;
    await connection.query(
      "INSERT INTO abonos_pasivos (pasivo_id, fecha, metodo, monto, usuario_id) VALUES ($1, $2, $3, $4, $5)",
      [liabilityId, date, method, amount, userId],
    );
    return true;
  });
}

export async function voidLiability(liabilityId: number, userId: number): Promise<void> {
  await withTransaction(async (connection) => {
    await connection.query("SELECT id FROM pasivos WHERE id = $1 FOR UPDATE", [liabilityId]);
    await connection.query(
      `UPDATE pasivos SET anulado_en = NOW(), anulado_por = $1
       WHERE id = $2 AND anulado_en IS NULL AND ${inOpenMonth("fecha")}
         AND NOT EXISTS (SELECT 1 FROM abonos_pasivos WHERE pasivo_id = $2 AND anulado_en IS NULL)`,
      [userId, liabilityId],
    );
  });
}

export async function voidLiabilityPayment(paymentId: number, userId: number): Promise<void> {
  await query(
    `UPDATE abonos_pasivos SET anulado_en = NOW(), anulado_por = $1
     WHERE id = $2 AND anulado_en IS NULL AND ${inOpenMonth("fecha")}`,
    [userId, paymentId],
  );
}
