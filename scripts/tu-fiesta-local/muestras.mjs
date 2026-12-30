// Fiestas de muestra con fotos y sesiones públicas de verdad (muestra.json, fuera del repo).
import fs from 'node:fs'; import path from 'node:path';
import { AQUI, dia, firmar, q, reserva, usuario } from './comun.mjs';
export const WEB = 'http://localhost:54480';
const M = JSON.parse(fs.readFileSync(path.join(AQUI, 'muestra.json')));
const OFERTA = {
  jonny: { precio_orientativo: 300, incluye: ['sonido'], professional_note: 'Comercial y reggaetón. La hora extra son 60 €' },
  Djjaf: { precio_orientativo: 340, incluye: ['sonido', 'luces'], professional_note: 'House y remember. Llevo también cabina y humo' },
  'Alvany Music': { precio_orientativo: 320, precio_total: false, precio_horas: null, professional_note: 'House, pop y pachanga' },
};
/** quien: nombres de la muestra u { nombre, perfil, oferta, rol }. */
export async function monta(quien = ['jonny', 'Djjaf', 'Alvany Music'], o = {}) {
  await q("update interruptores set activo=true where clave='tu_fiesta'");
  const c = await usuario({ nombre: 'Ana', particular: true, tel: o.tel ?? '611000009' });
  const pros = [], r = [];
  for (const [i, x] of quien.entries()) {
    const d = typeof x === 'string' ? { nombre: x, perfil: M[x], oferta: OFERTA[x] } : x;
    const p = await usuario({ nombre: d.nombre, rol: d.rol ?? 'dj', ...d.perfil });
    pros.push(p); r.push(await reserva(c, p, { disponible_at: new Date(Date.now() + i * 1000).toISOString(), ...d.oferta }));
  }
  const t = firmar(c.u, dia(17));
  return { c, pros, r, t, url: `${WEB}/mi-fiesta?t=${encodeURIComponent(t)}` };
}
