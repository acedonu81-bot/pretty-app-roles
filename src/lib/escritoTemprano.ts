/**
 * Lo escrito antes de que cargue la app (31 dic 2026). En 22 páginas de DJ el formulario llega ya pintado, pero
 * React lo sustituye por el suyo entre 1 y 4 s después y se borraba todo lo escrito. El script de index.html
 * apunta en `window.__escrito`, en orden, lo que pasa en el formulario de la copia (`data-temprano`); el de React
 * lo repite aquí al montarse y lo sigue recibiendo mientras la copia esté a la vista. Solo vive en la página:
 * no se guarda ni se manda a ningún sitio.
 */
type Recibe = (campo: string, valor: string) => void;
declare global {
  interface Window { __escrito?: [string, string][]; __alEscribir?: Recibe }
}

const FUERA = 'xpeak:copia-fuera';
const copia = () => document.getElementById('ssr-snapshot');

/** Solo en la copia ya pintada: en el formulario de React escribe su onChange. */
export const marcaEscrito = (): { 'data-temprano'?: string } => (typeof window === 'undefined' ? { 'data-temprano': '' } : {});

/** Repite lo apuntado y sigue atendiendo a la copia. Devuelve la limpieza. */
export function recogerEscrito(recibe: Recibe): () => void {
  const cola = (window.__escrito ??= []);
  const recibido = cola.splice(0);
  const ruta = window.__SSR_HTML__?.ruta;
  // Era de otra página: no se arrastra a esta.
  if (ruta && ruta !== window.location.pathname) return () => {};
  recibido.forEach(([c, v]) => recibe(c, v));
  window.__alEscribir = (c, v) => { recibido.push([c, v]); recibe(c, v); };
  return () => {
    window.__alEscribir = undefined;
    // Si React lo vuelve a montar con la copia aún delante, no se pierde.
    if (copia()) cola.unshift(...recibido);
  };
}

/** Llama cuando la copia ya no está (o ahora mismo, si no la hay). Devuelve la limpieza. */
export function alQuitarCopia(hacer: () => void): () => void {
  if (!copia()) { hacer(); return () => {}; }
  window.addEventListener(FUERA, hacer, { once: true });
  return () => window.removeEventListener(FUERA, hacer);
}
export const avisarCopiaFuera = () => window.dispatchEvent(new Event(FUERA));

/** Con el cursor en un campo de la copia no se cambia: se cerraría el teclado a media palabra. */
export const escribiendoEnCopia = () => {
  const e = document.activeElement;
  return !!e && /^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName) && !!e.closest('form[data-temprano]');
};
/** Hay algo escrito que el formulario de React aún no ha recogido. */
export const escritoSinRecoger = () => !!window.__escrito?.length;
