// Página de Movimiento reciente (2 dic 2026, docs/superpowers/specs/2026-12-02-movimiento-
// reciente-pagina-design.md). Lo que cada plan no ve lo quita el servidor
// (movimiento_reciente_pagina); aquí solo se decide qué texto y qué filtro pintar.

export type Nivel = 'base' | 'profesional' | 'premium';

export type FilaPagina = {
  tipo: 'solicitud' | 'oferta' | 'contacto';
  servicio: string | null;
  lugar: string | null;
  creado: string;
  detalle: Record<string, unknown> | null;
  oculto: string[];
  muestra: boolean;
};

const CTA: Record<Exclude<Nivel, 'premium'>, { titulo: string; texto: string; boton: string }> = {
  base: {
    titulo: 'Contesta a estos clientes',
    texto: 'Con el plan Profesional contestas a las solicitudes que te lleguen y te apuntas a todas las ofertas.',
    boton: 'Contesta a clientes con Profesional · 6,99 €',
  },
  profesional: {
    titulo: 'Mira lo que piden de verdad',
    texto: 'Con Premium ves la solicitud entera (horario, música y cuántos ya están hablando) y tienes prioridad en las solicitudes de tu zona.',
    boton: 'Sube a Premium · 14,99 €',
  },
};

/** Bloque del plan para cada nivel; null en Premium (no se le vende nada). */
export function ctaDe(n: Nivel): { titulo: string; texto: string; boton: string } | null {
  return n === 'premium' ? null : CTA[n];
}

/** Menos de 24 h desde que se creó. */
export function esNuevaHoy(creado: string, ahora: Date = new Date()): boolean {
  const ms = ahora.getTime() - new Date(creado).getTime();
  return ms >= 0 && ms < 24 * 3600 * 1000;
}

const normal = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

export function filtrar(
  filas: FilaPagina[],
  f: { ambito: 'cerca' | 'todo'; ciudad: string | null; oficio: string | null },
): FilaPagina[] {
  const ciudad = f.ambito === 'cerca' && f.ciudad?.trim() ? normal(f.ciudad) : null;
  return filas.filter(x =>
    (!ciudad || normal(x.lugar ?? '').includes(ciudad)) &&
    (!f.oficio || x.servicio === f.oficio));
}

export function oficiosDeFilas(filas: FilaPagina[]): string[] {
  return [...new Set(filas.map(f => f.servicio).filter((s): s is string => !!s))];
}
