-- Supabase concede EXECUTE a anon por defecto en cada función nueva de public:
-- el REVOKE ... FROM PUBLIC de la migración anterior no lo quitaba.
REVOKE EXECUTE ON FUNCTION public.tablon_nuevos(timestamptz),
  public.tablon_publicar(text, text, text, text, text, date, time, text), public.tablon_alternar(uuid, text),
  public.tablon_moderar(uuid, text, text, text), public.tablon_pendientes() FROM anon;
