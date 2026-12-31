// Webhook de Meta: anota en whatsapp_envios si cada aviso salió, se entregó,
// se leyó o falló. Y lo que la gente contesta va al chat de XPEAK EVENTOS y a
// info@xpeak.es (31 dic 2026: antes se perdía). Sin JWT (lo llama Meta): cada aviso debe venir firmado con la
// clave secreta de la app (WHATSAPP_APP_SECRET). Sin ella no se acepta nada.
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { anterioresValidos, extraerEstados, extraerRespuestas, firmaValida } from '../_shared/whatsappEstados.ts';
import { recibirRespuesta } from '../_shared/whatsappRespuestas.ts';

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
  const respuestas = extraerRespuestas(payload);
  if (respuestas.length) {
    const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    let vistas = true;
    for (const r of respuestas) vistas = await recibirRespuesta(db, r, correoInterno) && vistas;
    // Aquí sí interesa que Meta lo repita: es la única copia de lo que ha escrito.
    if (!vistas) return new Response('reintentar', { status: 500 });
  }
  // Siempre 200: si no, Meta reintenta durante horas.
  return new Response('ok');
});

async function correoInterno(data: Record<string, unknown>): Promise<boolean> {
  const res = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/send-email`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`,
      'x-internal-secret': Deno.env.get('INTERNAL_SECRET') ?? '',
    },
    body: JSON.stringify({ type: 'particular_mensaje', data }),
  });
  if (!res.ok) console.error('[whatsapp-estados] correo:', (await res.text()).slice(0, 300));
  return res.ok;
}
