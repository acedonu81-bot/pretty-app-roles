// Devuelve la comunidad autónoma desde la que se pide la página, sin guardar
// ni devolver la IP. Vercel pone la ubicación en las cabeceras de cada
// petición a una función; las páginas estáticas no las reciben.
//
// 30 nov 2026: también devuelve `visitante`, una huella que cambia cada día:
// sha256(sal secreta + fecha + IP + navegador), recortada a 16 caracteres.
// La IP no se guarda ni se devuelve; con la huella el panel cuenta como una
// sola persona las varias pestañas del mismo aparato. Sin VISITANTE_SAL no se
// calcula (null) y cada pestaña sigue contando aparte.
//
// 1 ene 2027: `servidor` es true si la IP es de un proveedor de servidores
// (Alibaba, Tencent, Amazon…): son robots que se presentan como un Chrome normal.
import { createHash } from 'node:crypto';
import { esIpDeServidor } from './_redes-servidores.js';

// Códigos de provincia (ISO 3166-2:ES) y de comunidad -> nombre de comunidad.
const REGIONES = {
  // Andalucía
  AN: 'Andalucía', AL: 'Andalucía', CA: 'Andalucía', CO: 'Andalucía', GR: 'Andalucía',
  H: 'Andalucía', J: 'Andalucía', MA: 'Andalucía', SE: 'Andalucía',
  // Aragón
  AR: 'Aragón', HU: 'Aragón', TE: 'Aragón', Z: 'Aragón',
  // Asturias
  AS: 'Asturias', O: 'Asturias',
  // Baleares
  IB: 'Baleares', PM: 'Baleares',
  // Canarias
  CN: 'Canarias', GC: 'Canarias', TF: 'Canarias',
  // Cantabria
  CB: 'Cantabria', S: 'Cantabria',
  // Castilla y León
  CL: 'Castilla y León', AV: 'Castilla y León', BU: 'Castilla y León', LE: 'Castilla y León',
  P: 'Castilla y León', SA: 'Castilla y León', SG: 'Castilla y León', SO: 'Castilla y León',
  VA: 'Castilla y León', ZA: 'Castilla y León',
  // Castilla-La Mancha
  CM: 'Castilla-La Mancha', AB: 'Castilla-La Mancha', CR: 'Castilla-La Mancha',
  CU: 'Castilla-La Mancha', GU: 'Castilla-La Mancha', TO: 'Castilla-La Mancha',
  // Cataluña
  CT: 'Cataluña', B: 'Cataluña', GI: 'Cataluña', L: 'Cataluña', T: 'Cataluña',
  // Comunidad Valenciana
  VC: 'Comunidad Valenciana', A: 'Comunidad Valenciana', CS: 'Comunidad Valenciana', V: 'Comunidad Valenciana',
  // Extremadura
  EX: 'Extremadura', BA: 'Extremadura', CC: 'Extremadura',
  // Galicia
  GA: 'Galicia', C: 'Galicia', LU: 'Galicia', OR: 'Galicia', PO: 'Galicia',
  // La Rioja
  RI: 'La Rioja', LO: 'La Rioja',
  // Madrid
  MD: 'Madrid', M: 'Madrid',
  // Murcia
  MC: 'Murcia', MU: 'Murcia',
  // Navarra
  NC: 'Navarra', NA: 'Navarra',
  // País Vasco
  PV: 'País Vasco', BI: 'País Vasco', SS: 'País Vasco', VI: 'País Vasco',
  // Ciudades autónomas
  CE: 'Ceuta', ML: 'Melilla',
};

export default function handler(req, res) {
  const pais = String(req.headers['x-vercel-ip-country'] || '').toUpperCase();
  const codigo = String(req.headers['x-vercel-ip-country-region'] || '').toUpperCase();

  let region = null;
  if (pais && pais !== 'ES') region = 'Fuera de España';
  else if (pais === 'ES') region = REGIONES[codigo] || 'España (sin dato)';

  let visitante = null;
  const sal = process.env.VISITANTE_SAL;
  // IP puesta por Vercel (sobrescribe la que mande el navegador); x-forwarded-for solo de respaldo.
  const ip = String(req.headers['x-real-ip'] || req.headers['x-vercel-forwarded-for'] || req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  if (sal && ip) {
    const dia = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(new Date());
    const ua = String(req.headers['user-agent'] || '');
    visitante = createHash('sha256').update(`${sal}|${dia}|${ip}|${ua}`).digest('hex').slice(0, 16);
  }

  // Desde España cuenta siempre: hay gente que sale por la VPN de Google o por redes de
  // Amazon (un Android y un iPhone que venía de Instagram, el 28 dic 2026).
  const servidor = pais !== 'ES' && esIpDeServidor(ip);

  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ region, visitante, servidor });
}
