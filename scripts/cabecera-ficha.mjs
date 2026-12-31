/**
 * Cabecera de la ficha /p/:slug en el HTML que se sirve antes de que arranque React.
 *
 * Lleva las mismas clases y tamaños que pinta React (CabeceraArtistaDJ.tsx para los DJs,
 * el hero de PublicProfile.tsx para el resto). Hasta el 28 dic 2026 era un título y la
 * foto a tamaño libre: al llegar la foto empujaba el texto (CLS 0,23 en móvil) y al
 * arrancar React la cabecera cambiaba entera. Si se toca una de las dos, tocar la otra:
 * src/test/cabeceraFicha.test.tsx compara las clases.
 */
export const CLASES_DJ = {
  marco: 'max-w-6xl mx-auto px-3 sm:px-5 pt-3 sm:pt-5',
  tarjeta: 'relative overflow-hidden rounded-2xl sm:rounded-3xl min-h-[14rem] sm:min-h-[14.5rem] flex flex-col justify-end',
  fondo: 'absolute inset-0 w-full h-full object-cover scale-110',
  fila: 'relative w-full flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 p-5 sm:p-6',
  foto: 'w-24 h-24 sm:w-36 sm:h-36 rounded-full object-cover flex-shrink-0',
  nombre: 'font-black tracking-tight break-words',
};
export const CLASES_HERO = {
  marco: 'relative overflow-hidden',
  contenido: 'relative z-10 flex flex-col justify-end px-5 md:px-8 pb-8 md:pb-12',
  nombre: 'font-black tracking-tight mb-1 w-fit',
};

/**
 * Botones que ya se ven antes de que arranque React (31 dic 2026): hasta entonces había un hueco vacío. El
 * toque lo apunta index.html y lo repite src/lib/toqueGeneral.ts en el botón de React con el mismo `data-toque`.
 * Mismas clases y estilos que en PublicProfile.tsx (lo compara la prueba). Van entre comentarios `toques` para
 * que FalloCarga los quite: allí no hay quien los atienda. Solo en fichas con foto, que son las públicas.
 */
const ICONO = {
  escribir: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  seguir: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/>',
  compartir: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>',
  evento: '<path d="M5 12h14"/><path d="M12 5v14"/>',
};
export const CLASES_BOTONES = {
  escribirDJ: 'inline-flex items-center gap-1.5 text-sm font-black px-5 py-2.5 rounded-full transition-all hover:scale-105',
  seguirDJ: 'inline-flex items-center gap-1.5 text-sm font-bold px-5 py-2.5 rounded-full transition-all hover:scale-105',
  escribirHero: 'flex items-center gap-2 px-7 py-3.5 rounded-2xl font-black text-base transition-all hover:scale-105 active:scale-95',
  eventoHero: 'flex items-center gap-2 px-6 py-3.5 rounded-2xl font-black text-base transition-all hover:scale-105 active:scale-95 disabled:hover:scale-100',
  eventoBarra: 'flex-shrink-0 w-14 flex items-center justify-center rounded-2xl font-black text-base transition-all active:scale-95 disabled:active:scale-100',
  escribirBarra: 'flex-1 min-w-0 flex items-center justify-center gap-2 py-4 rounded-2xl font-black text-base leading-tight text-center transition-all active:scale-95',
};
const ORO = 'background:linear-gradient(135deg,#D4AF37,#B8941E);color:#000';
const boton = (toque, clases, estilo, px, texto, etiqueta) =>
  `<button type="button" data-toque="${toque}"${etiqueta ? ` aria-label="${etiqueta}"` : ''} class="${clases}" style="${estilo}">` +
  `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="flex-shrink-0" aria-hidden="true">${ICONO[toque]}</svg>${texto}</button>`;
const soloCopia = html => `<!--toques-->${html}<!--/toques-->`;

/** Barra fija de abajo en el móvil, con el sitio que ocupa. */
export function barraContacto() {
  return soloCopia(`<div class="md:hidden" style="height:6.5rem"></div>` +
    `<div class="fixed bottom-0 left-0 right-0 z-50 p-4 md:hidden gap-2 flex" style="background:rgba(255,255,255,0.95);border-top:1px solid rgba(0,0,0,0.07);padding-bottom:max(1rem, env(safe-area-inset-bottom))">` +
    boton('evento', CLASES_BOTONES.eventoBarra, 'background:#f5f4f0;border:1.5px solid rgba(0,0,0,0.1);color:#333', 18, '', 'Añadir a Mi evento') +
    boton('escribir', CLASES_BOTONES.escribirBarra, ORO, 18, '<span>Escríbele ahora</span>') + `</div>`);
}

const NAV = `<nav class="sticky top-0 z-50 px-5 pb-3 flex items-center justify-between" style="background:rgba(255,255,255,0.95);border-bottom:1px solid rgba(0,0,0,0.07);padding-top:max(0.75rem, env(safe-area-inset-top))">` +
  `<a href="/" class="flex items-center gap-2 text-sm font-bold tracking-widest uppercase" style="color:#333">XPEAK</a></nav>`;

const VELO_DJ = 'linear-gradient(90deg, rgba(46,32,6,0.78) 0%, rgba(46,32,6,0.45) 45%, rgba(46,32,6,0.12) 100%), linear-gradient(0deg, rgba(46,32,6,0.55) 0%, rgba(46,32,6,0) 55%)';

/**
 * `foto(ancho)` devuelve la URL de la foto a ese ancho, o null si no hay foto.
 * `esc` escapa para HTML: nombre, zona y estilos los escribe cada profesional.
 */
export function cabeceraFicha({ rol, nombre, zona, estilos, especialidad, verificado, foto, esc }) {
  if (rol === 'dj') {
    const src = foto(400);
    const inicial = (nombre || 'X').trim().charAt(0).toUpperCase();
    return NAV + `<header class="${CLASES_DJ.marco}"><div class="${CLASES_DJ.tarjeta}" style="background:linear-gradient(120deg,#E3B54F 0%,#B8941E 55%,#8B6A00 100%)">` +
      (src ? `<img src="${esc(src)}" alt="" aria-hidden="true" class="${CLASES_DJ.fondo}" style="filter:blur(10px) saturate(1.1)" />` : '') +
      `<div class="absolute inset-0" style="background:${VELO_DJ}"></div>` +
      `<div class="${CLASES_DJ.fila}"><div class="relative flex-shrink-0 self-start sm:self-auto">` +
      (src
        ? `<img src="${esc(src)}" alt="${esc(nombre)}" loading="eager" fetchpriority="high" class="${CLASES_DJ.foto}" style="border:4px solid rgba(255,255,255,0.95);box-shadow:0 10px 30px rgba(46,32,6,0.45);object-position:50% 20%" />`
        : `<div class="w-24 h-24 sm:w-36 sm:h-36 rounded-full flex items-center justify-center flex-shrink-0 text-5xl font-black" style="border:4px solid rgba(255,255,255,0.95);background:linear-gradient(135deg,#D4AF37,#B8941E);color:#fff">${esc(inicial)}</div>`) +
      `</div><div class="min-w-0"><div class="flex items-center gap-2 flex-wrap">` +
      `<h1 class="${CLASES_DJ.nombre}" style="font-size:clamp(1.9rem, 5vw, 2.75rem);line-height:1.02;color:#fff;letter-spacing:-0.02em;text-shadow:0 2px 18px rgba(46,32,6,0.5)">${esc(nombre)}</h1>` +
      (verificado ? `<span class="inline-flex items-center justify-center rounded-full" style="background:#059669;width:30px;height:30px"></span>` : '') +
      `</div><p class="text-sm sm:text-base font-semibold mt-1.5 flex items-center gap-1.5 flex-wrap" style="color:rgba(255,255,255,0.9)"><span style="color:#F3D77A">DJ</span>` +
      // El hueco de 15 px es el del icono de ubicación, para que la línea parta por el mismo sitio.
      (zona ? `<span aria-hidden="true">·</span><span aria-hidden="true" style="width:15px"></span>${esc(zona)}` : '') +
      (estilos.length ? `<span aria-hidden="true">·</span>${esc(estilos.slice(0, 3).join(', '))}` : '') +
      // Botones (Escríbele, Seguir, Compartir), los mismos que pone React. 42 px justos: si la
      // cabecera de React sale más alta, el navegador cuenta su foto como nueva y el LCP pasa
      // de ~1,2 s a cuando arranca la app (~5,5 s en 4G lento, medido el 28 dic 2026).
      `</p><div class="mt-3" style="height:42px">` + (src ? soloCopia(`<div class="flex items-center gap-2">` +
        boton('escribir', CLASES_BOTONES.escribirDJ, ORO, 15, 'Escríbele') +
        boton('seguir', CLASES_BOTONES.seguirDJ, 'background:#fff;border:1.5px solid rgba(212,175,55,0.6);color:#8B6A00', 15, 'Seguir') +
        boton('compartir', 'inline-flex items-center justify-center rounded-full transition-all hover:scale-105 active:scale-95 w-8 h-8', 'background:rgba(255,255,255,0.15);border:1px solid rgba(255,255,255,0.25);color:#fff', 14, '', 'Compartir perfil') +
        `</div>`) : '') + `</div></div></div></div></header>`;
  }
  const src = foto(1200);
  return NAV + `<div class="${CLASES_HERO.marco}" style="min-height:min(80vw, 75vh)">` +
    (src
      ? `<div class="absolute inset-0 z-0"><img src="${esc(src)}" alt="${esc(nombre)}" loading="eager" fetchpriority="high" class="relative w-full h-full object-cover" style="object-position:50% 15%" /></div>`
      : `<div class="absolute inset-0 z-0" style="background:linear-gradient(135deg, #C8820A 0%, #D4511A 35%, #C23460 65%, #8B1A6B 100%)"></div>`) +
    `<div class="absolute inset-0 z-1" style="background:linear-gradient(to bottom, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.6) 70%, rgba(0,0,0,0.9) 100%)"></div>` +
    `<div class="${CLASES_HERO.contenido}" style="min-height:min(80vw, 75vh)"><h1 class="${CLASES_HERO.nombre}" style="font-size:clamp(1.8rem, 8vw, 5rem);line-height:1.05;letter-spacing:-0.03em;color:#fff;text-shadow:0 2px 20px rgba(0,0,0,0.4)">${esc(nombre)}</h1>` +
    (especialidad ? `<div class="mb-3 max-w-[85vw] md:max-w-[80vw]"><p class="text-xs sm:text-sm font-semibold line-clamp-2 md:truncate" style="color:rgba(255,255,255,0.75)">${esc(especialidad)}</p></div>` : '') +
    // En ordenador React pone debajo etiquetas y botones: sin su sitio, el nombre daba un salto.
    `<div class="hidden md:flex items-end gap-3" style="height:108px">` + (src ? soloCopia(
      boton('escribir', CLASES_BOTONES.escribirHero, `${ORO};box-shadow:0 8px 30px rgba(212,175,55,0.4)`, 18, 'Escríbele ahora') +
      boton('evento', CLASES_BOTONES.eventoHero, 'background:#fff;border:1.5px solid rgba(0,0,0,0.12);color:#333', 18, 'Añadir a mi evento')) : '') +
    `</div></div></div>`;
}
