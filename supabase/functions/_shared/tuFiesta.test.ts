// @vitest-environment node
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { leerAcuerdo, leerCondiciones, estadoAcepto as estadoWeb, mensajeAcepto } from '../../../src/lib/acuerdoChat';
import {
  caducaFiesta, condiciones, estadoAcuerdo, estadoFiesta, firmarFiesta, horasEntre, leerFiesta, leerPeticion, mismoServicio,
  hilo, preciosEnTexto, textoAjuste, textoDuda, textoOferta, tocaAvisarSinConfirmar, ultimoMensaje, fechaValida,
} from './tuFiesta';

const U = '11111111-1111-4111-8111-111111111111';
beforeAll(() => { vi.stubGlobal('Deno', { env: { get: (k: string) => (k === 'SUPABASE_SERVICE_ROLE_KEY' ? 'clave-de-prueba' : undefined) } }); });

describe('enlace firmado', () => {
  const antes = Date.parse('2027-01-10T10:00:00Z');
  it('ida y vuelta, atado a cliente y fecha', async () => {
    const t = (await firmarFiesta(U, '2027-01-16'))!;
    expect(await leerFiesta(t, antes)).toMatchObject({ ok: true, d: { u: U, f: '2027-01-16' } });
    expect(t).toMatch(/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/); // cabe en la dirección sin escapar
  });
  it('vale dos días después de la fiesta y luego no', async () => {
    const t = (await firmarFiesta(U, '2027-01-16'))!;
    expect((await leerFiesta(t, Date.parse('2027-01-18T20:00:00Z'))).ok).toBe(true);
    expect(await leerFiesta(t, Date.parse('2027-01-19T08:00:00Z'))).toEqual({ ok: false, motivo: 'caducado' });
    expect(caducaFiesta('2027-01-16')).toBeGreaterThan(Date.parse('2027-01-18T20:00:00Z'));
  });
  it('manipulado, vacío o de otro sitio no vale', async () => {
    const t = (await firmarFiesta(U, '2027-01-16'))!;
    const [a, b] = t.split('.');
    const otro = btoa(JSON.stringify({ u: U, f: '2027-02-16', iat: antes })).replace(/=+$/, '');
    for (const malo of ['', 'x', a, `${a}.`, `${otro}.${b}`, `${a}.${b[0] === 'A' ? 'B' : 'A'}${b.slice(1)}`, '%%%.%%%'])
      expect(await leerFiesta(malo, antes)).toEqual({ ok: false, motivo: 'invalido' });
  });
  it('por WhatsApp lleva la huella del teléfono, no el número; por correo no lleva nada', async () => {
    const leer = async (t: string | null) => { const l = await leerFiesta(t!, antes); return l.ok ? l.d : null; };
    const w = await leer(await firmarFiesta(U, '2027-01-16', '34611111111'));
    expect(w?.c).toBe('w'); expect(w?.h).toHaveLength(22); expect(JSON.stringify(w)).not.toContain('611111111');
    const e = await leer(await firmarFiesta(U, '2027-01-16')); expect(e?.c).toBe('e'); expect(e?.h).toBeUndefined();
  });
  it('sin fecha de verdad no se firma', async () => {
    for (const f of ['', 'Por confirmar', '2027-02-30', '16/01/2027']) { expect(fechaValida(f)).toBe(false); expect(await firmarFiesta(U, f)).toBeNull(); }
    expect(await firmarFiesta('no-es-uuid', '2027-01-16')).toBeNull();
  });
});

describe('lo que pidió', () => {
  it.each([
    ['[Personas: 80 a 150] [Horario: 22:30 - 02:30] [Música: House] Cliente particular que busca dj para un evento de tipo Cumpleaños.', 'Cumpleaños', 'dj', 4],
    ['[Personas: 80 a 150] [Horario: 23-3] Cliente particular que busca dj para un evento de tipo Boda.', 'Boda', 'dj', 4],
    ['[Personas: Hasta 30] [Horario: De 16:00-20:00] Cliente particular que busca disco móvil para un evento de tipo Cumpleaños.', 'Cumpleaños', 'disco móvil', 4],
    ['[Personas: 30] [Horario: De 12.00 a 17.00] Cliente particular que busca catering para un evento de tipo Boda.', 'Boda', 'catering', 5],
    ['[Personas: 20] [Horario: de 17 a 22] [Particular] [Cumpleaños] Cliente particular que busca comida para un cumpleaños de 20.', 'Cumpleaños', 'comida', 5],
    ['[Particular] [Cumpleaños] [Camareros]', 'Cumpleaños', 'camareros', null],
    ['[Personas: Hasta 30] [Horario: 18:30] Cliente particular que busca disco móvil para un evento de tipo Cumpleaños. x', 'Cumpleaños', 'disco móvil', null],
    ['Cliente particular que busca dj para un evento de tipo Otro. Falta la fecha', '', 'dj', null],
    ['', '', '', null],
  ])('%s', (d, tipo, servicio, horas) => {
    const p = leerPeticion(d);
    expect(p.tipo).toBe(tipo); expect(p.servicio).toBe(servicio); expect(p.horas).toBe(horas);
  });
  it('horas raras no inventan un número', () => {
    expect(horasEntre('de 25 a 30')).toBeNull(); expect(horasEntre('toda la noche')).toBeNull(); expect(horasEntre('10 a 10')).toBeNull();
    expect(horasEntre('de 21:30 a las 00:00')).toBe(2.5);
  });
  it('mismo servicio: por lo pedido y, si no se sabe, por el oficio', () => {
    const dj = 'Cliente particular que busca dj para un evento de tipo Boda.';
    expect(mismoServicio({ desc: dj, rol: 'dj' }, { desc: dj, rol: 'disco-movil' })).toBe(true);
    expect(mismoServicio({ desc: dj, rol: 'dj' }, { desc: '[Particular] [Boda] [Fotógrafo]', rol: 'media' })).toBe(false);
    expect(mismoServicio({ desc: '', rol: 'dj' }, { desc: dj, rol: 'media' })).toBe(false);
  });
});

describe('condiciones del acuerdo', () => {
  it('las entiende el chat tal cual', () => {
    const c = condiciones({ fecha: '2027-01-16', ciudad: 'Madrid', precio: 300, evento: 'Cumpleaños' })!;
    expect(c).toBe('f=16/01/2027;c=Madrid;p=300;e=Cumpleaños');
    expect(leerCondiciones(leerAcuerdo(mensajeAcepto(c))!.resumen)).toEqual({ fecha: '16/01/2027', ciudad: 'Madrid', precio: '300', evento: 'Cumpleaños' });
  });
  it('limpia lo que rompería el formato y recorta', () => {
    const c = condiciones({ fecha: '2027-01-16', ciudad: `Alcalá; de=Henares|[${'x'.repeat(80)}]`, precio: 299.5, evento: 'Fiesta = [grande]' })!;
    expect(leerCondiciones(c)).toMatchObject({ precio: '299.5', evento: 'Fiesta grande' });
    expect(leerCondiciones(c)!.ciudad.length).toBeLessThanOrEqual(60);
  });
  it('sin ciudad válida pone España y sin precio no hay acuerdo', () => {
    expect(leerCondiciones(condiciones({ fecha: '2027-01-16', ciudad: '-', precio: 100, evento: '' })!)!.ciudad).toBe('España');
    expect(condiciones({ fecha: '2027-01-16', ciudad: 'Madrid', precio: 0, evento: '' })).toBeNull();
    expect(condiciones({ fecha: 'Por confirmar', ciudad: 'Madrid', precio: 10, evento: '' })).toBeNull();
  });
});

const m = (id: string, sender_id: string, content: string, min = 0, deleted_at: string | null = null) =>
  ({ id, sender_id, content, deleted_at, created_at: new Date(Date.parse('2027-01-01T10:00:00Z') + min * 60_000).toISOString() });
const A = '[[acuerdo:aceptado|ACUERDO|f=16/01/2027;c=Madrid;p=300]]', B = '[[acuerdo:aceptado|ACUERDO|f=16/01/2027;c=Madrid;p=250]]';

describe('en qué punto está cada profesional', () => {
  it.each([
    ['nada', [], 'libre', null],
    ['el cliente ha elegido', [m('1', U, A)], 'elegido', 300],
    ['el profesional propone', [m('1', 'pro', B)], 'propone', 250],
    ['contrapropuesta', [m('1', U, A), m('2', 'pro', B, 1)], 'propone', 250],
    ['cerrado', [m('1', U, A), m('2', 'pro', A, 1)], 'cerrado', 300],
    ['retirado', [m('1', U, A, 0, '2027-01-01T11:00:00Z')], 'libre', null],
    ['cerrado y otra propuesta', [m('1', U, A), m('2', 'pro', A, 1), m('3', 'pro', B, 2)], 'propone', 250],
  ])('%s', (_n, msgs, estado, precio) => {
    const e = estadoAcuerdo(msgs, U);
    expect(e.estado).toBe(estado); expect(e.condiciones?.precio ?? null).toBe(precio);
    // La misma cuenta que hace el chat.
    const w = estadoWeb(msgs);
    if (estado === 'elegido') expect([...w.pendientes]).toEqual([U]);
    if (estado === 'propone') expect([...w.pendientes]).toEqual(['pro']);
    if (estado === 'cerrado') expect(w.pendientes.size).toBe(0);
  });
  it('último mensaje de verdad, sin avisos automáticos ni borrados', () => {
    const msgs = [m('1', 'pro', 'Sí, puedo. Mi precio: desde 300 €. Llevo luces'), m('2', U, '¿Y si se alarga?', 1), m('3', 'pro', A, 2), m('4', 'pro', 'ups', 3, 'x')];
    expect(ultimoMensaje(msgs, U)).toEqual({ de: 'cliente', texto: '¿Y si se alarga?' });
    expect(ultimoMensaje([msgs[0]], U)).toBeNull();
    expect(ultimoMensaje([...msgs, m('5', 'pro', 'Sin problema, 60 € la hora', 4)], U)).toEqual({ de: 'pro', texto: 'Sin problema, 60 € la hora' });
  });
  it('sin el teléfono ni el correo que escribió el cliente; los del profesional se ven', () => {
    const l = [m('1', 'pro', 'Llámame al 612345678'), m('2', U, 'Soy el 698765432, ana@correo.es', 1), m('3', U, '698765432', 2)];
    expect(hilo(l, U).map(x => x.texto)).toEqual(['Llámame al 612345678', 'Soy el', 'Le pasaste tu contacto']);
    expect(ultimoMensaje(l, U)?.texto).toBe('Le pasaste tu contacto');
  });
  it('la conversación sale entera, sin acuerdos ni borrados', () => {
    const l = [m('1', 'pro', 'Hola'), m('2', 'pro', 'Me explicas la fiesta', 1), m('3', 'pro', '[[acuerdo:aceptado|ACUERDO|x]]', 2), m('4', U, 'Somos 40', 3), { ...m('5', 'pro', 'mal', 4), deleted_at: 'x' }, m('6', 'pro', 'Sí, puedo. Mi precio: desde 95 €', 5)];
    expect(hilo(l, U)).toEqual([{ de: 'pro', texto: 'Hola' }, { de: 'pro', texto: 'Me explicas la fiesta' }, { de: 'cliente', texto: 'Somos 40' }]);
  });
});

describe('precios que escribe en el chat', () => {
  it.each([
    ['Te lo dejo en 250 €', 300, [250]], ['Por 250€ sin luces o 280 euros con todo', 300, [250, 280]], ['Serían 1.200 €', 1500, [1200]],
    ['Serían 300 €', 300, []], ['Hora extra, 60 €', 300, []], ['Llego a las 20:00, somos 2', 300, []], ['llámame al 612345678', 300, []], ['', 300, []],
  ])('%s', (texto, actual, esperado) => { expect(preciosEnTexto(texto, actual)).toEqual(esperado); });
});

describe('textos al profesional', () => {
  it('duda: lo tocado y lo escrito', () => {
    expect(textoDuda(['musica', 'alarga'], '  ¿Traes   micro? ')).toBe('¿Pones la música que yo te diga?\n¿Y si la fiesta se alarga?\n¿Traes micro?');
    expect(textoDuda(['inventada'], '')).toBeNull(); expect(textoDuda([], '')).toBeNull();
    expect(textoDuda([], '[[acuerdo:aceptado|ACUERDO|x]]')!.startsWith('[[')).toBe(false); // no se cuela un acuerdo falso
    expect(textoDuda([], 'x'.repeat(2000))!.length).toBeLessThanOrEqual(400);
  });
  it('ajuste: pide otro precio, con tope si lo dice', () => {
    const t = textoAjuste(['menos_horas', 'tope'], 250)!;
    expect(t).toContain('Son menos horas'); expect(t).toContain('250 €'); expect(t).toContain('Proponer');
    expect(textoAjuste([], null)).toBeNull(); expect(textoAjuste(['tope'], null)).toContain('tope');
  });
  it('oferta: total o desde', () => {
    expect(textoOferta({ precio: 300, total: true, horas: 4, incluye: ['sonido', 'luces'], nota: null })).toBe('Sí, puedo. Mi precio: 300 € por 4 horas, con sonido y luces.');
    expect(textoOferta({ precio: 300, total: true, horas: null, incluye: null, nota: 'Llevo micro' })).toBe('Sí, puedo. Mi precio: 300 € en total. Llevo micro');
    expect(textoOferta({ precio: 1200, total: false, horas: null, incluye: null, nota: null })).toBe('Sí, puedo. Mi precio: desde 1.200 €.');
    expect(textoOferta({ precio: 1200, total: false, horas: null, incluye: null, nota: 'a'.repeat(1200) })).toHaveLength(1000);
  });
});

describe('sin confirmar', () => {
  const quiero = '2027-01-10T10:00:00Z', h = 3_600_000, t0 = Date.parse(quiero);
  it('24 horas; 3 si la fiesta es en menos de 3 días', () => {
    expect(tocaAvisarSinConfirmar(quiero, '2027-01-30', t0 + 23 * h)).toBe(false);
    expect(tocaAvisarSinConfirmar(quiero, '2027-01-30', t0 + 24 * h)).toBe(true);
    expect(tocaAvisarSinConfirmar(quiero, '2027-01-12', t0 + 2 * h)).toBe(false);
    expect(tocaAvisarSinConfirmar(quiero, '2027-01-12', t0 + 3 * h)).toBe(true);
    expect(tocaAvisarSinConfirmar(quiero, '2027-01-09', t0 + 90 * h)).toBe(false); // ya pasó
  });
});

describe('estado de la fiesta', () => {
  const f = (status: string, relevada_at: string | null = null) => ({ status, relevada_at });
  it.each([
    [[f('disponible'), f('pending')], 'abierta'], [[f('confirmed'), f('cancelled')], 'abierta'],
    [[f('pending'), f('rejected')], 'esperando'], [[f('cancelled')], 'cancelada'],
    [[f('rejected'), f('cancelled', 'x')], 'sin_nadie'], [[], 'sin_nadie'],
  ])('%j → %s', (filas, estado) => { expect(estadoFiesta(filas)).toBe(estado); });
});
