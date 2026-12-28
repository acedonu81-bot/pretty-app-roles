// Qué fichas de profesional ve Google. Lo usan prerender-meta.mjs (etiqueta robots de cada
// /p/:slug) y update-sitemap.mjs (qué /p/:slug entran en el mapa): un solo criterio para los
// dos, porque por separado se descuadraron y hasta el 28 dic 2026 había 415 fichas sin foto,
// sin oficio o de ejemplo abiertas a Google sin estar en el sitemap.
// Cerrar no borra ni oculta nada: la ficha se sigue viendo, y se abre sola en el siguiente
// deploy en cuanto tenga foto y oficio.
export const fichaAbierta = p => p.role !== 'pending' && !!p.photo_url;

// La dirección /p/nombre es para la primera ficha con ese nombre. Con las abiertas delante,
// una vacía no le quita la suya a la buena (dos Angel La Esencia, dos Mohe Deluxe Show).
export const abiertasPrimero = filas => [
  ...filas.filter(fichaAbierta),
  ...filas.filter(p => !fichaAbierta(p)),
];
