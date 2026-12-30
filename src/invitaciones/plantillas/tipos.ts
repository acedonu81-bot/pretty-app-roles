import type { IdPlantilla, Tipo } from '../reglas';

/** Lo que recibe una plantilla. Todos los textos llegan ya escapados: se pueden pegar en el HTML. */
export interface Pieza {
  nombre: string; frase: string; /** Vacía si no es un cumpleaños. */ edad: string; fecha: string; hora: string; lugar: string; iniciales: string;
  /** Para pintar el nombre letra a letra; `resto` es lo que no cabe en letras. */
  letras: string[]; resto: string;
  /** Tamaño de letra para que la palabra más larga del nombre quepa: máximo y ancho útil, en cqw. */
  cuerpo: (max: number, ancho: number) => string;
  /** Valor según las palabras del nombre: una, dos, o tres y más. */
  segun: (una: number, dos: number, mas: number) => number;
  dia: (o: Intl.DateTimeFormatOptions, mayuscula?: boolean) => string;
  /** Pieza que se puede tocar en la invitación viva; en una miniatura es solo un dibujo. */
  boton: (clase: string, etiqueta: string, contenido: string, estilo?: string) => string;
}

/** Una plantilla es este archivo y su línea en index.ts. Medidas en cqw: la miniatura y la real son la misma. */
export interface Plantilla {
  id: IdPlantilla; nombre: string; resumen: string;
  ejemplo: { tipo: Tipo; nombre: string; edad: string; hora: string };
  tema: Record<string, string>;
  html: (p: Pieza) => string;
  /** Lo que tapa la portada hasta que el invitado la abre. */
  apertura?: (p: Pieza) => string;
  css: string;
}
