// /valorar?p=<profesional>: la misma página de siempre, con su vista previa para WhatsApp. Si algo
// falla se sirve tal cual: la reseña se puede dejar igual.
import { ORIGEN, profesional } from './_valorar.js';
import { escapar } from './invitacion.js';

let pagina = null; // el HTML no cambia dentro de un mismo despliegue

export function ponerVista(html, pro, p, origen) {
  if (!pro) return html;
  const titulo = escapar(`¿Qué tal con ${pro.nombre}?`), texto = 'Déjale tu reseña en XPEAK. Tu opinión ayuda a otros a elegir.';
  const valor = { robots: 'noindex', 'og:title': titulo, 'twitter:title': titulo, 'og:description': texto, 'twitter:description': texto, description: texto,
    'og:image': `${origen}/api/valorar-imagen?p=${p}`, 'twitter:image': `${origen}/api/valorar-imagen?p=${p}`, 'og:image:alt': titulo, 'og:url': `${origen}/valorar?p=${p}` };
  return html
    .replace(/<title>[^<]*<\/title>/, () => `<title>${titulo}</title>`)
    .replace(/<meta (name|property)="([^"]+)" content="[^"]*"/g, (todo, tipo, clave) => (valor[clave] ? `<meta ${tipo}="${clave}" content="${valor[clave]}"` : todo));
}

export default async function handler(req, res) {
  const p = String(req.query.p ?? '');
  res.setHeader('X-Robots-Tag', 'noindex');
  const [html, pro] = await Promise.all([
    pagina ?? fetch(`${ORIGEN}/valorar/index.html`, { redirect: 'error', signal: AbortSignal.timeout(8000) }).then(r => (r.ok ? r.text() : null)).catch(() => null),
    profesional(p).catch(() => null),
  ]);
  if (!html?.includes('id="root"')) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Location', `/valorar/index.html?p=${encodeURIComponent(p)}`);
    res.status(302).end();
    return;
  }
  pagina = html;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', pro ? 'public, max-age=0, s-maxage=600, stale-while-revalidate=3600' : 'no-store');
  res.status(200).send(ponerVista(html, pro, p, ORIGEN));
}
