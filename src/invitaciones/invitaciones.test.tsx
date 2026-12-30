import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { existsSync } from 'node:fs';
import { EN_LISTA, TODAS } from './plantillas';
import Portada from './Portada';
import { hacerPieza } from './pieza';
import Invitacion from './Invitacion';
import { ejemploDe } from './Formulario';
import { guardarBorrador, guardarSolicitud, leerBorrador, tipoDeSolicitud, vacio, volcarSolicitud } from './borrador';
import { hoyMadrid, sumaDias, validarDatos } from './reglas';
import { leerLlaves, ponerLlave, tomarLlave } from './privada/llaves';
import servir, { ponerVista } from '../../api/invitacion.js';

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });

describe('plantillas', () => {
  it('son quince, con ejemplo válido e imagen para WhatsApp', () => {
    expect(TODAS).toHaveLength(15);
    expect(EN_LISTA).toHaveLength(11);
    for (const p of TODAS) {
      expect(validarDatos(ejemploDe(p), hoyMadrid()).ok, p.id).toBe(true);
      expect(existsSync(`public/images/invitaciones/${p.id}.jpg`), p.id).toBe(true);
    }
  });
  it.each(TODAS.map(p => p.id))('%s escapa lo que escribe la persona', id => {
    const datos = { ...ejemploDe(TODAS[0]), tipo: 'Cumpleaños' as const, nombre: '<img src=x onerror=a>', edad: '40', lugar: '<b>x</b>"\'', mensaje: '<script>1</script>' };
    const { container } = render(<Portada plantilla={id} datos={datos} viva cerrada />);
    expect(container.querySelector('img, script')).toBeNull();
    expect(container.innerHTML).not.toContain('undefined');
    expect(container.innerHTML).not.toContain('NaN');
  });
});

it('una familia de emoji es una letra, no siete', () => {
  expect(hacerPieza({ ...ejemploDe(TODAS[0]), nombre: '👨‍👩‍👧 Ñ' }, false).letras).toHaveLength(1);
});

describe('borrador', () => {
  it('un borrador roto o de otra versión no rompe la página', () => {
    localStorage.setItem('xpeak_invitacion', '{mal');
    expect(leerBorrador().datos.nombre).toBe('');
    localStorage.setItem('xpeak_invitacion', JSON.stringify({ plantilla: 'nada', datos: { tipo: 'Boda', edad: 7, nombre: 'Ana' } }));
    expect(leerBorrador()).toMatchObject({ plantilla: 'espejos', datos: { tipo: 'Cumpleaños', edad: '', nombre: 'Ana' } });
    localStorage.setItem('xpeak_invitacion', JSON.stringify({ plantilla: 'globos', datos: { nombre: 'Ana' } }));
    expect(leerBorrador().plantilla, 'un diseño retirado no se queda elegido').toBe('espejos');
  });
  it('vuelca la solicitud una sola vez', () => {
    const fecha = sumaDias(hoyMadrid(), 20);
    guardarSolicitud({ evento: 'Fiesta privada', fecha, ciudad: 'Madrid', hora: 'De 21:30 a 02:00' });
    expect(volcarSolicitud(vacio())).toMatchObject({ origen: 'solicitud', datos: { tipo: 'Fiesta privada', fecha, hora: '21:30', lugar: 'Madrid' } });
    expect(volcarSolicitud(vacio()).origen).toBe('web');
  });
  it('no pisa una invitación empezada ni acepta fechas pasadas', () => {
    const b = vacio(); b.datos.nombre = 'Lucía'; guardarBorrador(b);
    guardarSolicitud({ evento: 'Despedida', fecha: '2020-01-01' });
    expect(volcarSolicitud(leerBorrador()).datos).toMatchObject({ nombre: 'Lucía', tipo: 'Cumpleaños', fecha: '' });
    guardarSolicitud({ evento: '', fecha: '2020-01-01' });
    expect(volcarSolicitud(vacio()).datos.fecha).toBe('');
  });
  it('traduce el tipo de evento', () => expect(tipoDeSolicitud('Cena de empresa')).toBe('Evento de empresa'));
});

describe('llaves del panel', () => {
  it('se guarda y desaparece de la barra', () => {
    window.history.replaceState(null, '', '/mis-invitaciones#t=abc.def');
    expect(tomarLlave()).toBe('abc.def');
    expect(window.location.hash).toBe('');
    expect(leerLlaves()[0].llave).toBe('abc.def');
  });
  it('una llave nueva de la misma invitación sustituye a la vieja', () => {
    const l = (v: number) => `${btoa(JSON.stringify({ i: 'x1', v }))}.firma${v}`;
    ponerLlave(l(1)); ponerLlave('otra.x'); ponerLlave(l(2));
    expect(leerLlaves().map(x => x.llave)).toEqual([l(2), 'otra.x']);
  });
});

describe('invitado', () => {
  it('sin nombre no manda nada; con nombre manda acompañantes', async () => {
    const enviado: unknown[] = [];
    render(<Invitacion plantilla="gala" datos={ejemploDe(TODAS[0])} responder={async r => { enviado.push(r); return r; }} />);
    fireEvent.click(screen.getByText('Sí, voy'));
    expect(enviado).toHaveLength(0);
    expect(screen.getByRole('alert').textContent).toMatch(/nombre/);
    fireEvent.change(screen.getByLabelText('Tu nombre'), { target: { value: 'Marta' } });
    fireEvent.click(screen.getByLabelText('Añadir uno'));
    fireEvent.click(screen.getByText('Sí, voy'));
    expect(await screen.findByText('Te esperamos')).toBeTruthy();
    expect(enviado[0]).toMatchObject({ nombre: 'Marta', viene: true, acompanantes: 1, web: '' });
  });
});

describe('vista previa de WhatsApp', () => {
  const html = '<title>Invitación | XPEAK</title><!--vista-->';
  it('escapa el título y no interpreta $&', () => {
    const r = ponerVista(html, { titulo: '"><script>$& cumple', dia: 'sábado', plantilla: 'gala' }, 'https://xpeak.es');
    expect(r).not.toContain('<script>');
    expect(r).toContain('$&amp; cumple');
    expect(r).toContain('https://xpeak.es/images/invitaciones/gala.jpg');
  });
  it('no se fía de la dirección que manda quien visita', async () => {
    const pedidas: string[] = [];
    vi.stubGlobal('fetch', async (u: string) => { pedidas.push(u); return u.endsWith('.html') ? new Response(html) : Response.json({ titulo: 'Ana', dia: 'sábado', plantilla: 'gala' }); });
    let salida = '';
    const res = { setHeader() {}, status() { return res; }, send(b: string) { salida = b; } };
    await servir({ query: { codigo: 'A'.repeat(22) }, headers: { host: 'malo.example' } }, res);
    vi.unstubAllGlobals();
    expect(pedidas).toContain('https://xpeak.es/invitacion.html');
    expect(pedidas.join() + salida).not.toContain('malo.example');
    expect(salida).toContain('og:title');
  });
  it('sin datos deja la página como estaba', () => expect(ponerVista(html, null, 'https://xpeak.es')).toBe(html));
});
