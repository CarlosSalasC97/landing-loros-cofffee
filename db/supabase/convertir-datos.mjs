import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [sourceDir] = process.argv.slice(2);
const tablesInForeignKeyOrder = [
  "usuarios", "productos", "insumos", "recetas", "clientes", "movimientos_sellos",
  "movimientos_contables", "compras_insumos", "costos_insumos", "operaciones_balance",
  "comandas", "comanda_lineas",
];
const tablesWithoutIdentity = ["recetas"];
const mysqlEscapes = { n: "\n", r: "\r", t: "\t", 0: "" };

function toPostgresLiteral(literal) {
  const content = literal
    .slice(1, -1)
    .replace(/\\(.)|''/gs, (match, escaped) => (match === "''" ? "'" : (mysqlEscapes[escaped] ?? escaped)));
  return `'${content.replaceAll("'", "''")}'`;
}

function convertFile(path) {
  return readFileSync(path, "utf8")
    .replace(/^\/\*![^\n]*\*\/;\r?\n/gm, "")
    .replace(/^INSERT INTO `(\w+)`/gm, "INSERT INTO $1")
    .replace(/'(?:\\.|''|[^'\\])*'/gs, toPostgresLiteral);
}

const files = readdirSync(sourceDir);
const inserts = tablesInForeignKeyOrder.flatMap((table) =>
  files
    .filter((file) => new RegExp(`^LorosCoffeDB\\.${table}\\.\\d+\\.sql$`).test(file))
    .sort()
    .map((file) => convertFile(join(sourceDir, file))),
);
const sequenceResets = tablesInForeignKeyOrder
  .filter((table) => !tablesWithoutIdentity.includes(table))
  .map((table) =>
    `SELECT setval(pg_get_serial_sequence('${table}', 'id'), COALESCE(MAX(id), 0) + 1, false) FROM ${table};`,
  );

const output = join(sourceDir, "supabase-datos.sql");
writeFileSync(output, ["BEGIN;", ...inserts, ...sequenceResets, "COMMIT;", ""].join("\n"));
console.log(existsSync(output) ? output : "no se generó");
