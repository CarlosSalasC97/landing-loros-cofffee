import "server-only";
import mysql, { type Pool, type RowDataPacket } from "mysql2/promise";

const CONNECTION_LIMIT = 5;

declare global {
  var tidbPool: Pool | undefined;
}

function readDatabaseUrl(): string {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("Falta la variable de entorno DATABASE_URL con la cadena de conexión de TiDB.");
  }
  return databaseUrl;
}

function createPool(): Pool {
  return mysql.createPool({
    uri: readDatabaseUrl(),
    connectionLimit: CONNECTION_LIMIT,
    // TiDB Cloud Serverless rechaza conexiones sin TLS.
    ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true },
  });
}

// En desarrollo el hot reload reevalúa los módulos; guardar el pool en globalThis evita abrir conexiones nuevas en cada recarga.
function getPool(): Pool {
  globalThis.tidbPool ??= createPool();
  return globalThis.tidbPool;
}

type QueryParam = string | number | boolean | Date | null;

export async function query<Row extends RowDataPacket>(sql: string, params: QueryParam[] = []): Promise<Row[]> {
  const [rows] = await getPool().execute<Row[]>(sql, params);
  return rows;
}
