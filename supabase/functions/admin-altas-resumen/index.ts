import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { esLlamadaInterna, noAutorizado } from '../_shared/soloInterno.ts';
import { isDemoAccount } from './isDemoAccount.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Resumen diario de altas para el admin (29 nov 2026). Sustituye a los avisos
// sueltos empresario_registered / profesional_registered, que salían uno por
// registro (hasta 94 en un día) y hacían volumen inútil en el buzón remitente.
// Si no hay altas en las últimas 24 h no se manda nada.
serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (!esLlamadaInterna(req)) return noAutorizado();

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const admin = createClient(supabaseUrl, serviceKey);

  const desde = new Date(Date.now() - 24 * 3600_000).toISOString();
  const { data: profiles, error } = await admin
    .from('profiles')
    .select('user_id, display_name, role, zone, created_at')
    .eq('is_seed', false)
    .gte('created_at', desde)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('[admin-altas-resumen] fetch error', error);
    return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: corsHeaders });
  }

  const altas: { name: string; email: string; role: string; zone: string }[] = [];
  for (const p of profiles ?? []) {
    const { data } = await admin.auth.admin.getUserById(p.user_id);
    const email = data?.user?.email ?? '';
    if (!email || isDemoAccount(email)) continue;
    altas.push({ name: p.display_name ?? 'Sin nombre', email, role: p.role ?? 'pending', zone: p.zone ?? '' });
  }

  if (altas.length === 0) {
    return new Response(JSON.stringify({ sent: false, altas: 0 }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }

  const res = await fetch(`${supabaseUrl}/functions/v1/send-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${serviceKey}`, 'x-internal-secret': Deno.env.get('INTERNAL_SECRET') ?? '' },
    body: JSON.stringify({ type: 'admin_altas_resumen', data: { altas } }),
  });
  if (!res.ok) {
    const txt = await res.text();
    console.error('[admin-altas-resumen] send failed', txt);
    return new Response(JSON.stringify({ error: txt }), { status: 500, headers: corsHeaders });
  }

  return new Response(JSON.stringify({ sent: true, altas: altas.length }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
});
