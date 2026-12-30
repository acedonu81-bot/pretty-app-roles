// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { minuto, punto } from './Avance';
import { alAbrir } from './MiFiesta';
import { llamar, medir, type Fiesta, type Pro } from './api';
import { archivoCalendario, citaDe, enlaceCalendario } from './reglas';
import { crearMuestra, sabado } from './muestra';
import { fuenteDe } from './sonido';
import { cuantos, faltan, fechaCorta, fechaLarga, hora, trae, trasPrecio, tuEvento } from './textos';

const pro = (o: Partial<Pro> = {}): Pro => ({ id: 'a', nombre: 'Jonny', rol: 'dj', fotos: [], sesiones: [], audio: null, sesionElegida: null, precio: 300, desde: false, horas: 4, incluye: [], nota: '',
  situacion: 'libre', oferta: 0, otraFecha: null, otraCiudad: null, tarda: false, mensaje: null, otrosPrecios: [], apartado: false, cubierto: false, ...o });
const fiesta = (...pros: Pro[]): Fiesta => ({ ok: true, estado: 'abierta', evento: 'Cumpleaños', fecha: '2027-01-16', ciudad: 'Madrid', horario: '', servicio: 'dj', canal: 'whatsapp', pendientes: 0, pros });

describe('a quién enseña al abrir', () => {
  it('sin elegir a nadie, al primero', () => expect(alAbrir(fiesta(pro(), pro({ id: 'b' })))).toEqual({ pos: 0, fin: null }));
  it('si ya eligió, su elección', () => expect(alAbrir(fiesta(pro(), pro({ id: 'b', situacion: 'elegido' })))).toEqual({ pos: 1, fin: 'b' }));
  it('el confirmado manda sobre el elegido', () => expect(alAbrir(fiesta(pro({ situacion: 'elegido' }), pro({ id: 'b', situacion: 'confirmado' }))).fin).toBe('b'));
  it('si uno le propone algo, primero eso', () => expect(alAbrir(fiesta(pro({ situacion: 'elegido' }), pro({ id: 'b', situacion: 'propone' })))).toEqual({ pos: 1, fin: null }));
  it('una propuesta de alguien ya cubierto no tapa al confirmado', () => expect(alAbrir(fiesta(pro({ situacion: 'confirmado' }), pro({ id: 'b', situacion: 'propone', cubierto: true }))).fin).toBe('a'));
  it('con el DJ elegido y un mago por decidir, el mago', () => expect(alAbrir(fiesta(pro({ situacion: 'confirmado' }), pro({ id: 'b', rol: 'mago' })))).toEqual({ pos: 1, fin: null }));
});

describe('textos', () => {
  it('evento', () => { expect(tuEvento('Cumpleaños')).toBe('tu cumpleaños'); expect(tuEvento('')).toBe('tu fiesta'); });
  it('fechas sin bailar un día', () => { expect(fechaCorta('2027-01-16')).toBe('16 de enero'); expect(fechaLarga('2027-01-16')).toBe('sábado 16 de enero'); expect(fechaLarga('2027-03-28')).toBe('domingo 28 de marzo'); });
  it('hora', () => { expect(hora('De 20:00 a 00:00')).toBe('20:00 a 00:00'); });
  it('precio', () => { expect(trasPrecio(pro())).toBe('por 4 horas'); expect(trasPrecio(pro({ horas: 1 }))).toBe('por 1 hora'); expect(trasPrecio(pro({ horas: null }))).toBe('precio total'); expect(trasPrecio(pro({ desde: true }))).toBe('precio orientativo'); });
  it('lo que trae', () => { expect(trae(pro({ incluye: ['sonido', 'luces'], nota: 'House' }))).toBe('Trae sonido y luces. House.'); expect(trae(pro({ nota: '¡Nos vemos!' }))).toBe('¡Nos vemos!'); expect(trae(pro())).toBe(''); });
  it('cuántos', () => { expect([2, 3, 5, 9].map(cuantos)).toEqual(['los dos', 'los tres', 'los cinco', 'los 9']); expect(faltan(0)).toBe(''); expect(faltan(1)).toMatch(/^Queda un/); });
});

describe('sesión', () => {
  it('solo de quien hace música', () => { const s = { sesiones: ['https://soundcloud.com/a/b'] }; expect(fuenteDe(pro(s))).toEqual({ url: s.sesiones[0], archivo: false }); expect(fuenteDe(pro({ ...s, rol: 'mago' }))).toBeNull(); expect(fuenteDe(pro())).toBeNull(); });
  it('un enlace que no es de música no se abre', () => expect(fuenteDe(pro({ sesiones: ['https://malo.example/x.mp3'] }))).toBeNull());
});

describe('avanzar la sesión', () => {
  it('minutos', () => expect([0, 65.9, 3600, 5566].map(minuto)).toEqual(['0:00', '1:05', '1:00:00', '1:32:46']));
  it('el dedo fuera de la onda se queda en el borde', () => expect([punto(50, 100, 200), punto(200, 100, 200), punto(900, 100, 200), punto(5, 0, 0)]).toEqual([0, 0.5, 1, 0]));
});

describe('muestra', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('ninguna acción sale a la red', async () => {
    const red = vi.fn(); vi.stubGlobal('fetch', red); vi.stubGlobal('XMLHttpRequest', red);
    const v = await llamar('muestra', 'ver') as Fiesta;
    expect(v.muestra).toBe(true); expect(v.pros).toHaveLength(3);
    for (const [a, c] of [['duda', { id: 'uno', opciones: ['musica'], texto: 'Hola' }], ['ajuste', { id: 'uno', opciones: ['tope'], tope: 200 }], ['quiero', { id: 'uno', precio: 300, oferta: 0 }], ['ninguno', { motivos: [] }], ['ver', { refresco: true }]] as const)
      expect((await llamar('muestra', a, c)).ok).toBe(true);
    medir('muestra', 'escucha', 'uno');
    expect(red).not.toHaveBeenCalled();
  });
  it('elige, le confirman y el resto queda cubierto', () => {
    const m = crearMuestra();
    expect((m('quiero', { id: 'dos', precio: 260 }) as Fiesta).pros[1].situacion).toBe('elegido');
    const f = m('ver', {}) as Fiesta;
    expect(f.pros.map(p => [p.situacion, p.cubierto])).toEqual([['libre', true], ['confirmado', false], ['libre', true]]);
    expect((m('quiero', { id: 'uno', precio: 300 }) as Fiesta).aviso).toBe('cubierta');
  });
  it('pide ajuste y le contestan con otro precio', () => { const m = crearMuestra(); m('ajuste', { id: 'dos', opciones: ['menos_horas'] }); expect((m('ver', {}) as Fiesta).pros[1].otrosPrecios).toEqual([220]); });
  it('siempre un sábado por venir', () => expect(['2026-12-30', '2027-01-02', '2027-02-14'].map(d => sabado(new Date(`${d}T10:00:00`)))).toEqual(['2027-01-16', '2027-01-16', '2027-03-06']));
});

describe('calendario', () => {
  const c = citaDe({ evento: 'Cumpleaños', horario: 'De 20:00 a 00:00', nombre: 'DJ, S.L.; \\x', fecha: '2026-12-31', ciudad: 'Madrid' });
  it('todo el día, también en fin de año', () => { const t = archivoCalendario(c, 'x'); expect(t).toContain('DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101'); expect(t).toContain('SUMMARY:Cumpleaños con DJ\\, S.L.\\; \\\\x'); });
  it('un salto de línea no mete líneas nuevas en el archivo', () => expect(archivoCalendario({ ...c, ciudad: 'Madrid\nATTENDEE:x' }, 'x')).not.toMatch(/^ATTENDEE/m));
  it('Google', () => expect(new URL(enlaceCalendario(c)).searchParams.get('dates')).toBe('20261231/20270101'));
});
