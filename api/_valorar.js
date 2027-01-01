// A quién se valora en xpeak.es/valorar?p=…, para la vista previa del enlace (api/valorar.js) y su
// imagen (api/valorar-imagen.js). Con la clave pública: solo se ve lo que ya es público.
const URL_SB = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://ddrqhwravupjzysriblq.supabase.co';
const CLAVE = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY
  || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRkcnFod3JhdnVwanp5c3JpYmxxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ1NjkwMTIsImV4cCI6MjA5MDE0NTAxMn0.sHR3zuVWIj6Xw_UBI_kuQCcfEFS3oQWjs0dKUtr2Puk';
// Nunca de la cabecera Host: la manda quien visita.
export const ORIGEN = process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'https://xpeak.es';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const HOSTS = ['auth.xpeak.es', new URL(URL_SB).hostname];

/** Solo fotos del almacén público de XPEAK: el servidor no sale a buscar direcciones de otros. */
export function fotoPropia(u) {
  try {
    const x = new URL(u);
    return x.protocol === 'https:' && HOSTS.includes(x.hostname) && x.pathname.startsWith('/storage/v1/object/public/') ? x.href : null;
  } catch { return null; }
}

export async function profesional(p) {
  if (typeof p !== 'string' || !UUID.test(p)) return null;
  const r = await fetch(`${URL_SB}/rest/v1/profiles?select=display_name,photo_url,role&user_id=eq.${p}&validation_status=eq.approved&role=not.in.(empresario,pending)&order=is_primary.desc&limit=1`,
    { headers: { apikey: CLAVE, Authorization: `Bearer ${CLAVE}` }, signal: AbortSignal.timeout(4000) });
  if (!r.ok) throw new Error(`perfil ${r.status}`);
  const [d] = await r.json();
  return d ? { nombre: d.display_name?.trim() || 'un profesional', foto: fotoPropia(d.photo_url) } : null;
}
