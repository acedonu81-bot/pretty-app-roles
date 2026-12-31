/**
 * Directorio, blogs, perfiles y páginas por ocasión: lo que se toca antes de que cargue la app (31 dic 2026). Hay decenas de botones y piezas
 * distintas, así que no se marcan uno a uno: el script `toque-general` de index.html apunta qué botón, campo,
 * desplegable o formulario de la copia ya pintada se ha usado y, al cambiarla por React, aquí se repite en su
 * equivalente. El equivalente es el que tiene el mismo texto y está en la ficha del mismo profesional; si no
 * está claro cuál es, no se toca nada. En los perfiles la copia y React no tienen los mismos botones: ahí se
 * emparejan con `data-toque`. Con `data-cargando` se espera (p. ej., a saber si hay sesión). Solo vive en la página: no se guarda ni se manda a ningún sitio.
 */
type Clase = 'clic' | 'campo' | 'abre' | 'envia';
declare global {
  interface Window { __tocado?: [Clase, HTMLElement][] }
}
type Campo = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const SELECTOR: Record<Clase, string> = { clic: 'button,[role=button]', campo: 'input,select,textarea', abre: 'details', envia: 'form' };
const limpio = (t: string | null | undefined) => (t ?? '').replace(/\s+/g, ' ').trim();

/** Ficha a la que pertenece: el contenedor más cercano con enlace a un perfil, si solo enlaza a uno. */
function ficha(e: Element): string {
  for (let c = e.parentElement; c; c = c.parentElement) {
    const perfiles = new Set([...c.querySelectorAll('a[href^="/p/"]')].map(a => a.getAttribute('href')!.split(/[?#]/)[0]));
    if (perfiles.size) return perfiles.size === 1 ? [...perfiles][0] : '';
  }
  return '';
}
function nombre(clase: Clase, e: HTMLElement): string {
  // «Ver más (48)»: la cuenta puede haber cambiado desde que se pintó la copia.
  if (clase === 'clic') return limpio(e.getAttribute('aria-label') ?? e.textContent).replace(/\(\s*\d+\s*\)/g, '');
  if (clase === 'abre') return limpio(e.querySelector('summary')?.textContent);
  if (clase === 'envia') return limpio(e.querySelector('button')?.textContent);
  const c = e as HTMLInputElement;
  return [c.tagName, c.type, c.id, c.name, c.type === 'radio' ? c.getAttribute('value') : '', c.getAttribute('aria-label'), c.getAttribute('placeholder')].join('|');
}
const iguales = (clase: Clase, clave: string, raiz: Element) =>
  [...raiz.querySelectorAll<HTMLElement>(SELECTOR[clase])].filter(e => `${nombre(clase, e)}@${ficha(e)}` === clave);

const aLaVista = (e: HTMLElement) => e.getClientRects().length > 0;

function sitio(clase: Clase, e: HTMLElement, copia: Element) {
  const toque = clase === 'clic' && e.dataset.toque;
  if (toque) return (raiz: Element): HTMLElement | undefined => {
    const hay = [...raiz.querySelectorAll<HTMLElement>(`[data-toque="${toque}"]`)];
    return hay.find(aLaVista) ?? hay[0];
  };
  const clave = `${nombre(clase, e)}@${ficha(e)}`;
  const todos = iguales(clase, clave, copia);
  const puesto = todos.indexOf(e);
  return (raiz: Element): HTMLElement | undefined => {
    const hay = iguales(clase, clave, raiz);
    return hay.length === todos.length ? hay[puesto] : undefined;
  };
}

function escribir(e: Campo, valor: string) {
  const clase = e instanceof HTMLSelectElement ? HTMLSelectElement : e instanceof HTMLTextAreaElement ? HTMLTextAreaElement : HTMLInputElement;
  // React solo se entera si se usa el `value` original del navegador.
  Object.getOwnPropertyDescriptor(clase.prototype, 'value')!.set!.call(e, valor);
  e.dispatchEvent(new Event(e instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }));
}

const textoEnfocado = (copia: Element) => {
  const e = document.activeElement;
  return e && copia.contains(e) && (e.tagName === 'TEXTAREA' || (e.tagName === 'INPUT' && !/^(range|radio|checkbox|file|button|submit)$/.test((e as HTMLInputElement).type)))
    ? e as HTMLInputElement : null;
};

/** Mientras se teclea, se arrastra una barra o se elige en una lista, la copia no se cambia. */
export function vigilarUso(copia: Element): () => boolean {
  if (!window.__tocado) return () => false;
  let ultimo = 0; let lista: Element | null = null;
  copia.addEventListener('input', () => { ultimo = Date.now(); });
  copia.addEventListener('focusin', e => { ultimo = Date.now(); lista = (e.target as Element).tagName === 'SELECT' ? e.target as Element : null; });
  copia.addEventListener('change', () => { lista = null; });
  return () => !!copia.querySelector('input[type=range]:active')
    || (!!textoEnfocado(copia) && Date.now() - ultimo < 1200)
    || (!!lista && document.activeElement === lista && Date.now() - ultimo < 6000);
}

/** Se llama con la copia aún puesta; lo que devuelve, cuando React ya está a la vista. */
export function prepararToques(copia: Element): (raiz: Element) => Promise<void> {
  const tocado = (window.__tocado ?? []).filter(([, e]) => copia.contains(e));
  window.__tocado = undefined;
  const pasos = new Map<HTMLElement, (raiz: Element) => boolean>();
  for (const [clase, e] of tocado) {
    const buscar = sitio(clase, e, copia);
    pasos.delete(e); // tocado varias veces porque no contestaba: es una sola vez, la última
    pasos.set(e, raiz => {
      const r = buscar(raiz);
      if (!r || r.hasAttribute('data-cargando') || (r as HTMLButtonElement).disabled) return false;
      if (clase === 'clic') r.click();
      else if (clase === 'abre') (r as HTMLDetailsElement).open = (e as HTMLDetailsElement).open;
      else if (clase === 'envia') r.querySelector<HTMLElement>('button:not([type=button]),input[type=submit]')?.click();
      else {
        const de = e as HTMLInputElement; const a = r as HTMLInputElement;
        if (de.type === 'radio' || de.type === 'checkbox') { if (a.checked !== de.checked) a.click(); }
        else if (de.type === 'file') { if (de.files?.length) { a.files = de.files; a.dispatchEvent(new Event('change', { bubbles: true })); } }
        else escribir(a, de.value);
      }
      return true;
    });
  }
  const activo = textoEnfocado(copia);
  const enfocar = activo && sitio('campo', activo, copia);

  return async raiz => {
    const ruta = window.location.pathname;
    let sigue = true;
    // Si entretanto toca otra cosa, manda lo nuevo.
    const parar = (ev: Event) => { if (ev.isTrusted) sigue = false; };
    document.addEventListener('click', parar, true);
    (enfocar?.(raiz))?.focus({ preventScroll: true });
    for (const paso of pasos.values()) {
      // El listado del directorio llega un poco después que la página.
      const tope = Date.now() + 8000;
      while (sigue && window.location.pathname === ruta && !paso(raiz) && Date.now() < tope) await new Promise(r => setTimeout(r, 100));
      if (!sigue || window.location.pathname !== ruta) break;
      await new Promise(r => setTimeout(r, 30));
    }
    document.removeEventListener('click', parar, true);
  };
}
