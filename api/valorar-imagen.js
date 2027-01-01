// Imagen del enlace «Pide tu reseña»: el pase dorado con la foto del profesional. Sale en la
// vista previa de WhatsApp y en el correo de confirmar. El fondo y el marco son fijos
// (public/images/resenas); aquí solo se coloca la foto entre los dos, así no hacen falta fuentes.
import sharp from 'sharp';
import { ORIGEN, profesional } from './_valorar.js';

const TOPE = 8 * 1024 * 1024;
// Hueco del marco: 312×340 con 3 px de margen, girado 6 grados, con este centro en la imagen.
const HUECO = { ancho: 318, alto: 346, giro: 6, x: 931.9, y: 300.1 };
const piezas = {};

const bajar = async (url, ms = 6000) => {
  const r = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(ms) });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  if (Number(r.headers.get('content-length') ?? 0) > TOPE) throw new Error('foto demasiado grande');
  const b = Buffer.from(await r.arrayBuffer());
  if (b.length > TOPE) throw new Error('foto demasiado grande');
  return b;
};
const pieza = async n => (piezas[n] ??= await bajar(`${ORIGEN}/images/resenas/${n}`));

/** foto: los bytes de la foto o null. Devuelve un JPG de 1200×630. */
export async function componer(fondo, marco, foto) {
  const capas = [];
  if (foto) {
    const recta = await sharp(foto, { limitInputPixels: 60_000_000 }).rotate()
      .resize(HUECO.ancho, HUECO.alto, { fit: 'cover', position: 'attention' }).ensureAlpha().png().toBuffer();
    const { data, info } = await sharp(recta).rotate(HUECO.giro, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer({ resolveWithObject: true });
    capas.push({ input: data, left: Math.round(HUECO.x - info.width / 2), top: Math.round(HUECO.y - info.height / 2) });
  }
  return sharp(fondo).composite([...capas, { input: marco, left: 0, top: 0 }]).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
}

export default async function handler(req, res) {
  try {
    const pro = await profesional(req.query.p);
    const [fondo, marco, foto] = await Promise.all([pieza('fondo.jpg'), pieza('marco.png'),
      pro?.foto ? bajar(pro.foto).catch(() => null) : null]);
    const jpg = await componer(fondo, marco, foto ?? await pieza('sin-foto.jpg'));
    res.setHeader('Content-Type', 'image/jpeg');
    // Si no se pudo leer la foto, se reintenta pronto: no dejar un día la imagen sin ella.
    res.setHeader('Cache-Control', !pro?.foto || foto ? 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800' : 'public, max-age=60, s-maxage=60');
    res.status(200).send(jpg);
  } catch (e) {
    console.error('[valorar-imagen]', e);
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Location', `${ORIGEN}/og-image.jpg`);
    res.status(302).end();
  }
}
