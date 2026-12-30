-- Para una base que ya existe; en una nueva ya viene en esquema.sql.
BEGIN;

CREATE TABLE intentos_acceso (
  clave CHAR(64) PRIMARY KEY,
  intentos INTEGER NOT NULL,
  vence_en TIMESTAMPTZ NOT NULL
);

ALTER TABLE intentos_acceso ENABLE ROW LEVEL SECURITY;

COMMIT;
