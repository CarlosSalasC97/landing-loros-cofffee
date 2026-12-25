-- Operaciones que no son ventas ni gastos: aportes de capital, equipo, traslados y abonos a cuentas por pagar.

ALTER TABLE movimientos_contables
  MODIFY COLUMN metodo_pago ENUM('efectivo', 'sinpe', 'tarjeta', 'credito') NOT NULL;

CREATE TABLE IF NOT EXISTS operaciones_balance (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  fecha DATE NOT NULL,
  operacion VARCHAR(30) NOT NULL,
  monto DECIMAL(12, 2) NOT NULL,
  deuda_id BIGINT UNSIGNED NULL,
  nota VARCHAR(255) NULL,
  usuario_id BIGINT UNSIGNED NOT NULL,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  anulado_en DATETIME NULL,
  anulado_por BIGINT UNSIGNED NULL,
  KEY idx_operaciones_fecha (fecha),
  KEY idx_operaciones_deuda (deuda_id),
  CONSTRAINT fk_operaciones_deuda FOREIGN KEY (deuda_id) REFERENCES movimientos_contables (id),
  CONSTRAINT fk_operaciones_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id),
  CONSTRAINT fk_operaciones_anulado_por FOREIGN KEY (anulado_por) REFERENCES usuarios (id)
);
