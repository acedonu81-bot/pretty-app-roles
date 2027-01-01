// Reseñas aprobadas para la portada, siempre al día (20 dic 2026). Antes salían de
// /home-data.json, que se escribe al desplegar: una reseña aprobada no aparecía hasta el
// siguiente deploy. Ahora la CDN guarda la respuesta 5 minutos (la visita sin sesión no
// toca Supabase en cada carga) y la renueva sola, así que una reseña aprobada sale en la
// portada en unos minutos sin tocar nada. Solo lee reseñas aprobadas con la clave pública.
const URL_SB = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://ddrqhwravupjzysriblq.supabase.co';
const CLAVE = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY
  || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRkcnFod3JhdnVwanp5c3JpYmxxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ1NjkwMTIsImV4cCI6MjA5MDE0NTAxMn0.sHR3zuVWIj6Xw_UBI_kuQCcfEFS3oQWjs0dKUtr2Puk';

export default async function handler(req, res) {
  try {
    const r = await fetch(
      `${URL_SB}/rest/v1/reviews?select=id,reviewer_name,reviewer_role,reviewer_avatar,comment,rating,event_type,event_date,origen&approved=eq.true&comment=not.is.null&order=created_at.desc&limit=30`,
      { headers: { apikey: CLAVE, Authorization: `Bearer ${CLAVE}` }, signal: AbortSignal.timeout(8000) },
    );
    if (!r.ok) throw new Error(String(r.status));
    const reviews = await r.json();
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
    res.status(200).json({ reviews });
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ reviews: null });
  }
}
