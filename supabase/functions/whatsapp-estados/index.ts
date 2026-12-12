// Webhook de Meta: anota en whatsapp_envios si cada aviso salió, se entregó,
// se leyó o falló. Sin JWT (lo llama Meta): cada aviso debe venir firmado con la
// clave secreta de la app (WHATSAPP_APP_SECRET). Sin ella no se acepta nada.
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { anterioresValidos, extraerEstados, firmaValida } from '../_shared/whatsappEstados.ts';

serve(async (req) => {
  // Alta del webhook: Meta manda el token de verificación y espera el reto de vuelta.
  if (req.method === 'GET') {
    const q = new URL(req.url).searchParams;
    const token = Deno.env.get('WHATSAPP_VERIFY_TOKEN');
    const ok = !!token && q.get('hub.mode') === 'subscribe' && q.get('hub.verify_token') === token;
    return new Response(ok ? q.get('hub.challenge') ?? '' : 'forbidden', { status: ok ? 200 : 403 });
  }

  const cuerpo = await req.text();
  if (!(await firmaValida(cuerpo, req.headers.get('x-hub-signature-256'), Deno.env.get('WHATSAPP_APP_SECRET')))) {
    return new Response('forbidden', { status: 403 });
  }
  let payload: unknown = null;
  try { payload = JSON.parse(cuerpo); } catch { /* cuerpo vacío o roto */ }
  const estados = extraerEstados(payload);
  if (estados.length) {
    const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    for (const s of estados) {
      const previos = anterioresValidos(s.entrega);
      const { error } = await db.from('whatsapp_envios')
        .update({ entrega: s.entrega, entrega_error: s.error, entrega_at: s.en })
        .eq('wa_message_id', s.id)
        .or(['entrega.is.null', ...previos.map((p) => `entrega.eq.${p}`)].join(','));
      if (error) console.warn('[whatsapp-estados]', error.message);
      if (s.entrega === 'failed') console.warn('[whatsapp-estados] fallo de entrega:', s.error);
    }
  }
  // Siempre 200: si no, Meta reintenta durante horas.
  return new Response('ok');
});
