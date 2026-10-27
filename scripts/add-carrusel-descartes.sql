-- Descartes permanentes del carrusel "Gente afín a ti" (X por tarjeta).
CREATE TABLE IF NOT EXISTS carrusel_descartes (
  usuario_id   integer NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  descartado_id integer NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  creado_en    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (usuario_id, descartado_id)
);
