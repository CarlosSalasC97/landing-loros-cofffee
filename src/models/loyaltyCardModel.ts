import "server-only";
import { randomBytes } from "node:crypto";
import type { PoolClient, QueryResultRow } from "pg";
import { loyaltyProgram } from "@/data/loyalty";
import { query, withTransaction } from "@/lib/db";

const CARD_CODE_BYTES = 6;

type StampMovement = "bienvenida" | "compra" | "canje";

export interface UndoableMovement {
  id: number;
  type: Exclude<StampMovement, "bienvenida">;
}

export interface LoyaltyCard {
  id: number;
  code: string;
  name: string;
  phone: string;
  stamps: number;
  rewardsRedeemed: number;
}

interface CardRow extends QueryResultRow {
  id: number;
  codigo: string;
  nombre: string;
  telefono: string;
  sellos: number;
  premios_canjeados: number;
}

const CARD_COLUMNS = "id, codigo, nombre, telefono, sellos, premios_canjeados";

function toCard(row: CardRow): LoyaltyCard {
  return {
    id: row.id,
    code: row.codigo,
    name: row.nombre,
    phone: row.telefono,
    stamps: row.sellos,
    rewardsRedeemed: row.premios_canjeados,
  };
}

async function findOneCard(condition: string, value: string): Promise<LoyaltyCard | null> {
  const rows = await query<CardRow>(`SELECT ${CARD_COLUMNS} FROM clientes WHERE ${condition} = $1 LIMIT 1`, [value]);
  return rows[0] ? toCard(rows[0]) : null;
}

export function findCardByCode(code: string): Promise<LoyaltyCard | null> {
  return findOneCard("codigo", code);
}

export function findCardByPhone(phone: string): Promise<LoyaltyCard | null> {
  return findOneCard("telefono", phone);
}

export async function listCards(): Promise<LoyaltyCard[]> {
  const rows = await query<CardRow>(`SELECT ${CARD_COLUMNS} FROM clientes ORDER BY sellos DESC, nombre`);
  return rows.map(toCard);
}

async function recordMovement(
  connection: PoolClient,
  cardId: number,
  type: StampMovement,
  amount: number,
  staffUserId: number | null,
): Promise<void> {
  await connection.query(
    "INSERT INTO movimientos_sellos (cliente_id, tipo, cantidad, usuario_id) VALUES ($1, $2, $3, $4)",
    [cardId, type, amount, staffUserId],
  );
}

export async function findUndoableMovement(cardId: number): Promise<UndoableMovement | null> {
  const rows = await query<{ id: number; tipo: StampMovement }>(
    "SELECT id, tipo FROM movimientos_sellos WHERE cliente_id = $1 ORDER BY id DESC LIMIT 1",
    [cardId],
  );
  const last = rows[0];
  return last && last.tipo !== "bienvenida" ? { id: last.id, type: last.tipo } : null;
}

export async function createCard(name: string, phone: string): Promise<string> {
  const code = randomBytes(CARD_CODE_BYTES).toString("hex");
  const { welcomeStamps } = loyaltyProgram;

  await withTransaction(async (connection) => {
    const { rows } = await connection.query<{ id: number }>(
      "INSERT INTO clientes (codigo, nombre, telefono, sellos) VALUES ($1, $2, $3, $4) RETURNING id",
      [code, name, phone, welcomeStamps],
    );
    await recordMovement(connection, rows[0].id, "bienvenida", welcomeStamps, null);
  });

  return code;
}

export async function addPurchaseStamp(cardId: number, staffUserId: number): Promise<boolean> {
  return withTransaction(async (connection) => {
    const { rowCount } = await connection.query(
      "UPDATE clientes SET sellos = sellos + 1 WHERE id = $1 AND sellos < $2",
      [cardId, loyaltyProgram.stampsForReward],
    );
    if (rowCount === 0) return false;
    await recordMovement(connection, cardId, "compra", 1, staffUserId);
    return true;
  });
}

export async function redeemReward(cardId: number, staffUserId: number): Promise<boolean> {
  const { stampsForReward } = loyaltyProgram;

  return withTransaction(async (connection) => {
    const { rowCount } = await connection.query(
      "UPDATE clientes SET sellos = sellos - $1, premios_canjeados = premios_canjeados + 1 WHERE id = $2 AND sellos >= $3",
      [stampsForReward, cardId, stampsForReward],
    );
    if (rowCount === 0) return false;
    await recordMovement(connection, cardId, "canje", -stampsForReward, staffUserId);
    return true;
  });
}

export async function undoMovement(cardId: number, movementId: number): Promise<boolean> {
  return withTransaction(async (connection) => {
    // Solo se borra si sigue siendo el último, para que un doble clic no deshaga dos movimientos.
    const { rows } = await connection.query<{ tipo: StampMovement; cantidad: number }>(
      `DELETE FROM movimientos_sellos
       WHERE id = $1 AND cliente_id = $2 AND tipo <> 'bienvenida'
         AND id = (SELECT MAX(id) FROM movimientos_sellos WHERE cliente_id = $2)
       RETURNING tipo, cantidad`,
      [movementId, cardId],
    );
    const removed = rows[0];
    if (!removed) return false;

    const redeemedRewards = removed.tipo === "canje" ? 1 : 0;
    await connection.query(
      "UPDATE clientes SET sellos = sellos - $1, premios_canjeados = premios_canjeados - $2 WHERE id = $3",
      [removed.cantidad, redeemedRewards, cardId],
    );
    return true;
  });
}
