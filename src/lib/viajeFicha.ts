// La foto y el nombre "viajan" de la tarjeta a la ficha pública, y vuelven a su sitio (22 dic 2026).
// Las tarjetas públicas son <a href="/p/..."> normales, que recargaban la web entera. Aquí se
// convierte ese clic en un cambio dentro de la app con la View Transitions API. Si el navegador
// no la tiene, o la persona pide menos movimiento, no se toca nada y el enlace va como siempre.
import './viajeFicha.css';

export interface PistaFicha { foto: string; nombre: string; dj: boolean }
/** `alto`: a qué altura de la pantalla estaba la foto (o la tarjeta del blog). Vale aunque la lista haya cambiado por encima. */
export interface Origen { alto: number; href: string; articulo?: boolean }
interface Transicion { finished: Promise<void>; ready: Promise<void> }
type DocConViaje = Document & { startViewTransition?: (cb: () => Promise<void>) => Transicion };

const FOTO = 'ficha-foto';
const NOMBRE = 'ficha-nombre';
const MAX_ORIGENES = 20;

let pista: PistaFicha | null = null;
let enCurso: Promise<void> | null = null;
const origenes = new Map<string, Origen>();

export const rutaActual = () => window.location.pathname + window.location.search;
export const esperarMs = (ms: number) => new Promise<void>(r => { window.setTimeout(r, ms); });

export const cargarFicha = () => import('@/pages/PublicProfile');
/** Lo que ya se sabe del profesional mientras llegan sus datos. Solo durante un viaje. */
export const pistaFicha = () => pista;
export const olvidarPista = () => { pista = null; };
/** Se resuelve cuando la animación acaba; null si no hay ninguna. */
export const viajeEnCurso = () => enCurso;

export function puedeViajar(): boolean {
  return typeof document !== 'undefined'
    && typeof (document as DocConViaje).startViewTransition === 'function'
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Con el navegador esperando la pantalla nueva no hay requestAnimationFrame: se mira cada 16 ms.
export async function esperarA<T>(buscar: () => T | null, tope: number): Promise<T | null> {
  const fin = performance.now() + tope;
  for (;;) {
    const r = buscar();
    if (r) return r;
    if (performance.now() > fin) return null;
    await esperarMs(16);
  }
}

export interface PiezasTarjeta { foto: HTMLElement; img: HTMLImageElement; nombre: string; nombreEl: HTMLElement | null }

/** Foto y nombre de la tarjeta a la que pertenece un enlace; null si no es una tarjeta con foto. */
export function piezasDeTarjeta(a: HTMLAnchorElement): PiezasTarjeta | null {
  const href = a.getAttribute('href');
  let img: HTMLImageElement | undefined;
  let nombreEl: HTMLElement | undefined;
  // Se sube desde el enlace hasta tener foto y nombre: en el directorio van en enlaces distintos.
  for (let raiz: HTMLElement | null = a, i = 0; raiz && i < 7 && !nombreEl; i++, raiz = raiz.parentElement) {
    // Si ya hay otra ficha dentro, nos hemos salido de la tarjeta.
    if ([...raiz.querySelectorAll('a[href^="/p/"]')].some(o => o.getAttribute('href') !== href)) break;
    // Solo la foto que está dentro de un enlace a la ficha: las portadas de sets y producciones, no.
    img ??= [...raiz.querySelectorAll<HTMLImageElement>('img:not(.f3d-recorte)')]
      .find(im => im.alt.trim() && im.closest('a')?.getAttribute('href') === href);
    const nombre = img?.alt.split(',')[0].trim();
    if (nombre) nombreEl = [...raiz.querySelectorAll<HTMLElement>('p,span,h2,h3')]
      .find(el => !el.closest('.f3d-hero') && el.textContent?.trim() === nombre);
  }
  if (!img) return null;
  return { foto: img.closest<HTMLElement>('.f3d-hero') ?? img, img, nombre: img.alt.split(',')[0].trim(), nombreEl: nombreEl ?? null };
}

export const enPantalla = (el: HTMLElement) => {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
};

export const radio = (el: Element | null) => (el ? getComputedStyle(el).borderTopLeftRadius : '') || '0px';
function radioDeTarjeta(foto: HTMLElement): string {
  for (let el: HTMLElement | null = foto, i = 0; el && i < 4; el = el.parentElement, i++) {
    const r = radio(el);
    if (r !== '0px') return r;
  }
  return '0px';
}

const nombrar = (p: PiezasTarjeta) => {
  p.foto.style.setProperty('view-transition-name', FOTO);
  p.nombreEl?.style.setProperty('view-transition-name', NOMBRE);
};
const desnombrar = (p: PiezasTarjeta) => {
  p.foto.style.removeProperty('view-transition-name');
  p.nombreEl?.style.removeProperty('view-transition-name');
};
const destino = () => document.querySelector<HTMLElement>('[data-viaje="foto"]');
export const irA = (y: number) => window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
export const recolocar = (el: HTMLElement, o: Origen) => irA(window.scrollY + el.getBoundingClientRect().top - o.alto);

export const origenDe = (ruta: string) => origenes.get(ruta);
/** Apunta desde dónde se sale de esta página, para volver al mismo punto. */
export function anotarOrigen(o: Origen) {
  origenes.delete(rutaActual());
  origenes.set(rutaActual(), o);
  if (origenes.size > MAX_ORIGENES) origenes.delete(origenes.keys().next().value!);
}

/** Reserva el viaje mientras se prepara (se descarga la página). `salir` devuelve false si al final no hay viaje. */
export function ocupar(salir: () => Promise<boolean>) {
  enCurso = salir().then(sale => { if (!sale) enCurso = null; });
}

export function lanzar(clase: string, cambio: () => Promise<void>, alAcabar: () => void) {
  const html = document.documentElement;
  html.classList.add('viaje', clase);
  const t = (document as DocConViaje).startViewTransition!(cambio);
  t.ready.catch(() => { /* sin animación: el cambio de página se hace igual */ });
  enCurso = t.finished.catch(() => undefined).then(() => {
    html.classList.remove('viaje', 'viaje-ida', 'viaje-vuelta', 'viaje-ficha', 'viaje-articulo-ida', 'viaje-articulo-vuelta');
    html.style.removeProperty('--viaje-r0');
    html.style.removeProperty('--viaje-r1');
    alAcabar();
    enCurso = null;
  });
}

/** Abre la ficha con la foto y el nombre viajando. Devuelve false si no puede (sigue el enlace normal). */
export function viajarAFicha(a: HTMLAnchorElement, navegar: (ruta: string) => void): boolean {
  if (enCurso || !puedeViajar()) return false;
  const p = piezasDeTarjeta(a);
  if (!p || !enPantalla(p.img) || !p.img.complete || !p.img.naturalWidth) return false;

  const ruta = a.pathname + a.search;
  const html = document.documentElement;
  anotarOrigen({ alto: p.foto.getBoundingClientRect().top, href: a.getAttribute('href')! });

  // La tarjeta puede decirlo (data-ficha-rol); si no, se adivina por la página. Si no acierta, solo cambia la cabecera al cargar.
  pista = { foto: p.img.currentSrc || p.img.src, nombre: p.nombre, dj: a.dataset.fichaRol === 'dj' || /(^|[-/])djs?([-/]|$)/.test(window.location.pathname) };
  html.style.setProperty('--viaje-r0', radioDeTarjeta(p.foto));

  ocupar(async () => {
    // El código de la ficha, antes de congelar la pantalla. Suele estar ya: se pide al tocar.
    const listo = await Promise.race([cargarFicha().then(() => true, () => false), esperarMs(1500).then(() => false)]);
    if (!listo) { pista = null; window.location.assign(ruta); return false; }
    nombrar(p);
    lanzar('viaje-ida', async () => {
      desnombrar(p);
      navegar(ruta);
      const foto = await esperarA(() => document.querySelector<HTMLElement>('[data-viaje-previa] [data-viaje="foto"]'), 900);
      irA(0);
      html.style.setProperty('--viaje-r1', radio(foto));
      // Aquí y no antes: de ficha a ficha habría dos fotos con el mismo nombre.
      html.classList.add('viaje-ficha');
      if (foto instanceof HTMLImageElement) await Promise.race([foto.decode().catch(() => undefined), esperarMs(200)]);
    }, () => undefined);
    return true;
  });
  return true;
}

const tarjetaDe = (o: Origen): PiezasTarjeta | null => {
  for (const a of document.querySelectorAll<HTMLAnchorElement>(`a[href="${CSS.escape(o.href)}"]`)) {
    const p = piezasDeTarjeta(a);
    if (p) return p;
  }
  return null;
};

/** Lo que hay que dejar a la misma altura al volver: la tarjeta del blog o la foto de la del profesional. */
export const elementoDe = (o: Origen): HTMLElement | null => (o.articulo
  ? document.querySelector<HTMLElement>(`a[data-articulo][href="${CSS.escape(o.href)}"]`)
  : tarjetaDe(o)?.foto ?? null);

/** Botón de volver de la ficha: la foto regresa a su tarjeta. */
export function volverDeFicha(atras: () => void) {
  const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
  if (enCurso || !puedeViajar() || !idx || !origenes.size) { atras(); return; }
  const antes = rutaActual();
  const html = document.documentElement;
  html.style.setProperty('--viaje-r0', radio(destino()));
  html.classList.add('viaje-ficha');
  let p: PiezasTarjeta | null = null;
  lanzar('viaje-vuelta', async () => {
    atras();
    await esperarA(() => rutaActual() !== antes, 500);
    html.classList.remove('viaje-ficha');
    const o = origenes.get(rutaActual());
    if (!o) return;
    p = await esperarA(() => tarjetaDe(o), 900);
    if (!p) return;
    recolocar(p.foto, o);
    html.style.setProperty('--viaje-r1', radioDeTarjeta(p.foto));
    if (enPantalla(p.foto)) nombrar(p);
  }, () => { if (p) desnombrar(p); });
}

/** Al volver con el botón del navegador: deja la lista por donde iba. Devuelve cómo cancelarlo. */
export function recuperarSitio(): () => void {
  const o = origenes.get(rutaActual());
  if (!o || enCurso) return () => undefined;
  let vivo = true;
  const parar = () => { vivo = false; };
  // Si la persona ya se está moviendo por la página, manda ella.
  const gestos = ['wheel', 'touchstart', 'keydown'] as const;
  gestos.forEach(g => window.addEventListener(g, parar, { passive: true, once: true }));
  void esperarA(() => (vivo ? elementoDe(o) : null), 2500).then(el => { if (vivo && el) recolocar(el, o); });
  return () => { parar(); gestos.forEach(g => window.removeEventListener(g, parar)); };
}
