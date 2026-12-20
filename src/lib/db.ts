import "server-only";
import mysql, { type Pool, type PoolConnection, type PoolOptions, type RowDataPacket } from "mysql2/promise";

const CONNECTION_LIMIT = 5;
const DEFAULT_PORT = 4000;

type QueryParam = string | number | boolean | Date | null;

declare global {
  var tidbPool: Pool | undefined;
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Falta la variable de entorno ${name} para conectar con TiDB.`);
  }
  return value;
}

function buildPoolOptions(): PoolOptions {
  return {
    host: requireEnv("DB_HOST"),
    port: Number(process.env.DB_PORT ?? DEFAULT_PORT),
    user: requireEnv("DB_USERNAME"),
    password: requireEnv("DB_PASSWORD"),
    database: requireEnv("DB_DATABASE"),
    connectionLimit: CONNECTION_LIMIT,
    // TiDB Cloud Serverless rechaza conexiones sin TLS.
    ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true },
  };
}

// En desarrollo el hot reload reevalúa los módulos; guardar el pool en globalThis evita abrir conexiones nuevas en cada recarga.
function getPool(): Pool {
  globalThis.tidbPool ??= mysql.createPool(buildPoolOptions());
  return globalThis.tidbPool;
}

export async function query<Row extends RowDataPacket>(sql: string, params: QueryParam[] = []): Promise<Row[]> {
  const [rows] = await getPool().execute<Row[]>(sql, params);
  return rows;
}

export async function withTransaction<Result>(work: (connection: PoolConnection) => Promise<Result>): Promise<Result> {
  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
