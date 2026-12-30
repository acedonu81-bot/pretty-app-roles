// Canciones de una invitación (30 dic 2026). Tres maneras de entrar, y cada una ve solo lo suyo:
// el invitado con el código de la invitación, quien organiza con su llave y el DJ con su enlace.
import { admin, respuesta, cabeceras } from '../_shared/cobrosHttp.ts';
import { cuentaInvitados, hoyMadrid, sumaDias } from '../_shared/invitacionReglas.ts';
import { buscarEn, claves, llana, ordenar, validarCancion, validarNo, type Hallada } from '../_shared/cancionesReglas.ts';
import { DE_FIESTA } from '../_shared/cancionesFiesta.ts';
import { leerPanel, nuevoCodigo, resumir } from '../_shared/invitacionFirma.ts';
import { hayCupo, origenDe } from '../_shared/invitacionServidor.ts';

const db = admin();
const CODIGO = /^[A-Za-z0-9_-]{22}$/;
const NAVEGADOR = /^[A-Za-z0-9-]{16,64}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const CAMPOS = 'id, estado, plantilla, datos, fecha, canciones_abiertas, canciones_no, codigo_dj';
// deno-lint-ignore no-explicit-any
const mira = ({ data, error }: { data: any; error: any }) => { if (error) throw new Error(error.message); return data; };
// deno-lint-ignore no-explicit-any
const lista = async (inv: string, navegador: string | null = null): Promise<any[]> => mira(await db.rpc('invitacion_canciones_lista', { p_invitacion: inv, p_navegador: navegador })) ?? [];

/** Apple admite unas 20 consultas por minuto: se guarda lo contestado y, sin cupo, vale la lista propia. */
async function deApple(q: string): Promise<Hallada[]> {
  const guardado = mira(await db.from('canciones_busquedas').select('resultados').eq('q', q).gt('creada_en', new Date(Date.now() - 30 * 864e5).toISOString()).maybeSingle());
  if (guardado) return guardado.resultados;
  if (!(await hayCupo(db, 'apple', 18, 1))) return [];
  try {
    const r = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(q)}&country=es&entity=song&limit=15`, { signal: AbortSignal.timeout(4000) });
    if (!r.ok) throw new Error(`apple ${r.status}`);
    const resultados = ((await r.json()).results ?? []).map((x: { trackName?: string; artistName?: string }) => validarCancion({ titulo: x.trackName, artista: x.artistName })).filter(Boolean);
    mira(await db.from('canciones_busquedas').upsert({ q, resultados, creada_en: new Date().toISOString() }));
    mira(await db.from('canciones_busquedas').delete().lt('creada_en', new Date(Date.now() - 30 * 864e5).toISOString()));
    return resultados;
  } catch (e) { console.error('[invitacion-musica] apple', String(e)); return []; }
}
async function buscar(texto: unknown): Promise<Hallada[]> {
  const q = llana(String(texto ?? '').slice(0, 80)).slice(0, 80);
  if (q.length < 2) return [];
  const propias = buscarEn(DE_FIESTA, q);
  // Con cuatro de casa no hace falta preguntar fuera.
  return ordenar(propias, propias.length >= 4 ? [] : await deApple(q), q);
}
const pedir = (inv: string, navegador: string | null, c: Hallada) => {
  const k = claves(c.titulo, c.artista);
  return db.rpc('invitacion_pedir_cancion', { p_invitacion: inv, p_navegador: navegador, p_titulo: c.titulo, p_artista: c.artista, p_clave_t: k.t, p_clave_a: k.a });
};

const PEGAS: Record<string, [string, number]> = {
  no_disponible: ['Esta invitación ya no está disponible.', 404],
  cerrada: ['Ya no se pueden pedir canciones.', 409],
  no_viene: ['Primero di que vienes.', 409],
  fuera: ['Esa no puede ser en esta fiesta. Prueba con otra.', 409],
  tope: ['Ya has pedido tus 3 canciones.', 409],
  llena: ['La lista está completa. Puedes votar las que hay.', 409],
  no_esta: ['Esa canción ya no está en la lista.', 409],
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cabeceras(req) });
  const pega = (k: string) => respuesta(req, { error: PEGAS[k]?.[0] ?? 'No se ha podido guardar.', motivo: k }, PEGAS[k]?.[1] ?? 400);
  const mala = () => respuesta(req, { error: 'Escribe el título de la canción, sin enlaces.' }, 400);
  try {
    const b = await req.json().catch(() => ({}));

    // --- El DJ: solo mira ---
    if (b.dj !== undefined) {
      const inv = CODIGO.test(b.dj ?? '') ? mira(await db.from('invitaciones').select(CAMPOS).eq('codigo_dj', b.dj).neq('estado', 'borrador').maybeSingle()) : null;
      if (!inv) return respuesta(req, { error: 'Este enlace ya no está disponible.' }, 404);
      const [canciones, respuestas] = await Promise.all([lista(inv.id), db.from('invitacion_respuestas').select('nombre, viene, acompanantes').eq('invitacion_id', inv.id).then(mira)]);
      return respuesta(req, {
        plantilla: inv.plantilla, datos: inv.datos, personas: cuentaInvitados(respuestas).personas,
        no: [...inv.canciones_no, ...canciones.filter(c => c.estado === 'fuera').map(c => c.titulo)],
        canciones: canciones.filter(c => c.estado !== 'fuera').map(({ id, titulo, artista, estado, votos }) => ({ id, titulo, artista, estado, votos })),
      });
    }

    // --- Quien organiza ---
    if (b.llave !== undefined) {
      const llave = await leerPanel(b.llave);
      const inv = llave ? mira(await db.from('invitaciones').select(CAMPOS).eq('id', llave.i).eq('version_acceso', llave.v).neq('estado', 'borrador').maybeSingle()) : null;
      if (!inv) return respuesta(req, { error: 'Este enlace ya no vale. Pide uno nuevo con tu correo.' }, 401);
      // La llave se mira otra vez al escribir: si la cierran a la vez, la vieja no deja nada hecho.
      const vigente = async (cambio: Record<string, unknown>) =>
        !!mira(await db.from('invitaciones').update(cambio).eq('id', inv.id).eq('version_acceso', llave!.v).select('id').maybeSingle());
      const caducada = () => respuesta(req, { error: 'Este enlace ya no vale. Pide uno nuevo con tu correo.' }, 401);
      const una = () => db.from('invitacion_canciones').update({ estado: b.estado }).eq('id', b.cancion).eq('invitacion_id', inv.id);
      switch (b.accion) {
        case 'ver': break;
        case 'buscar':
          if (!(await hayCupo(db, `buscar:${inv.id}:panel`, 120, 10))) return respuesta(req, { halladas: [] });
          return respuesta(req, { halladas: await buscar(b.q) });
        case 'anadir': {
          const c = validarCancion(b);
          if (!c) return mala();
          const r = mira(await pedir(inv.id, null, c));
          if (r !== 'ok' && r !== 'ya') return pega(r);
          break;
        }
        case 'marcar':
          if (!UUID.test(b.cancion ?? '') || !['normal', 'fija', 'fuera'].includes(b.estado)) return respuesta(req, { error: 'accion' }, 400);
          mira(await una());
          break;
        case 'quitar':
          if (!UUID.test(b.cancion ?? '')) return respuesta(req, { error: 'accion' }, 400);
          mira(await db.from('invitacion_canciones').delete().eq('id', b.cancion).eq('invitacion_id', inv.id));
          break;
        case 'no': inv.canciones_no = validarNo(b.no); if (!(await vigente({ canciones_no: inv.canciones_no }))) return caducada(); break;
        case 'abrir': inv.canciones_abiertas = b.abiertas === true; if (!(await vigente({ canciones_abiertas: inv.canciones_abiertas }))) return caducada(); break;
        case 'enlace':
          // Dos toques a la vez: el segundo se queda con el código del primero.
          if (!inv.codigo_dj) {
            mira(await db.from('invitaciones').update({ codigo_dj: nuevoCodigo() }).eq('id', inv.id).eq('version_acceso', llave!.v).is('codigo_dj', null));
            inv.codigo_dj = mira(await db.from('invitaciones').select('codigo_dj').eq('id', inv.id).eq('version_acceso', llave!.v).maybeSingle())?.codigo_dj;
            if (!inv.codigo_dj) return caducada();
          }
          break;
        default: return respuesta(req, { error: 'accion' }, 400);
      }
      return respuesta(req, {
        abiertas: inv.canciones_abiertas, no: inv.canciones_no, codigo_dj: inv.codigo_dj,
        canciones: (await lista(inv.id)).map(({ id, titulo, artista, estado, votos, quien }) => ({ id, titulo, artista, estado, votos, quien })),
      });
    }

    // --- El invitado, si ha dicho que va ---
    const inv = CODIGO.test(b.codigo ?? '') ? mira(await db.from('invitaciones').select(CAMPOS).eq('codigo', b.codigo).eq('estado', 'activa').maybeSingle()) : null;
    if (!inv) return pega('no_disponible');
    if (!NAVEGADOR.test(b.navegador ?? '')) return pega('no_viene');
    const navegador = await resumir(`${inv.id}|${b.navegador}`);
    const mia = mira(await db.from('invitacion_respuestas').select('viene').eq('invitacion_id', inv.id).eq('navegador', navegador).maybeSingle());
    if (!mia?.viene) return pega('no_viene');
    const abiertas = inv.canciones_abiertas && inv.fecha >= sumaDias(hoyMadrid(), -1);

    if (b.accion !== 'ver') {
      if (!abiertas) return pega('cerrada');
      // Por invitado y por sitio: en una fiesta muchos comparten wifi.
      const que = b.accion === 'buscar' ? 'buscar' : 'cancion';
      if (!(await hayCupo(db, `${que}:${navegador}`, 80, 10)) || !(await hayCupo(db, `${que}:${inv.id}:${await origenDe(req)}`, 600, 10)))
        return respuesta(req, { error: 'Demasiado seguido. Espera un poco.' }, 429);
      if (b.accion === 'buscar') return respuesta(req, { halladas: await buscar(b.q) });
      let r = '';
      if (b.accion === 'pedir') {
        const c = validarCancion(b);
        if (!c) return mala();
        r = mira(await pedir(inv.id, navegador, c));
      } else if (b.accion === 'votar' && UUID.test(b.cancion ?? '')) {
        r = mira(await db.rpc('invitacion_votar_cancion', { p_invitacion: inv.id, p_navegador: navegador, p_cancion: b.cancion, p_si: b.si === true }));
      } else return respuesta(req, { error: 'accion' }, 400);
      if (r !== 'ok' && r !== 'ya') return pega(r);
      b.ya = r === 'ya';
    }
    return respuesta(req, {
      abiertas, ya: b.ya === true,
      canciones: (await lista(inv.id, navegador)).filter(c => c.estado !== 'fuera').map(({ id, titulo, artista, votos, mia, votada }) => ({ id, titulo, artista, votos, mia, votada })),
    });
  } catch (e) {
    console.error('[invitacion-musica]', String(e));
    return respuesta(req, { error: 'No se ha podido guardar. Prueba otra vez.' }, 500);
  }
});
