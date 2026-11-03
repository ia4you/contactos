-- Relatos: textos largos (hasta 10.000 caracteres) con imagen opcional.
-- Reutilizan `publicaciones` (likes y comentarios ya cuelgan de ella).
-- Ejecutar ANTES de desplegar el código: el INSERT con tipo='relato' falla con el CHECK actual.
BEGIN;
ALTER TABLE publicaciones DROP CONSTRAINT IF EXISTS publicaciones_tipo_check;
ALTER TABLE publicaciones ADD CONSTRAINT publicaciones_tipo_check CHECK (tipo IN ('foto','texto','relato'));
ALTER TABLE publicaciones ADD COLUMN IF NOT EXISTS imagen text; -- webp en /uploads/relatos/, fuera de `photos`
CREATE INDEX IF NOT EXISTS ix_publicaciones_relatos
  ON publicaciones (created_at DESC) WHERE tipo = 'relato' AND deleted_at IS NULL;
COMMIT;
