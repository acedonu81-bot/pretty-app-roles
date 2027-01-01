/**
 * Post-build: escribe dist/home-data.json con los datos que la portada pedía
 * a Supabase en CADA visita (reseñas aprobadas, perfiles nuevos por rol,
 * recuentos por rol). Así una visita sin sesión no toca la base: lo sirve la
 * CDN. Si Supabase falla en el build no se escribe nada y la portada cae a las
 * consultas en vivo (Landing.tsx). Se refresca en cada deploy.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

function readEnv() {
  const out = {};
  for (const f of ['.env', '.env.production']) {
    const p = path.join(ROOT, f);
    if (!fs.existsSync(p)) continue;
    for (const line of fs.readFileSync(p, 'utf-8').split('\n')) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (m) out[m[1]] ??= m[2].replace(/^["']|["']$/g, '').trim();
    }
  }
  return out;
}

async function sbFetch(url, key, query) {
  const res = await fetch(`${url}/rest/v1/${query}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`${res.status} ${query}`);
  return res.json();
}

const env = readEnv();
const url = env.SUPABASE_URL || env.VITE_SUPABASE_URL;
const key = env.SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key || !fs.existsSync(DIST)) {
  console.log('  → home-data omitido (sin credenciales o sin dist)');
  process.exit(0);
}

// La portada solo necesita saber si hay bio, sesiones o fotos, no su contenido: sin esto el archivo pesa de más.
const ligero = p => ({
  ...p,
  bio: p.bio?.trim() ? '1' : null,
  audio_embed_url: p.audio_embed_url?.trim() ? '1' : null,
  audio_session_urls: p.audio_session_urls?.length ? ['1'] : [],
  portfolio_urls: p.portfolio_urls?.length ? ['1'] : [],
});

try {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const [reviews, recent, roles, djs] = await Promise.all([
    sbFetch(url, key, 'reviews?select=id,reviewer_name,reviewer_role,reviewer_avatar,comment,rating,event_type,event_date,origen&approved=eq.true&comment=not.is.null&order=created_at.desc&limit=30'),
    sbFetch(url, key, `profiles?select=role,display_name,created_at&created_at=gte.${encodeURIComponent(since)}`),
    sbFetch(url, key, 'profiles?select=role&role=not.in.(empresario,pending)&limit=100000'),
    // Fila de DJs de la portada: mismos campos y filtros que src/lib/djsPortada.ts y FilaDjsPortada.tsx.
    // Si falla, la portada los pide en vivo; no debe tumbar el resto del archivo.
    sbFetch(url, key, 'profiles?select=user_id,display_name,role,zone,photo_url,bio,audio_embed_url,audio_session_urls,portfolio_urls,is_verified,score,hourly_rate,subscription_tier&role=eq.dj&photo_url=not.is.null&directorio_ok=is.true&or=(is_public.is.null,is_public.eq.true)&is_seed=not.is.true&experience_level=is.null&order=score.desc&limit=150').catch(() => null),
  ]);
  const freshRoles = {};
  for (const r of recent) {
    if (!r.role || !r.display_name || r.display_name.trim().length < 2) continue;
    if (!freshRoles[r.role] || r.created_at > freshRoles[r.role]) freshRoles[r.role] = r.created_at;
  }
  const roleCounts = {};
  for (const r of roles) if (r.role) roleCounts[r.role] = (roleCounts[r.role] ?? 0) + 1;
  fs.writeFileSync(path.join(DIST, 'home-data.json'), JSON.stringify({ reviews, freshRoles, roleCounts, ...(djs ? { djs: djs.map(ligero) } : {}) }));
  console.log(`  → home-data.json: ${reviews.length} reseñas, ${Object.keys(freshRoles).length} roles nuevos, ${roles.length} perfiles, ${djs?.length ?? 0} DJs`);
} catch (e) {
  console.log(`  → home-data omitido (${e.message}); la portada usará consultas en vivo`);
}
