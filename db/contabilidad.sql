-- Contabilidad: ingresos y gastos del negocio. Los errores se anulan, nunca se borran.

CREATE TABLE IF NOT EXISTS movimientos_contables (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  fecha DATE NOT NULL,
  tipo ENUM('ingreso', 'gasto') NOT NULL,
  categoria VARCHAR(30) NOT NULL,
  metodo_pago ENUM('efectivo', 'sinpe', 'tarjeta') NOT NULL,
  monto DECIMAL(12, 2) NOT NULL,
  proveedor VARCHAR(100) NULL,
  comprobante VARCHAR(50) NULL,
  nota VARCHAR(255) NULL,
  usuario_id BIGINT UNSIGNED NOT NULL,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  anulado_en DATETIME NULL,
  anulado_por BIGINT UNSIGNED NULL,
  KEY idx_contables_fecha (fecha),
  CONSTRAINT fk_contables_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id),
  CONSTRAINT fk_contables_anulado_por FOREIGN KEY (anulado_por) REFERENCES usuarios (id)
);
