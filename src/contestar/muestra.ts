// xpeak.es/contestar?t=muestra: la página con datos inventados. No guarda ni avisa a nadie.
// ?t=muestra-boda, muestra-sinplan, muestra-elegida, muestra-cerrada y muestra-pasada enseñan los otros casos.
import type { Estado, Respuesta, Solicitud } from './api';
import { sabado } from '../mi-fiesta/muestra';

export function crearMuestra(t: string) {
  const cual = t.split('-')[1] ?? '';
  const s: Solicitud = {
    ok: true, muestra: true, estado: (['elegida', 'cerrada', 'pasada'].includes(cual) ? cual : 'abierta') as Estado, aviso: null, sinPlan: cual === 'sinplan', rapida: false, confirmada: false,
    cliente: 'Ana', pro: 'Daniel Torrez', fecha: sabado(), lugar: 'Madrid', tipo: 'Cumpleaños', servicio: 'dj', horario: 'De 20:00 a 00:00', horas: 4,
    personas: '30 a 80', musica: 'Comercial, Reggaetón y urbano', mensaje: 'Cumplo 40 y quiero que la gente baile. Es en un local con terraza.',
    musica_equipo: true, precio: cual === 'elegida' ? 300 : null, precioFicha: 300, horasPuestas: cual === 'elegida' ? 4 : null, incluye: [], nota: '',
    ...(cual === 'boda' ? { tipo: 'Boda', cliente: 'Lucía', lugar: 'Alcalá de Henares', horario: 'De 22:30 a 02:30', personas: '80 a 150', musica: 'Remember, disco y pachanga', mensaje: '' } : {}),
  };
  return (accion: string, c: Record<string, unknown>): Respuesta => {
    if (accion === 'puedo') Object.assign(s, { estado: 'puede', aviso: 'dicho', rapida: s.estado === 'abierta', precio: Number(c.precio), horasPuestas: Number(String(c.horas).replace(',', '.')) || null, incluye: c.incluye, nota: c.nota });
    else if (accion === 'nopuedo') Object.assign(s, { estado: 'nopuede', aviso: 'dicho' });
    else s.aviso = null;
    return { ...s };
  };
}
