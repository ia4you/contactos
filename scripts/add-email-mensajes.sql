-- Aviso por email cuando llega un mensaje nuevo (dic 2026).
-- Ejecutar una vez en contactos-db antes de publicar esta versión:
--   docker exec -i contactos-db sh -c 'psql -U "$POSTGRES_USER" contactos' < scripts/add-email-mensajes.sql
BEGIN;

-- Preferencia del usuario. Activada por defecto; se desactiva en Ajustes > Notificaciones.
ALTER TABLE users ADD COLUMN IF NOT EXISTS email_mensajes boolean NOT NULL DEFAULT true;

-- Último aviso enviado a cada usuario por cada conversación, para no mandar
-- más de un email cada pocas horas por la misma conversación.
CREATE TABLE IF NOT EXISTS email_avisos_mensajes (
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  conversacion_id integer NOT NULL REFERENCES conversaciones(id) ON DELETE CASCADE,
  enviado_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, conversacion_id)
);

COMMIT;
