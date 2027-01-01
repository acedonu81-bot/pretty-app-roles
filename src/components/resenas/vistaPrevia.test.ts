import { describe, expect, it } from 'vitest';
import vercel from '../../../vercel.json';
import { ponerVista } from '../../../api/valorar.js';
import { fotoPropia, profesional } from '../../../api/_valorar.js';

const html = '<title>XPEAK</title><meta property="og:title" content="a" /><meta property="og:image" content="b" /><meta name="robots" content="index, follow" />';

describe('vista previa del enlace de reseña', () => {
  it('la ruta va antes de los archivos fijos: si no, gana valorar/index.html', () => {
    const rutas = vercel.routes as { handle?: string; dest?: string }[];
    const ruta = rutas.findIndex(r => r.dest === '/api/valorar');
    expect(ruta).toBeGreaterThan(-1);
    expect(ruta).toBeLessThan(rutas.findIndex(r => r.handle === 'filesystem'));
  });
  it('pone el nombre escapado, la imagen y noindex', () => {
    const s = ponerVista(html, { nombre: 'DJ "$&" <b>' }, 'uid', 'https://xpeak.es');
    expect(s).toContain('content="¿Qué tal con DJ &quot;$&amp;&quot; &lt;b&gt;?"');
    expect(s).toContain('content="https://xpeak.es/api/valorar-imagen?p=uid"');
    expect(s).toContain('<meta name="robots" content="noindex"');
  });
  it('sin profesional, la página va tal cual', () => expect(ponerVista(html, null, 'x', '')).toBe(html));
  it('solo baja fotos del almacén de XPEAK', () => {
    expect(fotoPropia('https://auth.xpeak.es/storage/v1/object/public/avatars/a.jpg')).toBeTruthy();
    for (const u of ['https://otro.test/storage/v1/object/public/a.jpg', 'http://auth.xpeak.es/storage/v1/object/public/a.jpg', 'https://auth.xpeak.es/rest/v1/profiles', 'nada', null]) expect(fotoPropia(u)).toBeNull();
  });
  it('no consulta nada con un identificador raro', async () => expect(await profesional('x&select=*')).toBeNull());
});
