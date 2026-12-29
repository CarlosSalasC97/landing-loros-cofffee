-- Meses de Contabilidad cerrados: no admiten registros ni anulaciones hasta reabrirlos.
CREATE TABLE meses_cerrados (
  mes DATE PRIMARY KEY CHECK (EXTRACT(DAY FROM mes) = 1),
  usuario_id INTEGER NOT NULL REFERENCES usuarios (id),
  creado_en TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE meses_cerrados ENABLE ROW LEVEL SECURITY;
