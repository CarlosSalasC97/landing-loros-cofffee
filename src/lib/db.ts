import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Pool, type PoolClient, type QueryResultRow } from "pg";

const CONNECTION_LIMIT = 5;
const UNIQUE_VIOLATION_CODE = "23505";
const FOREIGN_KEY_VIOLATION_CODE = "23503";

type QueryParam = string | number | boolean | Date | number[] | null;

declare global {
  var databasePool: Pool | undefined;
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Falta la variable de entorno ${name} para conectar con la base de datos.`);
  }
  return value;
}

function createPool(): Pool {
  return new Pool({
    connectionString: requireEnv("DATABASE_URL"),
    max: CONNECTION_LIMIT,
    // Supabase firma sus certificados con una autoridad propia que Node no trae.
    ssl: { ca: readFileSync(join(process.cwd(), "certs", "supabase-ca.crt"), "utf8") },
  });
}

// En desarrollo el hot reload reevalúa los módulos; guardar el pool en globalThis evita abrir conexiones nuevas en cada recarga.
function getPool(): Pool {
  globalThis.databasePool ??= createPool();
  return globalThis.databasePool;
}

export async function query<Row extends QueryResultRow>(sql: string, params: QueryParam[] = []): Promise<Row[]> {
  const { rows } = await getPool().query<Row>(sql, params);
  return rows;
}

export async function withTransaction<Result>(work: (connection: PoolClient) => Promise<Result>): Promise<Result> {
  const connection = await getPool().connect();
  try {
    await connection.query("BEGIN");
    const result = await work(connection);
    await connection.query("COMMIT");
    return result;
  } catch (error) {
    await connection.query("ROLLBACK");
    throw error;
  } finally {
    connection.release();
  }
}

function hasErrorCode(error: unknown, code: string): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === code;
}

export function isDuplicateError(error: unknown): boolean {
  return hasErrorCode(error, UNIQUE_VIOLATION_CODE);
}

export function isInUseError(error: unknown): boolean {
  return hasErrorCode(error, FOREIGN_KEY_VIOLATION_CODE);
}
