import { describe, expect, it } from 'vitest';
import { destinoEnApp } from './enlacesApp';

const IOS = 'capacitor://localhost/dashboard';
const ANDROID = 'https://localhost/dashboard';

describe('enlaces de ventana nueva en la app instalada', () => {
  it.each([IOS, ANDROID])('la ficha se abre dentro de la app (%s)', (base) => {
    expect(destinoEnApp('/p/abc?x=1#sets', base)).toEqual({ tipo: 'dentro', url: '/p/abc?x=1#sets' });
  });

  it.each([IOS, ANDROID])('las páginas legales se abren encima, con la dirección real (%s)', (base) => {
    expect(destinoEnApp('/privacidad', base)).toEqual({ tipo: 'encima', url: 'https://xpeak.es/privacidad' });
  });

  it('los precios de la web no se enseñan en la app: van por la ruta interna', () => {
    expect(destinoEnApp('/precios', IOS)?.tipo).toBe('dentro');
    expect(destinoEnApp('/condiciones-suscripcion', IOS)?.tipo).toBe('dentro');
  });

  it('lo de fuera, los archivos y las ventanas vacías siguen como estaban', () => {
    for (const u of ['https://wa.me/?text=a', 'https://instagram.com/x', 'tel:600000000', 'mailto:a@b.invalid', 'blob:capacitor://localhost/1', 'blob:https://localhost/1', '', undefined]) {
      expect(destinoEnApp(u, IOS)).toBeNull();
      expect(destinoEnApp(u, ANDROID)).toBeNull();
    }
  });
});

describe('un toque', () => {
  const tocar = async (html: string, alTocar?: () => void) => {
    const { atenderEnlacesApp } = await import('./enlacesApp');
    const dentro: string[] = [], encima: string[] = [];
    const quitar = atenderEnlacesApp((r) => dentro.push(r), (u) => encima.push(u));
    document.body.innerHTML = html;
    if (alTocar) document.querySelector('li')!.addEventListener('click', alTocar);
    const ev = new MouseEvent('click', { bubbles: true, cancelable: true });
    document.querySelector('a')!.dispatchEvent(ev);
    await new Promise((r) => setTimeout(r, 10));
    quitar();
    return { dentro, encima, frenado: ev.defaultPrevented };
  };

  it('en el nombre de una fila de Actividad abre la ficha una sola vez', async () => {
    const r = await tocar('<ul><li><a href="/p/u1" target="_blank">Ana</a></li></ul>', () => window.open('/p/u1', '_blank'));
    expect(r).toEqual({ dentro: ['/p/u1'], encima: [], frenado: true });
  });

  it('en un enlace de fuera no toca nada', async () => {
    const r = await tocar('<a href="https://instagram.com/x" target="_blank">IG</a>');
    expect(r).toEqual({ dentro: [], encima: [], frenado: false });
  });
});
