# Directos: puntos, regalo y portada (borrador para aprobar)

Fecha: 15 dic 2026. Estado: pendiente de aprobación de Daniel. No hay código escrito.

## Intención
Dar vida a la web: que los profesionales emitan más directos y que quien entre vea a un profesional trabajando. A cambio, un sistema de puntos con un regalo de agradecimiento (5-6 €) y mucha visibilidad mientras emiten. Es también un argumento de venta para captar profesionales.

## Objetivos
- Un directo válido suma 100 puntos; a los 1000 hay un regalo.
- Mientras hay un directo en marcha, sale en la portada (opción C: el directo es el fondo de la cabecera) y el profesional sube al 4.º puesto de su directorio, por detrás de los más escuchados.
- El panel (Directo) enseña primero los directos en marcha y después "Sube tu directo", con los beneficios y la barra de puntos.
- El texto dice que los directos se revisan.

## No objetivos
- XPEAK no emite ni graba: sigue enlazando Twitch/YouTube/Hearthis.
- No hay verificación automática de que el profesional emita de verdad (no hay API de Twitch). La revisión es manual.
- Sin tienda de puntos ni canjes: un único regalo a los 1000.

## Anti-objetivos (sería un fallo aunque funcione)
- Que un directo falso (aviso encendido sin emitir) ocupe la portada.
- Que la portada pierda el botón de pedir presupuesto o cargue más lenta cuando nadie emite.

## Reglas decididas por Daniel
- Duración mínima de 59 minutos para puntuar.
- Máximo un directo que puntúa por semana.
- 100 puntos por directo; regalo a los 1000 (unas 10 semanas, 2 meses y medio).
- Regalo a los 1000 puntos: 2 meses de plan Premium gratis (si ya es Premium, se le añaden al que tiene) más una insignia visible en su ficha «Rey del directo» (nombre elegido por Daniel). Coste en efectivo: cero; valor sobre el papel 29,98 € por persona. Estimación: 4-5 personas.
- Segunda vez que llega a 1000: descuento en el plan anual (el regalo de la primera vez son los 2 meses de Premium).
- Landing: opción C. Panel: primero ver directos, luego subir el tuyo, con beneficios.
- Texto visible: los directos se revisarán.

## Cómo está hoy (leído en el código)
- `profiles` guarda `is_live`, `stream_url`, `live_started_at`, `live_ends_at`. El profesional elige 1 a 4 h y se apaga solo. Tope de 4 h en el servidor.
- Hearthis no se puede incrustar (solo audio, abre fuera): no puede ser el fondo de la portada.
- `puedeHacerDirecto`: todos los roles menos empresario y particular.
- Ya existen `DirectoView`, `useDirectoAhora`, `DirectoPlayer`, `PildoraDirecto`, `AdminDirectos`, `EmbedDiferido`.

## Decisiones propias (a revisar por Daniel)
1. Un directo puntúa si dura 59 min o más entre `live_started_at` y su cierre (manual o por caducidad). Se puede emitir más veces, pero solo cuenta una por semana natural (lunes a domingo, hora de Madrid).
2. Los puntos se guardan en una tabla de apuntes (`directo_puntos`: profesional, semana, puntos, directo, anulado). La suma sale de ahí; así se pueden anular puntos si el admin ve que el directo era falso.
3. Los puntos se calculan en la base de datos, no en el navegador, para que nadie se los ponga solo.
4. Al llegar a 1000 el profesional pasa a "regalo pendiente"; el admin lo ve en AdminDirectos, comprueba sus directos y marca "entregado". Al entregar, se le añaden 2 meses de Premium (o se prolonga el que tiene) y se le pone la insignia. El contador vuelve a 0 y puede repetir; la segunda vez recibe el descuento anual en lugar de otros 2 meses.
5. Portada: si hay varios directos de vídeo a la vez, sale el que más espectadores tenga (tabla `live_sessions`); a igualdad, el que empezó antes. Los directos de Hearthis no salen en la portada, solo suben al 4.º puesto.
6. El vídeo de la portada se carga después de pintar la página, en silencio, con botón "Activar sonido", y solo si hay un directo en marcha. Si no hay, la cabecera es la de siempre y no se descarga nada del reproductor. La calidad se adapta sola porque lo hacen Twitch y YouTube.
7. En el 4.º puesto, el directo se coloca tras los 3 primeros del directorio mientras dure y vuelve a su sitio al terminar.
8. El admin puede quitar un directo con un botón; quitarlo anula sus puntos.

## Lo que falta decidir
- Cuánto es el descuento del plan anual de la segunda vez.
- Texto exacto de la revisión y de los beneficios.
- Dónde se vende a los profesionales: página "Soy profesional" y una novedad.

## Cómo se hace
Cinco partes: (1) base de datos: tabla de apuntes, cálculo y cierre automático de directos caducados; (2) panel: orden nuevo, beneficios, barra de puntos; (3) portada: cabecera de directo; (4) directorio: subida al 4.º puesto; (5) admin: pendientes de regalo y anular directo.
Se publica por fases, empezando por la base de datos y el panel, y la portada al final.
