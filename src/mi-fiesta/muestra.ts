// xpeak.es/mi-fiesta?t=muestra: la página entera con datos inventados, para enseñarla y tocarla toda.
// No llama al servidor: no se guarda ni se avisa a nadie. Al recargar, empieza de nuevo.
import type { Aviso, Fiesta, Pro, Respuesta } from './api';
import { AJUSTES, DUDAS } from './reglas';

const ALMACEN = 'https://auth.xpeak.es/storage/v1/object/public/audio-sessions/8570ba10-5e38-4a4a-a934-849bbe30924b/';
const pro = (o: Partial<Pro>): Pro => ({
  id: '', nombre: '', rol: 'dj', fotos: [], sesiones: [], audio: null, sesionElegida: null, precio: 300, desde: false, horas: 4, incluye: ['sonido'], nota: '',
  situacion: 'libre', oferta: 0, otraFecha: null, otraCiudad: null, tarda: false, mensaje: null, otrosPrecios: [], apartado: false, cubierto: false, ...o,
});

/** Un sábado de dentro de dos o tres semanas. */
export function sabado(hoy = new Date()): string {
  const d = new Date(Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 14, 12));
  d.setUTCDate(d.getUTCDate() + ((6 - d.getUTCDay() + 7) % 7));
  return d.toISOString().slice(0, 10);
}

export function crearMuestra() {
  let espera: (() => void) | null = null; // lo que «contesta» el DJ la próxima vez que se mire
  const f: Fiesta = {
    ok: true, muestra: true, estado: 'abierta', evento: 'Cumpleaños', fecha: sabado(), ciudad: 'Madrid', horario: 'De 20:00 a 00:00', servicio: 'dj', canal: 'whatsapp', pendientes: 0,
    pros: [
      pro({ id: 'uno', nombre: 'Daniel Torrez', fotos: [`${ALMACEN}photo-1783424557960-1000000602.JPG`, `${ALMACEN}portfolio/1793102003284-0-150804.jpg`, `${ALMACEN}portfolio/1793102004229-1-145707.jpg`],
        sesiones: [`${ALMACEN}sessions/1798219160000-Live_At_3.mp3`], incluye: ['sonido', 'luces'], nota: 'House y comercial. La hora extra son 60 €' }),
      pro({ id: 'dos', nombre: 'DJ Ejemplo', fotos: ['/images/portada/mesa-dj.jpg'], sesiones: ['https://soundcloud.com/daninunez/athomemonchito1-0-wav-mp3'], precio: 260, nota: 'Reggaetón y éxitos de siempre' }),
      pro({ id: 'tres', nombre: 'DJ Prueba', fotos: ['/images/blog/dj-boda-precio.jpg'], sesiones: ['https://hearthis.at/leinadj/vulcano-3/'], precio: 340, desde: true, horas: null, incluye: [], nota: '' }),
    ],
  };
  const da = (aviso?: Aviso): Respuesta => ({ ...structuredClone(f), ...(aviso ? { aviso } : {}) });
  return (accion: string, c: Record<string, unknown>): Respuesta => {
    const p = f.pros.find(x => x.id === c.id);
    if (accion === 'ver') { const e = espera; espera = null; e?.(); return da(); }
    if (accion === 'ninguno') {
      if (f.pros.some(x => x.situacion === 'confirmado')) return da('confirmado');
      espera = null;
      f.pros.forEach(x => { x.apartado = true; x.situacion = 'libre'; });
      return da('buscando');
    }
    if (!p) return { ok: false, motivo: 'accion' };
    if (accion === 'quiero') {
      if (p.situacion === 'confirmado') return da('confirmado');
      if (p.cubierto) return da('cubierta');
      f.pros.forEach(x => { x.situacion = 'libre'; x.apartado = false; });
      Object.assign(p, { situacion: 'elegido', precio: c.precio, desde: false, otrosPrecios: [] });
      espera = () => { p.situacion = 'confirmado'; f.pros.forEach(x => { x.cubierto = x !== p; }); };
      return da('propuesto');
    }
    const textos = [...((c.opciones as string[]) ?? []).map(o => ({ ...DUDAS, ...AJUSTES } as Record<string, string>)[o]), String(c.texto ?? '').trim(), c.tope ? `Mi tope son ${c.tope} €.` : ''].filter(Boolean);
    p.mensaje = { de: 'cliente', texto: textos.join(' ') }; p.hilo = [...(p.hilo ?? []), p.mensaje];
    if (accion === 'ajuste' && p.situacion === 'libre') {
      const menos = Math.round((p.precio ?? 300) * 0.85 / 10) * 10;
      espera = () => { p.mensaje = { de: 'pro', texto: `Te lo puedo dejar en ${menos} €. ¿Cómo lo ves?` }; p.hilo = [...(p.hilo ?? []), p.mensaje]; p.otrosPrecios = [menos]; };
    }
    return da('enviado');
  };
}
