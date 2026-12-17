-- Ficha 3D automática (17 dic 2026): el DJ Premium crea su propio recorte en el navegador
-- (src/components/dashboard/Ficha3dPropia.tsx) y lo confirma antes de activarlo.
-- ficha3d_url:  recorte en webp, en su carpeta de audio-sessions.
-- ficha3d_foto: la foto de perfil de la que sale; si el DJ cambia de foto deja de usarse.
-- Sin las dos = sin efecto propio. Las políticas de profiles (dueño o admin) ya cubren la escritura.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS ficha3d_url  text,
  ADD COLUMN IF NOT EXISTS ficha3d_foto text;
