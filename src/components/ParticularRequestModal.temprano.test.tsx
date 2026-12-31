// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';

const invoke = vi.hoisted(() => vi.fn());
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke } } }));
vi.mock('@/lib/metaPixel', () => ({ metaLead: vi.fn() }));
vi.mock('@/lib/track', () => ({ logEvent: vi.fn() }));
vi.mock('@/lib/borradorSolicitud', () => ({ guardarBorrador: vi.fn() }));

import ParticularRequestModal from './ParticularRequestModal';
import { avisarCopiaFuera, escribiendoEnCopia, escritoSinRecoger } from '@/lib/escritoTemprano';

const script = /<script id="escrito-temprano">([\s\S]*?)<\/script>/.exec(readFileSync('index.html', 'utf8'))![1];
const manana = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
let copia: HTMLElement; let sitio: HTMLElement; let oyentes: unknown[][];
const en = <T extends HTMLElement>(q: string, raiz: HTMLElement) => raiz.querySelector<T>(q)!;
const valor = (c: string) => en<HTMLInputElement>(`[data-campo="${c}"]`, sitio).value;
const escribe = (c: string, v: string) => fireEvent.input(en(`[data-campo="${c}"]`, copia), { target: { value: v } });
const montar = () => render(<ParticularRequestModal enLinea onClose={() => {}} inicial={{ service: 'DJ', location: 'Barcelona' }} />, { container: sitio.appendChild(document.createElement('div')) });
const quitarCopia = () => act(async () => { copia.remove(); avisarCopiaFuera(); });

beforeEach(() => {
  invoke.mockReset().mockResolvedValue({ data: { ok: true, enviadas: 3 }, error: null });
  // La copia es el mismo formulario, ya pintado, con la marca que solo lleva en el servidor.
  const { container, unmount } = render(<ParticularRequestModal enLinea onClose={() => {}} inicial={{ service: 'DJ', location: 'Barcelona' }} />);
  const html = container.innerHTML; unmount();
  document.body.innerHTML = `<div id="ssr-snapshot">${html}</div><div id="root"></div>`;
  copia = document.getElementById('ssr-snapshot')!; sitio = document.getElementById('root')!;
  en('form', copia).setAttribute('data-temprano', '');
  window.__escrito = undefined; window.__alEscribir = undefined;
  const poner = vi.spyOn(document, 'addEventListener');
  new Function(script)();
  oyentes = poner.mock.calls.map(c => [...c]); poner.mockRestore();
});
afterEach(() => {
  cleanup();
  oyentes.forEach(([t, f, o]) => document.removeEventListener(t as string, f as EventListener, o as boolean));
});

describe('lo escrito antes de que cargue la app', () => {
  it('pasa entero al formulario, también lo de «Más detalles»', () => {
    escribe('eventType', 'Boda'); escribe('date', manana); escribe('name', 'An'); escribe('name', 'Ana');
    escribe('horario', 'De 22:00 a 03:00'); escribe('budget', '300 a 600 €'); escribe('message', 'Somos muchos');
    fireEvent.click(en('[data-musica="House y tech house"]', copia));
    expect(escritoSinRecoger()).toBe(true);
    montar();
    expect(escritoSinRecoger()).toBe(false);
    expect(['eventType', 'date', 'name', 'horario', 'budget', 'message'].map(valor))
      .toEqual(['Boda', manana, 'Ana', 'De 22:00 a 03:00', '300 a 600 €', 'Somos muchos']);
    expect(en('[data-musica="House y tech house"]', sitio).getAttribute('aria-pressed')).toBe('true');
  });

  it('sigue llegando lo que se escribe con la app ya montada, y no se pierde si se monta otra vez', () => {
    const { unmount } = montar();
    escribe('name', 'Ana');
    expect(valor('name')).toBe('Ana');
    unmount(); montar();
    expect(valor('name')).toBe('Ana');
  });

  it('completo y pulsado antes de tiempo: se envía una sola vez, con todo, al quitarse la copia', async () => {
    escribe('eventType', 'Boda'); escribe('date', manana); escribe('name', 'Ana'); escribe('email', 'prueba@example.com');
    const boton = en('[type=submit]', copia);
    fireEvent.click(boton); fireEvent.click(boton);
    expect(boton.getAttribute('aria-busy')).toBe('true');
    montar();
    expect(invoke).not.toHaveBeenCalled();
    await quitarCopia();
    await waitFor(() => expect(sitio.textContent).toContain('Enviado, Ana'));
    expect(invoke).toHaveBeenCalledTimes(1);
    expect(invoke.mock.calls[0][1].body).toMatchObject({ eventType: 'Boda', date: manana, name: 'Ana', email: 'prueba@example.com', location: 'Barcelona' });
  });

  it('si falta algo no se envía: lleva al campo que falta', async () => {
    escribe('name', 'Ana');
    expect(fireEvent.submit(en('form', copia))).toBe(false); // sin recargar la página
    montar();
    await quitarCopia();
    expect(invoke).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(en('[data-campo="date"]', sitio));
  });

  it('con el cursor en un campo de la copia se espera, y al tocar fuera ya no', () => {
    en('[data-campo="name"]', copia).focus();
    expect(escribiendoEnCopia()).toBe(true);
    fireEvent.click(document.body);
    expect(escribiendoEnCopia()).toBe(false);
  });

  it('lo escrito en el formulario de React no pasa por aquí', () => {
    montar();
    fireEvent.change(en('[data-campo="name"]', sitio), { target: { value: 'Luis' } });
    expect(escritoSinRecoger()).toBe(false);
    expect(valor('name')).toBe('Luis');
  });
});
