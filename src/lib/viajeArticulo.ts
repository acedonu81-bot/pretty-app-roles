// La tarjeta del blog se abre hasta ser el artículo, y al volver se cierra en su sitio (23 dic 2026).
// Las tarjetas del blog no llevan foto, así que lo que viaja es el título (hasta el h1) y la propia
// tarjeta, que crece como una hoja en blanco desde donde está hasta llenar la pantalla. Mismas reglas que las fichas (viajeFicha.ts): si el navegador
// no puede, o la persona pide menos movimiento, el enlace va como siempre.
// Para que una tarjeta lo tenga: data-articulo en el <a> y data-articulo-titulo en su título.
import { cargarRuta } from './rutas';
import {
  anotarOrigen, elementoDe, enPantalla, esperarA, esperarMs, irA, lanzar, ocupar, origenDe, puedeViajar, radio,
  recolocar, rutaActual, viajeEnCurso,
} from './viajeFicha';

const TITULO = 'articulo-titulo';
const HOJA = 'articulo-hoja';
/** Artículo → página desde la que se abrió. */
const vieneDe = new Map<string, string>();

const nombrar = (el: HTMLElement | null) => {
  if (!el) return;
  el.style.setProperty('view-transition-name', TITULO);
  // Ajustado al texto, para que crezca con la letra y no con el hueco de la derecha.
  if (getComputedStyle(el).textAlign !== 'center') el.style.setProperty('width', 'fit-content');
};
const desnombrar = (el: HTMLElement | null) => {
  el?.style.removeProperty('view-transition-name');
  el?.style.removeProperty('width');
};
const visible = (el: HTMLElement | null) => (el && enPantalla(el) ? el : null);
/** El titular solo viaja si se ve entero: cortado por abajo, el título se saldría de la hoja. */
const titularEntero = (h: HTMLElement | null) => {
  const r = h?.getBoundingClientRect();
  return r && r.height > 0 && r.top >= 0 && r.bottom <= window.innerHeight ? h : null;
};
const tituloDe = (a: HTMLElement) => visible(a.querySelector<HTMLElement>('[data-articulo-titulo]'));

const nombrarHoja = (a: HTMLElement) => {
  a.style.setProperty('view-transition-name', HOJA);
  return () => { a.style.removeProperty('view-transition-name'); };
};
/** La tarjeta ya abierta: una capa transparente del tamaño de la pantalla que solo sirve para medir. */
function ponerHojaAbierta() {
  const hoja = document.createElement('div');
  hoja.setAttribute('aria-hidden', 'true');
  hoja.style.cssText = `position:fixed;inset:0;pointer-events:none;view-transition-name:${HOJA}`;
  document.body.append(hoja);
  return () => hoja.remove();
}
const esquinas = (de: string, a: string) => {
  const { style } = document.documentElement;
  style.setProperty('--viaje-r0', de);
  style.setProperty('--viaje-r1', a);
};

/** Abre el artículo desde su tarjeta. Devuelve false si no puede (sigue el enlace normal). */
export function viajarAArticulo(a: HTMLAnchorElement, navegar: (ruta: string) => void): boolean {
  const ruta = a.pathname + a.search;
  if (viajeEnCurso() || !puedeViajar() || ruta === rutaActual() || !enPantalla(a)) return false;
  const carga = cargarRuta(a.pathname);
  if (!carga) return false;

  anotarOrigen({ alto: a.getBoundingClientRect().top, href: a.getAttribute('href')!, articulo: true });
  vieneDe.set(ruta, rutaActual());
  a.dataset.abriendo = '';

  ocupar(async () => {
    const listo = await Promise.race([carga.then(() => true, () => false), esperarMs(1500).then(() => false)]);
    delete a.dataset.abriendo;
    if (!listo) { window.location.assign(ruta); return false; }
    const titulo = tituloDe(a);
    const antes = document.querySelector('h1');
    const textoAntes = antes?.textContent;
    let h1: HTMLElement | null = null;
    let quitarHoja = nombrarHoja(a);
    esquinas(radio(a), '0px');
    nombrar(titulo);
    lanzar('viaje-articulo-ida', async () => {
      quitarHoja();
      desnombrar(titulo);
      navegar(ruta);
      // Hasta que React pinta el artículo sigue estando la página de antes, con su h1.
      const nuevo = await esperarA(() => {
        const h = document.querySelector('h1');
        return h && (h !== antes || h.textContent !== textoAntes) ? h : null;
      }, 900);
      irA(0);
      quitarHoja = ponerHojaAbierta();
      if (titulo) nombrar(h1 = titularEntero(nuevo));
    }, () => { desnombrar(h1); quitarHoja(); });
    return true;
  });
  return true;
}

/** ¿Se llegó a este artículo tocando una tarjeta de esa página? */
export const seAbrioDesde = (pagina: string) => vieneDe.get(rutaActual())?.split('?')[0] === pagina;

/** Vuelve atrás cerrando el artículo en su tarjeta. Devuelve false si no se llegó desde una. */
export function volverDeArticulo(atras: () => void): boolean {
  const aqui = rutaActual();
  const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
  if (viajeEnCurso() || !puedeViajar() || !idx || !vieneDe.has(aqui)) return false;
  const h1 = titularEntero(document.querySelector('h1'));
  let titulo: HTMLElement | null = null;
  let quitarHoja = ponerHojaAbierta();
  nombrar(h1);
  lanzar('viaje-articulo-vuelta', async () => {
    quitarHoja();
    desnombrar(h1);
    atras();
    await esperarA(() => rutaActual() !== aqui, 500);
    const o = origenDe(rutaActual());
    const a = o?.articulo ? await esperarA(() => elementoDe(o), 900) : null;
    // Sin tarjeta a la que volver, un fundido y ya.
    if (!o || !a) { document.documentElement.classList.remove('viaje-articulo-vuelta'); return; }
    recolocar(a, o);
    esquinas('0px', radio(a));
    quitarHoja = nombrarHoja(a);
    if (h1) nombrar(titulo = tituloDe(a));
  }, () => { desnombrar(titulo); quitarHoja(); });
  return true;
}
