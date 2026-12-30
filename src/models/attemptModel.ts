import "server-only";
import type { QueryResultRow } from "pg";
import { query } from "@/lib/db";

interface AttemptRow extends QueryResultRow {
  intentos: number;
}

/** Suma y lee en una sola sentencia, para que intentos simultáneos no se salten el límite. */
export async function countAttempt(key: string, windowMinutes: number): Promise<number> {
  const [{ intentos }] = await query<AttemptRow>(
    `INSERT INTO intentos_acceso AS actual (clave, intentos, vence_en)
     VALUES ($1, 1, NOW() + $2 * INTERVAL '1 minute')
     ON CONFLICT (clave) DO UPDATE SET
       intentos = CASE WHEN actual.vence_en <= NOW() THEN 1 ELSE actual.intentos + 1 END,
       vence_en = CASE WHEN actual.vence_en <= NOW() THEN EXCLUDED.vence_en ELSE actual.vence_en END
     RETURNING intentos`,
    [key, windowMinutes],
  );
  return intentos;
}

export async function deleteAttempts(key: string): Promise<void> {
  await query("DELETE FROM intentos_acceso WHERE clave = $1", [key]);
}

export async function deleteExpiredAttempts(): Promise<void> {
  await query("DELETE FROM intentos_acceso WHERE vence_en <= NOW()");
}
