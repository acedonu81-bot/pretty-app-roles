import { CONVENIO_DJ } from '@/data/preciosDjFuentes';

/**
 * Sueldos mínimos de una discoteca: convenio estatal de salas de fiesta y
 * discotecas, tablas de 2026 (BOE-A-2026-10862, 20 may 2026). En bruto.
 * `dia` es para contratos de menos de 7 días y ya lleva la parte de las pagas
 * extra. No hay ninguna fuente seria sobre la comisión por persona o por lista:
 * las guías lo dicen en vez de dar una cifra (27 dic 2026).
 */
export const CONVENIO = {
  rrpp: { puesto: 'Relaciones públicas y atención al público', dia: '80,06 €', mes: '1.398,89 €' },
  bartender: { puesto: 'Bartender (barra)', dia: '83,61 €', mes: '1.460,85 €' },
  cocteleria: { puesto: 'Bartender de coctelería', dia: '89,29 €', mes: '1.560,01 €' },
  control: { puesto: 'Personal de control, admisión y taquilla', dia: '80,06 €', mes: '1.398,89 €' },
  animadorSala: { puesto: 'Animador o animadora de sala', dia: '80,06 €', mes: '1.398,89 €' },
  calle: { puesto: 'Animador o animadora de calle', dia: '71,16 €', mes: '1.243,46 €' },
  guardarropa: { puesto: 'Guardarropa y limpieza', dia: '71,16 €', mes: '1.243,46 €' },
  jefeAdmision: { puesto: 'Jefe o jefa de admisión', dia: '97,85 €', mes: '1.709,75 €' },
  jefeSala: { puesto: 'Jefe o jefa de sala', dia: '115,65 €', mes: '2.020,61 €' },
  segundoJefe: { puesto: 'Segundo jefe o jefa de sala', dia: '88,96 €', mes: '1.554,32 €' },
  sonido: { puesto: 'Oficial de sonido o iluminación', dia: '102,31 €', mes: '1.787,46 €' },
  djResidente: { puesto: 'DJ residente', dia: CONVENIO_DJ.residenteDia, mes: CONVENIO_DJ.residenteMes },
} as const;

export type PuestoConvenio = keyof typeof CONVENIO;
export const URL_CONVENIO = CONVENIO_DJ.url;

/** Frase corta para respuestas: siempre las mismas cifras. */
export const rrppConvenio = `Si la sala lo contrata, el convenio estatal de discotecas marca un mínimo de ${CONVENIO.rrpp.dia} brutos por día suelto o ${CONVENIO.rrpp.mes} al mes (tablas de 2026, BOE)`;
export const calleConvenio = `Quien trabaja en la calle captando público tiene un mínimo de ${CONVENIO.calle.dia} por día suelto`;
