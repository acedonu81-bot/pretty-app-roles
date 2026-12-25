// Una vez al día: avisa 14 y 3 días antes de borrar, borra lo vencido y los borradores sin
// pagar, y manda los correos de acceso que fallaron. Solo la lanza el cron.
import { admin } from '../_shared/cobrosHttp.ts';
import { esLlamadaInterna, noAutorizado } from '../_shared/soloInterno.ts';
import { hoyMadrid, sumaDias } from '../_shared/invitacionReglas.ts';
import { mandarAcceso, mandarAvisoBorrado } from '../_shared/invitacionServidor.ts';

const WEB = Deno.env.get('INVITACIONES_WEB') ?? 'https://xpeak.es';

Deno.serve(async (req) => {
  if (!esLlamadaInterna(req)) return noAutorizado();
  const db = admin();
  const hoy = hoyMadrid();
  const hecho = { avisos: 0, borradas: 0, borradores: 0, accesos: 0, fallos: 0 };
  const intenta = async (que: string, f: () => Promise<void>) => { try { await f(); } catch (e) { hecho.fallos++; console.error('[invitacion-limpieza]', que, String(e)); } };
  // deno-lint-ignore no-explicit-any
  const mira = <T,>({ data, error }: { data: T; error: any }): T => { if (error) throw new Error(error.message); return data; };

  for (const [dias, marca] of [[14, 'aviso_14_en'], [3, 'aviso_3_en']] as const) await intenta(marca, async () => {
    const filas = mira(await db.from('invitaciones').select('id, correo, datos, borrar_el, version_acceso')
      .neq('estado', 'borrador').is(marca, null).gt('borrar_el', hoy).lte('borrar_el', sumaDias(hoy, dias))
      // A 3 días o menos ya no se manda además el de 14.
      .gt('borrar_el', dias === 14 ? sumaDias(hoy, 3) : hoy).limit(200)) ?? [];
    for (const f of filas) await intenta(`aviso ${f.id}`, async () => {
      await mandarAvisoBorrado(db, WEB, f);
      mira(await db.from('invitaciones').update({ [marca]: new Date().toISOString() }).eq('id', f.id));
      hecho.avisos++;
    });
  });
  await intenta('accesos', async () => {
    const filas = mira(await db.from('invitaciones').select('id').eq('estado', 'activa').is('correo_enviado_en', null).limit(100)) ?? [];
    for (const f of filas) await intenta(`acceso ${f.id}`, async () => { await mandarAcceso(db, WEB, f.id); hecho.accesos++; });
  });
  await intenta('vencidas', async () => {
    hecho.borradas = (mira(await db.from('invitaciones').delete().neq('estado', 'borrador').lte('borrar_el', hoy).select('id')) ?? []).length;
  });
  await intenta('borradores', async () => {
    const limite = new Date(Date.now() - 7 * 864e5).toISOString();
    hecho.borradores = (mira(await db.from('invitaciones').delete().eq('estado', 'borrador').lt('creada_en', limite).select('id')) ?? []).length;
    mira(await db.from('compras_evento').update({ estado: 'caducada' }).eq('estado', 'pendiente').lt('creada_en', limite));
  });
  await intenta('frecuencia', async () => { mira(await db.from('evento_frecuencia').delete().lt('creada_en', new Date(Date.now() - 864e5).toISOString())); });
  return Response.json(hecho, { status: hecho.fallos ? 500 : 200 });
});
