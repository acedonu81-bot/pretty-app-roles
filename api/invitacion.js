// /i/<codigo>: la invitación con su vista previa para WhatsApp. El título y el día salen de la
// función pública; el lugar y la lista no pasan por aquí. Nada se guarda en caché ni se indexa.
const URL_SB = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://ddrqhwravupjzysriblq.supabase.co';
const CLAVE = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY || '';
const PLANTILLAS = ['espejos', 'hinchable', 'eclipse', 'bodegon', 'papel', 'gala', 'cabina', 'globos', 'cartel', 'verbena', 'tarta', 'piscina', 'embarque', 'marquesina', 'arcade'];
// Nunca de la cabecera Host: la manda quien visita, y la página se guarda en memoria para todos.
const ORIGEN = process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'https://xpeak.es';

let pagina = null; // el HTML no cambia dentro de un mismo despliegue

export const escapar = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function ponerVista(html, vista, origen) {
  if (!vista || !PLANTILLAS.includes(vista.plantilla)) return html;
  const titulo = escapar(vista.titulo), dia = escapar(vista.dia);
  // Con función: un «$&» en el nombre no se interpreta como patrón.
  return html
    .replace(/<title>[^<]*<\/title>/, () => `<title>${titulo}</title>`)
    .replace('<!--vista-->', () => [
      '<meta property="og:type" content="website">',
      `<meta property="og:title" content="${titulo}">`,
      `<meta property="og:description" content="${dia}. Ábrela y di si vienes.">`,
      `<meta property="og:image" content="${origen}/images/invitaciones/${vista.plantilla}.jpg">`,
      '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">',
      '<meta name="twitter:card" content="summary_large_image">',
    ].join(''));
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  const codigo = String(req.query.codigo ?? '');
  const [html, vista] = await Promise.all([
    pagina ?? fetch(`${ORIGEN}/invitacion.html`, { redirect: 'error', signal: AbortSignal.timeout(8000) }).then(r => (r.ok ? r.text() : null)).catch(() => null),
    /^[A-Za-z0-9_-]{22}$/.test(codigo)
      ? fetch(`${URL_SB}/functions/v1/invitacion-publica`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CLAVE },
        body: JSON.stringify({ accion: 'vista', codigo }), signal: AbortSignal.timeout(4000),
      }).then(r => (r.ok ? r.json() : null)).catch(() => null)
      : null,
  ]);
  if (!html || !html.includes('<!--vista-->')) {
    res.status(502).send('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Invitación</title><p style="font:18px sans-serif;padding:24px">No se ha podido abrir. Prueba otra vez en un momento.</p>');
    return;
  }
  pagina = html;
  res.status(200).send(ponerVista(html, vista, ORIGEN));
}
