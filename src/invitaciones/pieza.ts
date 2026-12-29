import { frase, fechaLarga, type DatosInvitacion } from './reglas';
import type { Pieza } from './plantillas/tipos';

export const escapar = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
export const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// Letras como se ven: una familia de emoji es una, no siete.
const trocear = (s: string): string[] => {
  const S = (Intl as unknown as { Segmenter?: new (l: string, o: object) => { segment: (t: string) => Iterable<{ segment: string }> } }).Segmenter;
  return S ? Array.from(new S('es', { granularity: 'grapheme' }).segment(s), x => x.segment) : [...s];
};

export function hacerPieza(d: DatosInvitacion, viva: boolean): Pieza {
  const nombre = d.nombre.trim() || 'Tu nombre';
  const palabras = nombre.split(/\s+/);
  const larga = Math.max(...palabras.map(p => trocear(p).length));
  const cabe = trocear(palabras[0]).length <= 12;
  const dia: Pieza['dia'] = (o, may) => escapar((may ? mayuscula : (x: string) => x)(fechaLarga(d.fecha, o) || '?'));
  return {
    nombre: escapar(nombre),
    frase: escapar(frase(d)),
    edad: d.tipo === 'Cumpleaños' && /^\d{1,3}$/.test(d.edad) ? d.edad : '',
    fecha: escapar(mayuscula(fechaLarga(d.fecha)) || 'Fecha por poner'),
    hora: escapar(d.hora || '--:--'),
    lugar: escapar(d.lugar.trim() || 'Lugar por poner'),
    iniciales: escapar(palabras.filter(p => trocear(p).length > 1 || palabras.length === 1).slice(0, 2).map(p => trocear(p)[0].toUpperCase()).join('') || trocear(nombre)[0]),
    letras: (cabe ? trocear(palabras[0]) : palabras.slice(0, 3).map(p => trocear(p)[0])).map(c => escapar(c.toUpperCase())),
    resto: escapar(cabe ? (palabras.length > 1 ? `${palabras.slice(1).join(' ')} ` : '') : `${nombre} `),
    cuerpo: (max, ancho) => `${Math.min(max, ancho / Math.max(larga, 1), max * (trocear(nombre).length > 24 ? 0.6 : trocear(nombre).length > 16 ? 0.72 : 1)).toFixed(1)}cqw`,
    segun: (una, dos, mas) => [una, dos, mas][Math.min(palabras.length, 3) - 1],
    dia,
    boton: (clase, etiqueta, contenido, estilo = '') => viva
      ? `<button type="button" class="${clase}" aria-label="${escapar(etiqueta)}" style="${estilo}">${contenido}</button>`
      : `<span class="${clase}" style="${estilo}">${contenido}</span>`,
  };
}
