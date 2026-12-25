import { frase, fechaLarga, type DatosInvitacion } from './reglas';
import type { Pieza } from './plantillas/tipos';

export const escapar = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
export const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function hacerPieza(d: DatosInvitacion, viva: boolean): Pieza {
  const nombre = d.nombre.trim() || 'Tu nombre';
  const palabras = nombre.split(/\s+/);
  const larga = Math.max(...palabras.map(p => [...p].length));
  const cabe = [...palabras[0]].length <= 12;
  const dia: Pieza['dia'] = (o, may) => escapar((may ? mayuscula : (x: string) => x)(fechaLarga(d.fecha, o) || '?'));
  return {
    nombre: escapar(nombre),
    frase: escapar(frase(d)),
    fecha: escapar(mayuscula(fechaLarga(d.fecha)) || 'Fecha por poner'),
    hora: escapar(d.hora || '--:--'),
    lugar: escapar(d.lugar.trim() || 'Lugar por poner'),
    iniciales: escapar(palabras.filter(p => [...p].length > 1 || palabras.length === 1).slice(0, 2).map(p => [...p][0].toUpperCase()).join('') || [...nombre][0]),
    letras: (cabe ? [...palabras[0]] : palabras.slice(0, 3).map(p => [...p][0])).map(c => escapar(c.toUpperCase())),
    resto: escapar(cabe ? (palabras.length > 1 ? `${palabras.slice(1).join(' ')} ` : '') : `${nombre} `),
    cuerpo: (max, ancho) => `${Math.min(max, ancho / Math.max(larga, 1), palabras.length > 3 ? max * 0.7 : max).toFixed(1)}cqw`,
    dia,
    boton: (clase, etiqueta, contenido, estilo = '') => viva
      ? `<button type="button" class="${clase}" aria-label="${escapar(etiqueta)}" style="${estilo}">${contenido}</button>`
      : `<span class="${clase}" style="${estilo}">${contenido}</span>`,
  };
}
