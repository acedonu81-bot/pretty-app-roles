-- Resumen diario de altas al admin, 8:00 UTC (9:00 en Madrid en invierno).
-- Sustituye a los avisos sueltos por cada registro (ver send-email y
-- functions/admin-altas-resumen). Mismo patrón que xpeak-photo-missing-digest.
SELECT cron.schedule(
  'xpeak-admin-altas-resumen',
  '0 8 * * *',
  $$
    SELECT net.http_post(
      url     := 'https://ddrqhwravupjzysriblq.supabase.co/functions/v1/admin-altas-resumen',
      headers := jsonb_build_object(
        'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRkcnFod3JhdnVwanp5c3JpYmxxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ1NjkwMTIsImV4cCI6MjA5MDE0NTAxMn0.sHR3zuVWIj6Xw_UBI_kuQCcfEFS3oQWjs0dKUtr2Puk',
        'x-internal-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'send_email_internal_secret'), 'Content-Type', 'application/json'),
      body    := '{}'::jsonb
    );
  $$
);
