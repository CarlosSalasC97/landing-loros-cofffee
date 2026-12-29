import "server-only";
import { randomBytes } from "node:crypto";
import type { PoolClient, QueryResultRow } from "pg";
import { loyaltyProgram } from "@/data/loyalty";
import { BUSINESS_TIME_ZONE } from "@/lib/dates";
import { query, withTransaction } from "@/lib/db";

const CARD_CODE_BYTES = 6;
const CARD_HISTORY_LIMIT = 10;

type StampMovement = "bienvenida" | "compra" | "canje";

export type StampOutcome = "sumado" | "bajo-minimo" | "sin-tarjeta" | "tarjeta-llena";

export interface CardMovement {
  id: number;
  type: StampMovement;
  amount: number;
  date: string;
}

interface ComandaPurchase {
  comandaId: number;
  phone: string;
  total: number;
}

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
  comandaId: number | null = null,
): Promise<void> {
  await connection.query(
    "INSERT INTO movimientos_sellos (cliente_id, tipo, cantidad, usuario_id, comanda_id) VALUES ($1, $2, $3, $4, $5)",
    [cardId, type, amount, staffUserId, comandaId],
  );
}

export async function addComandaStamp(
  connection: PoolClient,
  { comandaId, phone, total }: ComandaPurchase,
  staffUserId: number,
): Promise<StampOutcome> {
  if (total < loyaltyProgram.minimumPurchase) return "bajo-minimo";

  const { rows } = await connection.query<{ id: number }>(
    "UPDATE clientes SET sellos = sellos + 1 WHERE telefono = $1 AND sellos < $2 RETURNING id",
    [phone, loyaltyProgram.stampsForReward],
  );
  if (rows[0]) {
    await recordMovement(connection, rows[0].id, "compra", 1, staffUserId, comandaId);
    return "sumado";
  }

  const { rowCount } = await connection.query("SELECT 1 FROM clientes WHERE telefono = $1", [phone]);
  return rowCount ? "tarjeta-llena" : "sin-tarjeta";
}

export async function removeComandaStamp(connection: PoolClient, comandaId: number): Promise<void> {
  // Si el sello ya se canjeó y el saldo es 0 no hay nada que quitar, y saldo e historial deben coincidir.
  const { rowCount } = await connection.query(
    `UPDATE clientes SET sellos = sellos - 1
     WHERE sellos > 0 AND id = (SELECT cliente_id FROM movimientos_sellos WHERE comanda_id = $1)`,
    [comandaId],
  );
  if (rowCount === 1) {
    await connection.query("DELETE FROM movimientos_sellos WHERE comanda_id = $1", [comandaId]);
  }
}

export async function listCardMovements(cardId: number): Promise<CardMovement[]> {
  const rows = await query<{ id: number; tipo: StampMovement; cantidad: number; fecha: string }>(
    `SELECT id, tipo, cantidad, to_char(creado_en AT TIME ZONE 'UTC' AT TIME ZONE $2, 'YYYY-MM-DD') AS fecha
     FROM movimientos_sellos WHERE cliente_id = $1 ORDER BY id DESC LIMIT $3`,
    [cardId, BUSINESS_TIME_ZONE, CARD_HISTORY_LIMIT],
  );
  return rows.map((row) => ({ id: row.id, type: row.tipo, amount: row.cantidad, date: row.fecha }));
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
