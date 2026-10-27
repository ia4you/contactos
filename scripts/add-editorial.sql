-- Contenido editorial automático: cuenta oficial, biblioteca de posts y
-- control de la notificación «publica algo». Idempotente (se puede repetir).
BEGIN;

ALTER TABLE users ADD COLUMN IF NOT EXISTS notificado_publicar_en timestamptz;

ALTER TABLE notificaciones DROP CONSTRAINT IF EXISTS notificaciones_tipo_check;
ALTER TABLE notificaciones ADD CONSTRAINT notificaciones_tipo_check
  CHECK (tipo IN ('like_perfil','like_foto','match','mensaje','visita','amistad_recibida','amistad_aceptada','like_publicacion','comentario','sugerencia_publicar'));

-- Cuenta oficial: se reutiliza badge_especial (como «CEO») con el valor
-- 'Oficial'. Sin contraseña usable (no se puede iniciar sesión) y fuera de
-- búsquedas, Descubrir y carrusel.
INSERT INTO users (email, password_hash, nick, profile_type, island, email_verified_at, gdpr_consent_at,
                   badge_especial, show_in_search)
VALUES ('oficial@contactos.turel.es', '!', 'ContactosLiberales', 'pareja', 'gran_canaria', now(), now(),
        'Oficial', false)
ON CONFLICT (email) DO NOTHING;

INSERT INTO photos (user_id, filename, is_avatar, is_private, status)
SELECT u.id, '/images/logo-t.png', true, false, 'approved'
  FROM users u
 WHERE u.email = 'oficial@contactos.turel.es'
   AND NOT EXISTS (SELECT 1 FROM photos p WHERE p.user_id = u.id AND p.is_avatar);

CREATE TABLE IF NOT EXISTS contenido_editorial (
  id        serial PRIMARY KEY,
  texto     text NOT NULL,
  imagen    text NOT NULL, -- relativa a public/editorial/
  usado_en  timestamptz,
  activo    boolean NOT NULL DEFAULT true
);

INSERT INTO contenido_editorial (texto, imagen)
SELECT * FROM (VALUES
  ('¿Cuál es el primer paso que das cuando conoces a alguien nuevo aquí? Cuéntanoslo en comentarios.', '01-evento-grupo.jpg'),
  ('Un perfil completo recibe muchas más visitas. Si llevas tiempo sin actualizar el tuyo, hoy es buen día.', '02-terraza-acantilado.jpg'),
  ('¿Prefieres quedar primero en grupo o una cita a solas? No hay respuesta correcta, pero nos interesa saber.', '03-cena-playa.jpg'),
  ('Recuerda: la sinceridad en el perfil ahorra malentendidos después. Sé tú mismo/a desde el primer mensaje.', '04-playa-grupo-espaldas.jpg'),
  ('¿Qué rincón de Canarias recomendarías para una primera cita? Playa, guagua, terraza...', '05-sendero.jpg'),
  ('Un mensaje personalizado tiene muchas más posibilidades que un simple ‘hola’. Fíjate en el perfil antes de escribir.', '06-pareja-acantilado.jpg'),
  ('¿Alguna vez una conexión aquí te ha sorprendido para bien? Nos encanta leer esas historias.', '07-pareja-playa.jpg'),
  ('La paciencia también es parte del proceso. No todas las conexiones son inmediatas, y está bien así.', '08-sendero-atardecer.jpg'),
  ('¿Qué es lo primero que miras en un perfil? Fotos, biografía, intereses en común...', '01-evento-grupo.jpg'),
  ('Respeta los tiempos de cada persona. Un ‘no por ahora’ también merece una respuesta amable.', '02-terraza-acantilado.jpg'),
  ('¿Participas en algún grupo de la comunidad? Es una forma estupenda de conocer gente con tus mismos intereses.', '03-cena-playa.jpg'),
  ('Las fotos recientes y claras generan mucha más confianza. Vale la pena dedicarle cinco minutos.', '04-playa-grupo-espaldas.jpg'),
  ('¿Cómo rompes el hielo en una primera conversación? Comparte tu truco.', '05-sendero.jpg'),
  ('La comunidad crece cada día. Si tienes dudas sobre cómo funciona algo, revisa los ajustes o escríbenos.', '06-pareja-acantilado.jpg'),
  ('¿Has asistido a algún evento organizado por otros miembros? Cuéntanos qué tal fue.', '07-pareja-playa.jpg'),
  ('Un perfil verificado genera más confianza y más respuestas. Tómate un momento para verificarlo si aún no lo has hecho.', '08-sendero-atardecer.jpg'),
  ('¿Qué tres palabras usarías para describirte? A veces lo simple funciona mejor que un párrafo largo.', '01-evento-grupo.jpg'),
  ('Bloquear o reportar a alguien que no respeta tus límites está para usarse sin dudarlo.', '02-terraza-acantilado.jpg'),
  ('¿Qué esperas encontrar aquí? Compañía, conversación, algo serio, algo casual... todo tiene su sitio.', '03-cena-playa.jpg')
) AS v(texto, imagen)
WHERE NOT EXISTS (SELECT 1 FROM contenido_editorial);

COMMIT;
