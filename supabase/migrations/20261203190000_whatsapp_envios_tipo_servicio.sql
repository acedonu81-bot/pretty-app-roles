-- WhatsApp "¿se hizo el servicio?" (3 dic 2026): el registro de envíos admite el tipo nuevo.
ALTER TABLE public.whatsapp_envios DROP CONSTRAINT IF EXISTS whatsapp_envios_tipo_check;
ALTER TABLE public.whatsapp_envios ADD CONSTRAINT whatsapp_envios_tipo_check
  CHECK (tipo IN ('mensaje', 'solicitud', 'recordatorio', 'servicio'));
