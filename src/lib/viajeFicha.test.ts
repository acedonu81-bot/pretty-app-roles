import { beforeEach, describe, expect, it } from 'vitest';
import { piezasDeTarjeta, puedeViajar, viajarAFicha } from './viajeFicha';

const enlace = (sel = 'a') => document.querySelector<HTMLAnchorElement>(sel)!;

describe('piezasDeTarjeta', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  it('coge la foto y el nombre de una tarjeta que es toda enlace', () => {
    document.body.innerHTML = '<a href="/p/ana"><img alt="Ana" src="a.jpg"><p id="n">Ana</p></a>';
    const p = piezasDeTarjeta(enlace())!;
    expect(p.nombre).toBe('Ana');
    expect(p.nombreEl?.id).toBe('n');
  });

  it('encuentra el nombre aunque vaya en otro enlace de la misma tarjeta', () => {
    document.body.innerHTML = '<div><div><a id="f" href="/p/ana"><img alt="Ana" src="a.jpg"></a></div><div><a id="t" href="/p/ana"><p>Ana</p></a></div></div>';
    expect(piezasDeTarjeta(enlace('#f'))!.nombreEl?.textContent).toBe('Ana');
    expect(piezasDeTarjeta(enlace('#t'))!.img.alt).toBe('Ana');
  });

  it('no coge la foto de otra tarjeta', () => {
    document.body.innerHTML = '<div><div><a id="x" href="/p/leo"><p>Leo</p></a></div><div><a href="/p/ana"><img alt="Ana" src="a.jpg"></a></div></div>';
    expect(piezasDeTarjeta(enlace('#x'))).toBeNull();
  });

  it('ignora portadas sin nombre, como las del podio de sets', () => {
    document.body.innerHTML = '<a href="/p/ana"><img alt="" src="portada.jpg"><p>Mi set</p></a>';
    expect(piezasDeTarjeta(enlace())).toBeNull();
  });
});

it('sin View Transitions deja el enlace como siempre', () => {
  document.body.innerHTML = '<a href="/p/ana"><img alt="Ana" src="a.jpg"></a>';
  expect(puedeViajar()).toBe(false);
  expect(viajarAFicha(enlace(), () => { throw new Error('no debe navegar'); })).toBe(false);
});
