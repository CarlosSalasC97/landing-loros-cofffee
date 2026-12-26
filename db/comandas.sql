-- Comandas del mostrador. Los errores se anulan, nunca se borran.

CREATE TABLE IF NOT EXISTS comandas (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  numero INT UNSIGNED NOT NULL,
  fecha DATE NOT NULL,
  cliente VARCHAR(40) NOT NULL,
  forma_pago ENUM('efectivo', 'sinpe', 'credito') NOT NULL,
  total DECIMAL(12, 2) NOT NULL,
  pagada_en DATE NULL,
  pagada_con ENUM('efectivo', 'sinpe') NULL,
  usuario_id BIGINT UNSIGNED NOT NULL,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  anulado_en DATETIME NULL,
  anulado_por BIGINT UNSIGNED NULL,
  UNIQUE KEY uq_comandas_numero (numero),
  KEY idx_comandas_fecha (fecha),
  CONSTRAINT fk_comandas_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id),
  CONSTRAINT fk_comandas_anulado_por FOREIGN KEY (anulado_por) REFERENCES usuarios (id)
);

CREATE TABLE IF NOT EXISTS comanda_lineas (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  comanda_id BIGINT UNSIGNED NOT NULL,
  producto VARCHAR(100) NOT NULL,
  detalle VARCHAR(500) NOT NULL,
  cantidad INT UNSIGNED NOT NULL,
  precio_unitario DECIMAL(12, 2) NOT NULL,
  KEY idx_lineas_comanda (comanda_id),
  CONSTRAINT fk_lineas_comanda FOREIGN KEY (comanda_id) REFERENCES comandas (id)
);
