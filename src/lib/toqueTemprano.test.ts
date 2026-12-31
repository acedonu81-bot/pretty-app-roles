import { readFileSync } from 'node:fs';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { atenderToquesTempranos, marcaPedir } from './toqueTemprano';

const script = /<script id="toque-temprano">([\s\S]*?)<\/script>/.exec(readFileSync('index.html', 'utf8'))![1];
let quitar: () => void;

beforeEach(() => {
  document.body.innerHTML = '<button data-pedir="resenas"><span>Pedir</span></button><button id="otro">Otro</button>';
  const poner = vi.spyOn(document, 'addEventListener');
  new Function(script)();
  const oyente = poner.mock.calls[0][1] as EventListener;
  quitar = () => document.removeEventListener('click', oyente);
  poner.mockRestore();
});
afterEach(() => { quitar(); window.__pedirPendiente = undefined; window.__abrirPedir = undefined; });

describe('toque antes de que cargue la app', () => {
  it('se guarda y abre una sola vez al estar lista', () => {
    document.querySelector('span')!.click();
    const abrir = vi.fn();
    atenderToquesTempranos(abrir)();
    expect(abrir.mock.calls).toEqual([['resenas']]);
    const otra = vi.fn();
    atenderToquesTempranos(otra)();
    expect(otra).not.toHaveBeenCalled();
  });
  it('con la app lista y la copia aún a la vista, abre al momento', () => {
    const abrir = vi.fn();
    const soltar = atenderToquesTempranos(abrir);
    document.querySelector('span')!.click();
    expect(abrir).toHaveBeenCalledWith('resenas');
    soltar();
  });
  it('con dos formularios en la página, cada toque va al suyo aunque se monte después', () => {
    document.querySelector('span')!.click();
    const ciudad = vi.fn(); const resenas = vi.fn();
    const quitarCiudad = atenderToquesTempranos(ciudad, s => s.startsWith('ciudad:'));
    expect(ciudad).not.toHaveBeenCalled();
    const quitarResenas = atenderToquesTempranos(resenas, s => s === 'resenas');
    expect(resenas.mock.calls).toEqual([['resenas']]);
    quitarCiudad(); quitarResenas();
    expect(window.__abrirPedir).toBeUndefined();
  });
  it('no hace caso a otros botones, y los de React no llevan la marca', () => {
    document.getElementById('otro')!.click();
    expect(window.__pedirPendiente).toBeUndefined();
    expect(marcaPedir('resenas')).toEqual({});
  });
});
