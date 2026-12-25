-- Inventario: qué insumos entraron en cada compra y el costo de lo consumido en cada mes.

CREATE TABLE IF NOT EXISTS compras_insumos (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  movimiento_id BIGINT UNSIGNED NOT NULL,
  insumo_id INT NOT NULL,
  cantidad DECIMAL(10, 2) NOT NULL,
  KEY idx_compras_movimiento (movimiento_id),
  CONSTRAINT fk_compras_movimiento FOREIGN KEY (movimiento_id) REFERENCES movimientos_contables (id),
  CONSTRAINT fk_compras_insumo FOREIGN KEY (insumo_id) REFERENCES insumos (id)
);

CREATE TABLE IF NOT EXISTS costos_insumos (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  mes DATE NOT NULL,
  monto DECIMAL(12, 2) NOT NULL,
  usuario_id BIGINT UNSIGNED NOT NULL,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  anulado_en DATETIME NULL,
  anulado_por BIGINT UNSIGNED NULL,
  KEY idx_costos_mes (mes),
  CONSTRAINT fk_costos_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id),
  CONSTRAINT fk_costos_anulado_por FOREIGN KEY (anulado_por) REFERENCES usuarios (id)
);

-- Precio de referencia escrito a mano: cuánto cuesta una presentación y cuánto trae (en la unidad del insumo).
ALTER TABLE insumos ADD COLUMN IF NOT EXISTS precio DECIMAL(12, 2) NULL;
ALTER TABLE insumos ADD COLUMN IF NOT EXISTS cantidad_precio DECIMAL(10, 2) NULL;
