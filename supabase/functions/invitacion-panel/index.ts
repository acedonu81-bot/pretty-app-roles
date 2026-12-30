// Panel de quien organiza. Da paso la llave firmada del correo (invitacionFirma.ts).
// No se entra con la sesión de XPEAK: el alta confirma los correos sola, así que tener
// cuenta con un correo no prueba que sea suyo.
import { admin, respuesta, cabeceras } from '../_shared/cobrosHttp.ts';
import { buzon, correoValido, fechaBorrado, hoyMadrid, plantillaValida, validarDatos } from '../_shared/invitacionReglas.ts';
import { firmarPanel, leerPanel, resumir } from '../_shared/invitacionFirma.ts';
import { hayCupo, mandarRecuperar, origenDe } from '../_shared/invitacionServidor.ts';

const db = admin();
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const falla = (e: { message: string } | null) => { if (e) throw new Error(e.message); };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cabeceras(req) });
  try {
    const b = await req.json().catch(() => ({}));

    if (b.accion === 'recuperar') {
      const correo = correoValido(b.correo);
      if (!correo) return respuesta(req, { error: 'Revisa tu correo.' }, 400);
      // La respuesta es la misma exista o no, también si se pasa del límite.
      // 6 al día por conexión y buzón, para que un tercero solo no gaste los del dueño; 20 en total,
      // para que con muchas conexiones no se le llene el correo.
      const suyo = await resumir(buzon(correo)), origen = await origenDe(req);
      if (await hayCupo(db, `recuperar:${origen}`, 5, 10) && await hayCupo(db, `recuperar-dia:${origen}:${suyo}`, 6, 24 * 60) && await hayCupo(db, `recuperar:${suyo}`, 2, 10)
        && await hayCupo(db, `recuperar-buzon:${suyo}`, 20, 24 * 60)) {
        const envio = mandarRecuperar(db, correo).catch(e => console.error('[invitacion-panel] recuperar', String(e)));
        // Sin esperar: lo que tarda no debe delatar si ese correo tiene invitaciones.
        // deno-lint-ignore no-explicit-any
        (globalThis as any).EdgeRuntime?.waitUntil?.(envio);
      }
      return respuesta(req, { ok: true });
    }

    const llave = await leerPanel(b.llave);
    const cerrado = () => respuesta(req, { error: 'Este enlace ya no vale. Pide uno nuevo con tu correo.' }, 401);
    if (!llave) return cerrado();
    const { data: inv, error } = await db.from('invitaciones').select('id, codigo, estado, plantilla, datos, visitas, borrar_el, version_acceso')
      .eq('id', llave.i).eq('version_acceso', llave.v).neq('estado', 'borrador').maybeSingle();
    falla(error);
    if (!inv) return cerrado();

    const { data: compras, error: eC } = await db.from('compras_evento').select('conceptos').eq('invitacion_id', inv.id).eq('estado', 'pagada');
    falla(eC);
    const conceptos: string[] = [...new Set((compras ?? []).flatMap((c: { conceptos: string[] }) => c.conceptos))];
    const hoy = hoyMadrid();

    switch (b.accion) {
      case 'ver': break;
      case 'editar': {
        // Una fiesta ya celebrada se puede retocar sin que su propia fecha lo impida.
        const v = validarDatos(b.datos, hoy, inv.datos.fecha < hoy ? inv.datos.fecha : hoy);
        if (!v.ok) return respuesta(req, { error: v.error, campo: v.campo }, 400);
        if (!plantillaValida(b.plantilla)) return respuesta(req, { error: 'Elige un diseño.', campo: 'plantilla' }, 400);
        const borrar = fechaBorrado(v.datos.fecha, conceptos);
        falla((await db.from('invitaciones').update({
          datos: v.datos, plantilla: b.plantilla, fecha: v.datos.fecha, borrar_el: borrar,
          ...(borrar !== inv.borrar_el ? { aviso_14_en: null, aviso_3_en: null } : {}),
        }).eq('id', inv.id)).error);
        break;
      }
      case 'estado': {
        if (b.activa === true && !conceptos.includes('invitacion')) return respuesta(req, { error: 'Esta compra se devolvió y no se puede volver a activar.' }, 409);
        falla((await db.from('invitaciones').update({ estado: b.activa === true ? 'activa' : 'desactivada' }).eq('id', inv.id)).error);
        break;
      }
      case 'quitar':
        if (!UUID.test(b.respuesta ?? '')) return respuesta(req, { error: 'accion' }, 400);
        falla((await db.from('invitacion_respuestas').delete().eq('id', b.respuesta).eq('invitacion_id', inv.id)).error);
        break;
      case 'cambiar_llave': {
        const v = inv.version_acceso + 1;
        falla((await db.from('invitaciones').update({ version_acceso: v, codigo_dj: null }).eq('id', inv.id)).error);
        return respuesta(req, { llave: await firmarPanel(inv.id, v) });
      }
      case 'borrar':
        falla((await db.from('invitaciones').delete().eq('id', inv.id)).error);
        return respuesta(req, { ok: true, borrada: true });
      default: return respuesta(req, { error: 'accion' }, 400);
    }

    const [{ data: d, error: e1 }, { data: respuestas, error: e2 }] = await Promise.all([
      db.from('invitaciones').select('codigo, estado, plantilla, datos, visitas, borrar_el, origen').eq('id', inv.id).single(),
      db.from('invitacion_respuestas').select('id, nombre, viene, acompanantes').eq('invitacion_id', inv.id).order('creada_en', { ascending: false }),
    ]);
    falla(e1); falla(e2);
    return respuesta(req, { ...d, respuestas, conceptos });
  } catch (e) {
    console.error('[invitacion-panel]', String(e));
    return respuesta(req, { error: 'No se ha podido guardar. Prueba otra vez.' }, 500);
  }
});
