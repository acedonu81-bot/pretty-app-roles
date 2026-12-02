-- Avisos por WhatsApp solo para Premium (2 dic 2026).
-- NO aplicar con `supabase db push`: aplicar a mano en el SQL Editor / MCP.

-- Preferencias del propio usuario (la tabla ya tiene RLS "cada uno la suya").
ALTER TABLE public.alert_preferences
  ADD COLUMN IF NOT EXISTS whatsapp_activo boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS whatsapp_phone text,
  ADD COLUMN IF NOT EXISTS whatsapp_optin_at timestamptz;

-- Registro de envíos: alimenta el tope diario y deja rastro de errores de Meta.
CREATE TABLE IF NOT EXISTS public.whatsapp_envios (
  id bigserial PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tipo text NOT NULL CHECK (tipo IN ('mensaje', 'solicitud', 'recordatorio')),
  estado text NOT NULL CHECK (estado IN ('enviado', 'error')),
  detalle text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS whatsapp_envios_user_dia_idx ON public.whatsapp_envios (user_id, created_at DESC);

-- Solo la función de servidor (service_role) lee y escribe aquí.
ALTER TABLE public.whatsapp_envios ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.whatsapp_envios FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.whatsapp_envios TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.whatsapp_envios_id_seq TO service_role;
