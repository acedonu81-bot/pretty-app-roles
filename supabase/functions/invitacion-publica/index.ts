// Lo que ve y hace un invitado. No dice quién más viene ni quién organiza.
// «No existe», «borrada» y «desactivada» responden lo mismo.
import { admin, respuesta, cabeceras } from '../_shared/cobrosHttp.ts';
import { validarRespuesta, titulo, fechaLarga, hoyMadrid, sumaDias } from '../_shared/invitacionReglas.ts';
import { resumir } from '../_shared/invitacionFirma.ts';
import { hayCupo, origenDe } from '../_shared/invitacionServidor.ts';

const db = admin();
const CODIGO = /^[A-Za-z0-9_-]{22}$/;
const NAVEGADOR = /^[A-Za-z0-9-]{16,64}$/;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cabeceras(req) });
  const no = () => respuesta(req, { error: 'Esta invitación ya no está disponible.' }, 404);
  try {
    const b = await req.json().catch(() => ({}));
    if (!CODIGO.test(b.codigo ?? '')) return no();
    const { data: inv, error } = await db.from('invitaciones').select('id, plantilla, datos, fecha').eq('codigo', b.codigo).eq('estado', 'activa').maybeSingle();
    if (error) throw new Error(error.message);
    if (!inv) return no();

    // Vista previa de WhatsApp: título y día, sin lugar.
    if (b.accion === 'vista') return respuesta(req, { titulo: titulo(inv.datos), dia: fechaLarga(inv.fecha), plantilla: inv.plantilla });

    const navegador = NAVEGADOR.test(b.navegador ?? '') ? await resumir(`${inv.id}|${b.navegador}`) : null;
    const pasada = inv.fecha < sumaDias(hoyMadrid(), -1);

    if (b.accion === 'ver') {
      const { data: mia } = navegador
        ? await db.from('invitacion_respuestas').select('nombre, viene, acompanantes').eq('invitacion_id', inv.id).eq('navegador', navegador).maybeSingle()
        : { data: null };
      if (b.cuenta === true && await hayCupo(db, `visita:${inv.id}:${await origenDe(req)}`, 5, 60)) await db.rpc('invitacion_visita', { p_invitacion: inv.id });
      return respuesta(req, { plantilla: inv.plantilla, datos: inv.datos, pasada, mia });
    }

    if (b.accion === 'responder') {
      if (pasada) return respuesta(req, { error: 'La fiesta ya ha pasado.' }, 409);
      // Campo trampa y tiempo mínimo: a un robot se le dice que sí y no se guarda nada.
      if (b.web || !(Number(b.ms) >= 1200)) return respuesta(req, { ok: true });
      const v = validarRespuesta(b, inv.datos.acompanantes === true);
      if (!v.ok) return respuesta(req, { error: v.error, campo: v.campo }, 400);
      if (!navegador) return respuesta(req, { error: 'Vuelve a abrir el enlace.' }, 400);
      // Holgado a propósito: en una oficina o una boda todos salen por el mismo wifi. Solo frena robots.
      if (!(await hayCupo(db, `responder:${inv.id}:${await origenDe(req)}`, 300, 10))) return respuesta(req, { error: 'Demasiadas respuestas seguidas. Espera unos minutos.' }, 429);
      // En un día, desde un mismo sitio no se puede llenar la lista entera (tope 1.000).
      if (!(await hayCupo(db, `responder-dia:${inv.id}:${await origenDe(req)}`, 500, 24 * 60))) return respuesta(req, { error: 'Desde esta conexión ya han contestado muchas personas hoy. Prueba con los datos del móvil.' }, 429);
      // Segundo freno, por fiesta: no depende de quién diga ser el que llama.
      if (!(await hayCupo(db, `responder:${inv.id}`, 1000, 10))) return respuesta(req, { error: 'Está respondiendo mucha gente a la vez. Prueba en unos minutos.' }, 429);
      const { data: r, error: e } = await db.rpc('invitacion_responder', {
        p_invitacion: inv.id, p_navegador: navegador, p_nombre: v.datos.nombre, p_viene: v.datos.viene, p_acompanantes: v.datos.acompanantes,
      });
      if (e) throw new Error(e.message);
      if (r === 'lleno') return respuesta(req, { error: 'La lista está completa. Habla con quien te invitó.' }, 409);
      if (r !== 'ok') return no();
      return respuesta(req, { ok: true, mia: v.datos });
    }
    return respuesta(req, { error: 'accion' }, 400);
  } catch (e) {
    console.error('[invitacion-publica]', String(e));
    return respuesta(req, { error: 'No se ha podido guardar. Prueba otra vez.' }, 500);
  }
});
