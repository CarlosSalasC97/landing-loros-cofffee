-- Tarjeta de lealtad: un registro por cliente y el historial de sellos.

CREATE TABLE IF NOT EXISTS clientes (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  codigo CHAR(12) NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  telefono VARCHAR(20) NOT NULL,
  sellos INT UNSIGNED NOT NULL DEFAULT 0,
  premios_canjeados INT UNSIGNED NOT NULL DEFAULT 0,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_clientes_codigo (codigo),
  UNIQUE KEY uq_clientes_telefono (telefono)
);

CREATE TABLE IF NOT EXISTS movimientos_sellos (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  cliente_id BIGINT UNSIGNED NOT NULL,
  tipo ENUM('bienvenida', 'compra', 'canje') NOT NULL,
  cantidad INT NOT NULL,
  usuario_id BIGINT UNSIGNED NULL,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_movimientos_cliente (cliente_id),
  CONSTRAINT fk_movimientos_cliente FOREIGN KEY (cliente_id) REFERENCES clientes (id),
  CONSTRAINT fk_movimientos_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
);
