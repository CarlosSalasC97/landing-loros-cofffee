import "server-only";
import type { RowDataPacket } from "mysql2/promise";
import { query } from "@/lib/db";

export interface User {
  id: number;
  username: string;
  passwordHash: string;
}

interface UserRow extends RowDataPacket {
  id: number;
  username: string;
  password: string;
}

export async function findUserByUsername(username: string): Promise<User | null> {
  const rows = await query<UserRow>("SELECT id, username, password FROM usuarios WHERE username = ? LIMIT 1", [
    username,
  ]);
  const row = rows[0];
  if (!row) return null;
  return { id: row.id, username: row.username, passwordHash: row.password };
}
