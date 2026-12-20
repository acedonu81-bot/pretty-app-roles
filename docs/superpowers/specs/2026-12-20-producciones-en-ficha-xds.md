# Ficha XDS: «Mis producciones» en la ficha del directorio (20 dic 2026)

Estado: **hecha después de construirla y desplegarla** (Daniel la pidió directamente el 18 dic; la ficha se escribe el 20 dic, con lo ya publicado). Se puntúa como si fuera nueva.

## 1. Idea, usuario, problema
- **Idea:** el artista (DJ, grupo, artista) enseña sus producciones en su tarjeta del directorio y quien la mira las escucha con un toque, sin salir de la página.
- **Usuario afectado:** organizadores que comparan DJs y grupos en `/directorio/dj` y `/directorio/grupos`; artistas que quieren enseñar su música donde se decide.
- **Problema:** para saber cómo suena alguien hay que entrar a su perfil o a su plataforma. Eso corta la comparación entre varios.

## 2. Gate eliminatorio (mínimo 4 en las tres)
| Criterio | Nota | Pasa |
|---|---|---|
| Confianza | 4 | Sí |
| Problema real | 3 | **No** |
| Valor usuario | 3 | **No** |

**El gate no se supera.** Según el XDS, no se construye: backlog o replantear. Ya está construido y en producción, así que lo que se decide abajo es qué hacer con ello.

## 3. Matriz (nota 1-5 × peso)
| Criterio | Peso | Nota | Puntos |
|---|---|---|---|
| Confianza | 5 | 4 | 20 |
| Problema real | 5 | 3 | 15 |
| Valor usuario | 5 | 3 | 15 |
| Efecto dominó | 4 | 3 | 12 |
| Diferenciación | 4 | 3 (pendiente) | 12 |
| Demanda validada | 3 | 1 | 3 |
| Oferta suficiente | 3 | 1 | 3 |
| Timing | 3 | 3 | 9 |
| Escalabilidad | 3 | 4 | 12 |
| Comunidad | 3 | 3 | 9 |
| Monetización ética | 2 | 3 | 6 |
| Desarrollo | 2 | 4 | 8 |
| Riesgo inverso (5 = controlado) | 5 | 3 | 15 |
| **Total** | | | **139 / 235 = 59,1** |

## 4. Evidencias (Supabase, 20 dic 2026)
Las cifras no excluyen cuentas de admin ni de prueba: no hay marca fiable para separarlas. Cuentan perfiles con `is_seed = false`.

- **Oferta (solo producciones, no sesiones):** 107 DJs (71 en el directorio) y 13 grupos (11 en el directorio). 11 DJs tienen algo en el campo de producciones, pero mirando los títulos solo **6 son producciones propias** (canciones o lanzamientos): Alvany Music, Dj Suburbia (1 de 4), Martí Calle, Ricardo López Blanco (2), DJ VIZARD y Djsake. Los otros cuatro DJs (GuimoX, NEXREM, DJ Ávila, Afro Latin Vibes) y tres de las cuatro de Suburbia son sesiones, mixes o vídeos de gira, que van en otro sitio. Daniel Torrez tiene el Bandcamp de Djsake. **0 grupos** (el panel estaba cerrado a grupos hasta el 20 dic).
- **Demanda:** no hay ningún dato sobre gente que quiera escuchar las producciones de un artista. Las escuchas de sesiones no sirven como prueba de esta función y no se cuentan.
- **Alcance:** 1.340 visitas a perfiles `/p/…` y 167 a `/directorio/dj` en 30 días. La mayoría entra por el perfil, donde las producciones ya se veían antes; la ficha del directorio llega a una parte pequeña.
- **Medición:** hay **0 eventos** de analítica sobre producciones. Hoy no se puede saber cuánta gente las reproduce.
- **Problema real (3):** el motivo es una petición de Daniel y la lógica del directorio. No hay datos de usuarios que digan que no pueden escuchar a un DJ antes de contactar. Por eso no llega a 4.
- **Valor usuario (3):** el valor para el artista es plausible; para el organizador, sin probar.
- **Diferenciación (3, pendiente):** no se ha comparado con otros directorios.
- **Técnica:** reproductores comprobados en xpeak.es el 20 dic: YouTube, Spotify, SoundCloud, Mixcloud, Deezer, Beatport y canciones de Apple Music. Bandcamp, Traxsource, Patreon y los álbumes de Apple Music abren su enlace.

## 5. Death Line y mitigación
- **Death Line:** a **10 ene 2027** (tres semanas tras la noticia a 213 usuarios), si hay **menos de 15 artistas con producciones propias (no sesiones)** o **menos de 20 reproducciones de visitantes** (sin contar al propio artista ni a los admins), la pestaña sale del directorio.
- **Mitigación:**
  1. Medir: añadir un evento de analítica al pulsar una producción en la ficha (hoy no existe). Sin él, la Death Line no se puede comprobar.
  2. La noticia con push ya salió el 20 dic.
  3. Si no se cumple, se retira solo la pestaña del directorio. Las producciones siguen en el perfil, donde ya estaban.
- **Riesgos que sí se controlan:** los reproductores solo cargan al pulsar, no al abrir la página. Un enlace caído solo deja ese reproductor en blanco. El límite de 5 producciones y la política de contenido evitan abusos masivos.
- **Riesgos que quedan:** no se comprueba que la música sea del artista que la sube (un enlace ajeno o con derechos de otros), y las plataformas pueden cambiar sus reproductores.

## 6. Veredicto
**59,1 → banda <60: descartar o replantear.** El gate falla en Problema real y Valor usuario.

**Recomendación:**
- **Mantenerlo publicado solo como experimento**, porque ya está hecho y el coste de mantenerlo es bajo, con la Death Line de arriba. Replantear si no hay uso: el campo de producciones se mezcla con sesiones y vídeos, y habría que dejar claro qué va en cada sitio.
- **No invertir más** hasta el 10 ene: ni más plataformas, ni la lectura de Bandcamp desde el servidor, ni más animación.
- **Añadir primero la medición** de reproducciones.
- Revisar con los datos el 10 ene 2027.

## Pregunta obligatoria: ¿esto hace que organizadores y profesionales confíen más en XPEAK?
En parte. Oír a un artista de verdad antes de contactarle da una prueba directa de calidad que un texto no da (confianza 4). Pero si los artistas no suben música o nadie la escucha, no cambia nada. Eso es lo que hay que medir.
