-- Estado de entrega de cada WhatsApp, devuelto por Meta (función whatsapp-estados).
-- NO aplicar con `supabase db push`: aplicar a mano en el SQL Editor / MCP.
ALTER TABLE public.whatsapp_envios
  ADD COLUMN IF NOT EXISTS wa_message_id text,
  ADD COLUMN IF NOT EXISTS entrega text CHECK (entrega IN ('sent', 'delivered', 'read', 'failed')),
  ADD COLUMN IF NOT EXISTS entrega_error text,
  ADD COLUMN IF NOT EXISTS entrega_at timestamptz;
CREATE UNIQUE INDEX IF NOT EXISTS whatsapp_envios_wa_id_idx ON public.whatsapp_envios (wa_message_id) WHERE wa_message_id IS NOT NULL;
