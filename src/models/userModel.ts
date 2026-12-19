import "server-only";
import type { RowDataPacket } from "mysql2/promise";
import { query } from "@/lib/db";

export interface User {
  id: number;
  username: string;
  name: string;
  role: string;
  passwordHash: string;
}

interface UserRow extends RowDataPacket {
  id: number;
  nombre_usuario: string;
  nombre: string;
  rol: string;
  password_hash: string;
}

export async function findActiveUserByUsername(username: string): Promise<User | null> {
  const rows = await query<UserRow>(
    "SELECT id, nombre_usuario, nombre, rol, password_hash FROM usuarios WHERE nombre_usuario = ? AND activo = 1 LIMIT 1",
    [username],
  );
  const row = rows[0];
  if (!row) return null;
  return {
    id: row.id,
    username: row.nombre_usuario,
    name: row.nombre,
    role: row.rol,
    passwordHash: row.password_hash,
  };
}

export async function registerLogin(userId: number): Promise<void> {
  await query("UPDATE usuarios SET ultimo_login = NOW() WHERE id = ?", [userId]);
}
