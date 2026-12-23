// Las rutas de App.tsx, con una cosa más: se puede pedir el código de una página antes de abrirla.
// Lo usa la animación del blog (viajeArticulo.ts) y sirve para cualquier ruta sin mantener listas.
import { isValidElement, lazy as lazyDeReact, type ComponentType, type ReactNode } from 'react';
import { createRoutesFromElements, matchRoutes, useRoutes, type RouteObject } from 'react-router-dom';

/** El `lazy` de React, que además deja a mano cómo descargar la página (`.cargar`). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- misma firma que React.lazy
export function lazy<T extends ComponentType<any>>(cargar: () => Promise<{ default: T }>) {
  return Object.assign(lazyDeReact(cargar), { cargar });
}

let rutas: RouteObject[] = [];

/** Lo mismo que <Routes>, apuntando qué rutas hay. */
export function Rutas({ children }: { children: ReactNode }) {
  rutas = createRoutesFromElements(children);
  return useRoutes(rutas);
}

/** Descarga el código de la página de esa dirección. null si no existe o no va aparte. */
export function cargarRuta(ruta: string): Promise<unknown> | null {
  const el = matchRoutes(rutas, ruta)?.at(-1)?.route.element;
  if (!isValidElement(el)) return null;
  return (el.type as { cargar?: () => Promise<unknown> }).cargar?.() ?? null;
}

/** El botón "Volver" va en el paquete principal y la animación no: aquí se deja cómo volver con ella. */
export const vueltaAnimada: { usar: ((atras: () => void) => boolean) | null } = { usar: null };
