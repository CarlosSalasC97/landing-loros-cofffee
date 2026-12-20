import "server-only";
import { randomBytes } from "node:crypto";
import type { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { loyaltyProgram } from "@/data/loyalty";
import { query, withTransaction } from "@/lib/db";

const CARD_CODE_BYTES = 6;

type StampMovement = "bienvenida" | "compra" | "canje";

export interface LoyaltyCard {
  id: number;
  code: string;
  name: string;
  phone: string;
  stamps: number;
  rewardsRedeemed: number;
}

interface CardRow extends RowDataPacket {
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
  const rows = await query<CardRow>(`SELECT ${CARD_COLUMNS} FROM clientes WHERE ${condition} = ? LIMIT 1`, [value]);
  return rows[0] ? toCard(rows[0]) : null;
}

export function findCardByCode(code: string): Promise<LoyaltyCard | null> {
  return findOneCard("codigo", code);
}

export function findCardByPhone(phone: string): Promise<LoyaltyCard | null> {
  return findOneCard("telefono", phone);
}

async function recordMovement(
  connection: PoolConnection,
  cardId: number,
  type: StampMovement,
  amount: number,
  staffUserId: number | null,
): Promise<void> {
  await connection.execute(
    "INSERT INTO movimientos_sellos (cliente_id, tipo, cantidad, usuario_id) VALUES (?, ?, ?, ?)",
    [cardId, type, amount, staffUserId],
  );
}

export async function createCard(name: string, phone: string): Promise<string> {
  const code = randomBytes(CARD_CODE_BYTES).toString("hex");
  const { welcomeStamps } = loyaltyProgram;

  await withTransaction(async (connection) => {
    const [result] = await connection.execute<ResultSetHeader>(
      "INSERT INTO clientes (codigo, nombre, telefono, sellos) VALUES (?, ?, ?, ?)",
      [code, name, phone, welcomeStamps],
    );
    await recordMovement(connection, result.insertId, "bienvenida", welcomeStamps, null);
  });

  return code;
}

export async function addPurchaseStamp(cardId: number, staffUserId: number): Promise<boolean> {
  return withTransaction(async (connection) => {
    const [result] = await connection.execute<ResultSetHeader>(
      "UPDATE clientes SET sellos = sellos + 1 WHERE id = ? AND sellos < ?",
      [cardId, loyaltyProgram.stampsForReward],
    );
    if (result.affectedRows === 0) return false;
    await recordMovement(connection, cardId, "compra", 1, staffUserId);
    return true;
  });
}

export async function redeemReward(cardId: number, staffUserId: number): Promise<boolean> {
  const { stampsForReward } = loyaltyProgram;

  return withTransaction(async (connection) => {
    const [result] = await connection.execute<ResultSetHeader>(
      "UPDATE clientes SET sellos = sellos - ?, premios_canjeados = premios_canjeados + 1 WHERE id = ? AND sellos >= ?",
      [stampsForReward, cardId, stampsForReward],
    );
    if (result.affectedRows === 0) return false;
    await recordMovement(connection, cardId, "canje", -stampsForReward, staffUserId);
    return true;
  });
}
