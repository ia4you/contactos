-- Borrado lógico de clubs para el panel de administración.
-- Reutiliza la tabla existente: foto1 = imagen, web = enlace externo, activo se mantiene.
ALTER TABLE clubs ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
