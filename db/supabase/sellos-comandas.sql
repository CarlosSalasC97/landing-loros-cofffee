-- Liga cada sello con la comanda que lo sumó: una comanda da un sello como máximo y al anularla se quita.
ALTER TABLE movimientos_sellos ADD COLUMN comanda_id INTEGER UNIQUE REFERENCES comandas (id);
