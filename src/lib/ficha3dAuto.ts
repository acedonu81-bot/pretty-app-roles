// Recorte automático para la ficha 3D (17 dic 2026). Se ejecuta en el navegador del propio DJ:
// su foto no sale de su ordenador. Modelo MODNet (Apache-2.0, retratos) alojado en /modelos y
// motor ONNX en /ort: nada se pide a terceros. La librería es pesada: SIEMPRE import() dinámico,
// dentro de crearRecorte (ver CLAUDE.md "Librerías pesadas").
//
// MODNet recorta bien un retrato de cerca y falla en escenas amplias (probado el 17 dic con la
// foto de un DJ pequeño en una sala: sale vacío), y deja a veces manchas sueltas. Por eso:
// 1) se queda solo con la mayor silueta y 2) si esa silueta es muy pequeña se rechaza la foto.

export const COBERTURA_MINIMA = 0.2;   // la persona debe ocupar al menos el 20 % del cuadro
export const LADO_MAX = 900;
// Umbral alto para decidir qué es "persona": las manchas suelen colgar de la silueta por zonas semitransparentes.
const UMBRAL = 200;

export type Silueta = { mantener: Uint8Array; cobertura: number; bbox: { x0: number; y0: number; x1: number; y1: number } | null };

/**
 * Del canal alfa (w×h) deja solo la mayor zona conectada (umbral alto), con un margen de `margen` px
 * para no comerse el borde suave. `cobertura` = área de esa zona / área total.
 */
export function mayorSilueta(alfa: ArrayLike<number>, w: number, h: number, margen = 4): Silueta {
  const n = w * h;
  const etiqueta = new Int32Array(n);
  let mejor = 0, mejorTam = 0, id = 0;
  const pila = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    if (alfa[i] < UMBRAL || etiqueta[i]) continue;
    id++;
    let tam = 0, sp = 0;
    pila[sp++] = i; etiqueta[i] = id;
    while (sp) {
      const p = pila[--sp]; tam++;
      const x = p % w, y = (p / w) | 0;
      if (x > 0 && !etiqueta[p - 1] && alfa[p - 1] >= UMBRAL) { etiqueta[p - 1] = id; pila[sp++] = p - 1; }
      if (x < w - 1 && !etiqueta[p + 1] && alfa[p + 1] >= UMBRAL) { etiqueta[p + 1] = id; pila[sp++] = p + 1; }
      if (y > 0 && !etiqueta[p - w] && alfa[p - w] >= UMBRAL) { etiqueta[p - w] = id; pila[sp++] = p - w; }
      if (y < h - 1 && !etiqueta[p + w] && alfa[p + w] >= UMBRAL) { etiqueta[p + w] = id; pila[sp++] = p + w; }
    }
    if (tam > mejorTam) { mejorTam = tam; mejor = id; }
  }
  const mantener = new Uint8Array(n);
  if (!mejor) return { mantener, cobertura: 0, bbox: null };
  // Dilatación separable (máximo en ventana) para conservar el borde suave alrededor de la silueta.
  const base = new Uint8Array(n);
  for (let i = 0; i < n; i++) base[i] = etiqueta[i] === mejor ? 1 : 0;
  const tmp = new Uint8Array(n);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let v = 0;
    for (let k = Math.max(0, x - margen); k <= Math.min(w - 1, x + margen) && !v; k++) v = base[y * w + k];
    tmp[y * w + x] = v;
  }
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let v = 0;
    for (let k = Math.max(0, y - margen); k <= Math.min(h - 1, y + margen) && !v; k++) v = tmp[k * w + x];
    if (v) { mantener[y * w + x] = 1; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  return { mantener, cobertura: mejorTam / n, bbox: { x0, y0, x1, y1 } };
}

export type Progreso = (texto: string) => void;

function cargarImagen(url: string): Promise<HTMLImageElement> {
  return new Promise((ok, ko) => {
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => ok(im);
    im.onerror = () => ko(new Error('No se pudo abrir tu foto.'));
    im.src = url;
  });
}

/**
 * Recorta a la persona de la foto. Devuelve un webp con fondo transparente, o lanza un Error con
 * un texto para el DJ si la foto no sirve (la persona sale muy pequeña o no se encuentra).
 */
export async function crearRecorte(fotoUrl: string, progreso?: Progreso): Promise<Blob> {
  progreso?.('Abriendo tu foto…');
  const im = await cargarImagen(fotoUrl);
  const esc = Math.min(1, LADO_MAX / Math.max(im.naturalWidth, im.naturalHeight));
  const w = Math.round(im.naturalWidth * esc), h = Math.round(im.naturalHeight * esc);
  const lienzo = document.createElement('canvas');
  lienzo.width = w; lienzo.height = h;
  const ctx = lienzo.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(im, 0, 0, w, h);
  const entrada = ctx.getImageData(0, 0, w, h);

  progreso?.('Preparando el recorte (la primera vez tarda unos segundos)…');
  const { pipeline, env, RawImage } = await import('@huggingface/transformers');
  env.allowRemoteModels = false;
  env.allowLocalModels = true;
  env.localModelPath = '/modelos/';
  // El motor ONNX sale de nuestra web (Vite lo empaqueta con hash), no de un CDN de terceros.
  const wasm = new URL('../../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.asyncify.wasm', import.meta.url).href;
  const mjs = new URL('../../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.asyncify.mjs', import.meta.url).href;
  // Sin la caché de archivos del motor: con ella la librería convierte el .mjs en un blob: y la CSP de la web lo bloquea.
  env.useWasmCache = false;
  env.backends.onnx.wasm!.wasmPaths = { wasm, mjs } as any;
  env.backends.onnx.wasm!.numThreads = 1; // sin aislamiento de origen no hay hilos compartidos
  const segmentador = await pipeline('background-removal', 'Xenova/modnet', { dtype: 'q8', device: 'wasm' });

  progreso?.('Recortándote…');
  const salida: any = await segmentador(new RawImage(entrada.data, w, h, 4));
  const img: any = Array.isArray(salida) ? salida[0] : salida;
  if (!img?.data) throw new Error('No se pudo recortar la foto.');
  const rgba = new Uint8ClampedArray(img.data);
  const canales = img.channels === 4 ? 4 : 0;
  if (!canales) throw new Error('No se pudo recortar la foto.');
  const alfa = new Uint8Array(img.width * img.height);
  for (let i = 0; i < alfa.length; i++) alfa[i] = rgba[i * 4 + 3];

  const { mantener, cobertura, bbox } = mayorSilueta(alfa, img.width, img.height);
  if (!bbox || cobertura < COBERTURA_MINIMA) {
    throw new Error('Con esta foto no sale bien: sales muy pequeño. Sube una foto de cerca, de medio cuerpo, con la cara visible y mejor si el fondo es claro.');
  }
  for (let i = 0; i < alfa.length; i++) if (!mantener[i]) rgba[i * 4 + 3] = 0;

  const ancho = bbox.x1 - bbox.x0 + 1, alto = bbox.y1 - bbox.y0 + 1;
  const origen = document.createElement('canvas');
  origen.width = img.width; origen.height = img.height;
  origen.getContext('2d')!.putImageData(new ImageData(rgba, img.width, img.height), 0, 0);
  const final = document.createElement('canvas');
  final.width = ancho; final.height = alto;
  final.getContext('2d')!.drawImage(origen, bbox.x0, bbox.y0, ancho, alto, 0, 0, ancho, alto);
  return await new Promise<Blob>((ok, ko) => final.toBlob(b => (b ? ok(b) : ko(new Error('No se pudo guardar el recorte.'))), 'image/webp', 0.85));
}
