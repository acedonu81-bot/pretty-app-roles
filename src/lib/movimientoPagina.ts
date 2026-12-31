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
  apunte?: Apunte | null;
};

/**
 * "Me apunto" (2 dic 2026, docs/superpowers/specs/2026-12-02-movimiento-me-apunto-design.md).
 * Lo decide el servidor (movimiento_apunte). A profesional y base solo les llega `abierta`;
 * `clave` solo llega si `puede`.
 */
export type Apunte = { abierta: boolean; puede?: boolean; apuntado?: boolean; plazas?: number; si?: number; clave?: string };

export type BloqueApunte = 'apuntarse' | 'apuntado' | 'candado';

export function bloqueApunte(a: Apunte | null | undefined, nivel: Nivel): BloqueApunte | null {
  if (!a) return null;
  if (a.apuntado) return 'apuntado';
  if (nivel === 'premium') return a.puede ? 'apuntarse' : null;
  return a.abierta ? 'candado' : null;
}

export function textoSi(si: number): string {
  if (si <= 0) return 'Nadie ha dicho que puede todavía';
  return si === 1 ? 'Solo 1 profesional ha dicho que puede' : `Solo ${si} profesionales han dicho que pueden`;
}

export const textoPlazas = (n: number): string => (n === 1 ? 'Queda 1 plaza' : `Quedan ${n} plazas`);

const CTA: Record<Exclude<Nivel, 'premium'>, { titulo: string; texto: string; boton: string }> = {
  base: {
    titulo: 'Contesta a estos clientes',
    texto: 'Con el plan Profesional contestas a las solicitudes que te lleguen y te apuntas a todas las ofertas.',
    boton: 'Contesta a clientes con Profesional · 6,99 €',
  },
  profesional: {
    titulo: 'Mira lo que piden de verdad',
    texto: 'Con Premium tienes prioridad en las solicitudes de tu zona, te apuntas después a las que tienen pocas respuestas y ves la música y cuántos ya están hablando.',
    boton: 'Sube a Premium · 14,99 €',
  },
};

/** Bloque del plan para cada nivel; null en Premium (no se le vende nada). */
export function ctaDe(n: Nivel, necesitaPlan = true): { titulo: string; texto: string; boton: string } | null {
  // Quien contesta sin plan no necesita Profesional para eso: se le ofrece Premium (31 dic 2026).
  return n === 'premium' ? null : CTA[n === 'base' && !necesitaPlan ? 'profesional' : n];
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
