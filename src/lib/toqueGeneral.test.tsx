// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { useState } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { prepararToques, vigilarUso } from './toqueGeneral';

const script = /<script id="toque-general">([\s\S]*?)<\/script>/.exec(readFileSync('index.html', 'utf8'))![1];
const pedir = vi.fn(); const enviar = vi.fn(); const cabecera = vi.fn();

function Pagina({ djs, quedan }: { djs: string[]; quedan: number }) {
  const [ciudad, setCiudad] = useState('Todas'); const [precio, setPrecio] = useState(''); const [correo, setCorreo] = useState('');
  return (
    <div>
      <button onClick={cabecera}>Pedir presupuesto</button>
      <select aria-label="Otra ciudad" value="" onChange={e => setCiudad(e.target.value)}><option value="">Otra</option><option value="Vigo">Vigo</option></select>
      <p id="ciudad">{ciudad}</p>
      <input id="precio" value={precio} onChange={e => setPrecio(e.target.value)} /><p id="lectura">{precio && `Cobras ${precio}`}</p>
      {djs.map(d => <article key={d}><a href={`/p/${d}`}>{d}</a><div><button onClick={() => pedir(d)}>Pedir presupuesto</button></div></article>)}
      <button onClick={() => pedir('más')}>Ver más ({quedan})</button>
      <details><summary>¿Cuánto cuesta?</summary>Depende</details>
      <form onSubmit={e => { e.preventDefault(); enviar(correo); }}>
        <input type="email" placeholder="tu@email.com" value={correo} onChange={e => setCorreo(e.target.value)} /><button>Enviar a mi email</button>
      </form>
    </div>
  );
}
let copia: HTMLElement; let raiz: HTMLElement; let oyentes: unknown[][];
const boton = (r: HTMLElement, dj: string) => r.querySelector<HTMLElement>(`a[href="/p/${dj}"]`)!.closest('article')!.querySelector('button')!;

function preparar(ruta = '/directorio/dj') {
  window.history.pushState({}, '', ruta);
  const { container, unmount } = render(<Pagina djs={['ana', 'luis']} quedan={48} />);
  const html = container.innerHTML; unmount();
  document.body.innerHTML = `<div id="ssr-snapshot">${html}</div><div id="root"></div>`;
  copia = document.getElementById('ssr-snapshot')!; raiz = document.getElementById('root')!;
  const poner = vi.spyOn(document, 'addEventListener');
  new Function(script)();
  oyentes = poner.mock.calls.map(c => [...c]); poner.mockRestore();
}
async function cambiar(djs = ['luis', 'ana'], quedan = 50) {
  const repetir = prepararToques(copia);
  copia.remove();
  render(<Pagina djs={djs} quedan={quedan} />, { container: raiz.appendChild(document.createElement('div')) });
  await act(() => repetir(raiz));
}
beforeEach(() => { [pedir, enviar, cabecera].forEach(f => f.mockReset()); window.__tocado = undefined; });
afterEach(() => { cleanup(); oyentes.forEach(([t, f, o]) => document.removeEventListener(t as string, f as EventListener, o as boolean)); vi.useRealTimers(); });

describe('toques en directorio y blogs antes de que cargue la app', () => {
  it('pide al mismo profesional aunque las tarjetas hayan cambiado de orden, y una sola vez', async () => {
    preparar();
    fireEvent.click(boton(copia, 'ana')); fireEvent.click(boton(copia, 'ana'));
    expect(boton(copia, 'ana').getAttribute('aria-busy')).toBe('true');
    await cambiar();
    expect(pedir.mock.calls).toEqual([['ana']]);
    expect(cabecera).not.toHaveBeenCalled();
  });
  it('el botón de la cabecera no se confunde con los de las tarjetas, y «Ver más» vale con otra cuenta', async () => {
    preparar();
    fireEvent.click(copia.querySelector('button')!);
    fireEvent.click([...copia.querySelectorAll('button')].find(b => /Ver más/.test(b.textContent!))!);
    await cambiar();
    expect(cabecera).toHaveBeenCalledTimes(1);
    expect(pedir.mock.calls).toEqual([['más']]);
  });
  it('si ese profesional ya no está, no pide a otro', async () => {
    preparar();
    fireEvent.click(boton(copia, 'ana'));
    const ahora = vi.spyOn(Date, 'now'); let t = 0; ahora.mockImplementation(() => (t += 3000));
    await cambiar(['luis'], 1);
    ahora.mockRestore();
    expect(pedir).not.toHaveBeenCalled();
  });
  it('pasa lo elegido y lo escrito, abre la pregunta y envía una vez el formulario', async () => {
    preparar('/blog/un-articulo');
    fireEvent.change(copia.querySelector('select')!, { target: { value: 'Vigo' } });
    fireEvent.input(copia.querySelector('#precio')!, { target: { value: '60' } });
    const d = copia.querySelector('details')!; d.open = true; fireEvent(d, new Event('toggle'));
    fireEvent.input(copia.querySelector('[type=email]')!, { target: { value: 'prueba@example.com' } });
    expect(fireEvent.submit(copia.querySelector('form')!)).toBe(false); // sin recargar
    await cambiar();
    expect(raiz.querySelector('#ciudad')!.textContent).toBe('Vigo');
    expect(raiz.querySelector('#lectura')!.textContent).toBe('Cobras 60');
    expect(raiz.querySelector('details')!.open).toBe(true);
    expect(enviar.mock.calls).toEqual([['prueba@example.com']]);
  });
  it('mientras se teclea espera, y conserva el cursor al cambiar', async () => {
    preparar();
    const enUso = vigilarUso(copia); const campo = copia.querySelector<HTMLInputElement>('#precio')!;
    expect(enUso()).toBe(false);
    campo.focus(); fireEvent.input(campo, { target: { value: '6' } });
    expect(enUso()).toBe(true);
    const ya = Date.now(); const ahora = vi.spyOn(Date, 'now').mockReturnValue(ya + 1300);
    expect(enUso()).toBe(false);
    ahora.mockRestore();
    await cambiar();
    expect(document.activeElement).toBe(raiz.querySelector('#precio'));
  });
  it('fuera del directorio y los blogs no apunta nada, ni después del cambio', async () => {
    preparar('/precios');
    fireEvent.click(boton(copia, 'ana'));
    expect(window.__tocado).toBeUndefined();
    oyentes = []; preparar(); await cambiar();
    fireEvent.click(boton(raiz, 'luis'));
    expect(pedir.mock.calls).toEqual([['luis']]);
    expect(window.__tocado).toBeUndefined();
  });

  it('en un perfil empareja por data-toque y espera a saber si hay sesión', async () => {
    preparar('/p/ana');
    copia.innerHTML = '<button data-toque="escribir">Escríbele</button>';
    fireEvent.click(copia.querySelector('button')!);
    const repetir = prepararToques(copia);
    copia.remove();
    raiz.innerHTML = '<button data-toque="escribir" data-cargando="true">Escríbele ahora</button><button data-toque="escribir" data-cargando="true">Escríbele ahora</button>';
    const [uno, dos] = raiz.querySelectorAll('button'); const pulsa = vi.fn(); uno.onclick = pulsa; dos.onclick = pulsa;
    const fin = repetir(raiz);
    await new Promise(r => setTimeout(r, 150));
    expect(pulsa).not.toHaveBeenCalled();
    uno.removeAttribute('data-cargando'); dos.removeAttribute('data-cargando');
    await fin;
    expect(pulsa).toHaveBeenCalledTimes(1);
  });
  it('el formulario que ya guarda lo suyo no se apunta dos veces', () => {
    preparar('/boda/contratar-dj');
    const f = copia.querySelector('form')!; f.setAttribute('data-temprano', '');
    fireEvent.input(f.querySelector('input')!, { target: { value: 'x' } });
    expect(window.__tocado).toEqual([]);
    fireEvent.click(boton(copia, 'ana'));
    expect(window.__tocado).toHaveLength(1);
  });
});
