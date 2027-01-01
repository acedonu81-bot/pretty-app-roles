// El cliente no contesta: recordatorios y cierre a los 7 días. Con arrancar.mjs abierto: node probar-cierre.mjs
// Entre las 9 y las 22 h de Madrid (fuera de esa hora no sale nada, a propósito).
import { caso, como, dia, escribe, espera, fiesta, firmar, funcion, ok, pruebas, q, reserva, salida, usuario } from './comun.mjs';
let n = 0; const tel = () => `63${String(Date.now()).slice(-5)}${String(++n).padStart(2, '0')}`;
const wa = t => salida('whatsapp', w => w.to === `34${t}`);
const texto = w => w.template.components[0].parameters[1].text;
const correos = (u, re = /./) => salida('correo', c => c.to.includes(u.slice(0, 6)) && re.test(c.subject));
const filas = u => q('select * from flash_bookings where created_by=$1 order by precio_orientativo nulls last', [u]);
const campana = u => q("select * from notifications where user_id=$1 and type='solicitud_cerrada'", [u]);
/** Como si hubieran pasado N horas: se atrasa todo lo de esa solicitud y los WhatsApp. */
const pasan = async (u, h) => {
  const c = ['created_at', 'disponible_at', 'comparativa_at', 'aviso_premium_at', 'comparativa_recordatorio_at', 'recordatorio2_at', 'cerrada_at'];
  await q(`update flash_bookings set ${c.map(x => `${x}=${x} - make_interval(hours => $2)`).join(',')} where created_by=$1`, [u, h]);
  await q('update whatsapp_envios set created_at = created_at - make_interval(hours => $2) where user_id=$1', [u, h]);
};
const pase = async u => { const r = await funcion('particular-comparativa'); await espera(500); return Object.entries(r.resultado).find(([k]) => k.startsWith(u))?.[1]; };
const desde = v => q("update interruptores set cambiado_at=$1, activo=true where clave='cierre_sin_respuesta'", [v]);
await desde('2026-01-01');
await pruebas([
  ['recorrido entero con WhatsApp', async () => {
    const T = tel(), { c, a, b, x } = await caso('Ana', { tel: T });
    const mudo = await usuario({ nombre: 'Mudo' }); await reserva(c, mudo, { status: 'pending', disponible_at: null, precio_orientativo: null });
    await pase(c.u); await pase(c.u); const antes = wa(T).length;
    await pasan(c.u, 25); ok(await pase(c.u) === 'recordatorio', 'a las 24 h, el correo de siempre');
    ok(!/cerramos la solicitud/.test(correos(c.u).at(-1).html), 'el primero no habla de cerrar');
    await pasan(c.u, 24); await pase(c.u); ok(wa(T).length === antes, 'a las 49 h, nada');
    await pasan(c.u, 24); const ncorreos = correos(c.u).length; const r = await pase(c.u);
    ok(r === 'recordatorio 2 por whatsapp' && wa(T).length === antes + 1, 'a las 73 h, un WhatsApp', [r, wa(T).length - antes]);
    ok(/ y 2 más esperan tu respuesta\. Si no contestas antes del \d+ de \S+, cerramos la solicitud$/.test(texto(wa(T).at(-1))), 'dice quién espera y qué día se cierra', texto(wa(T).at(-1)));
    ok(wa(T).at(-1).template.components[1].parameters[0].text.startsWith('mi-fiesta?t='), 'el botón abre su página');
    ok(correos(c.u).length === ncorreos, 'y no manda además un correo');
    await pase(c.u); ok(wa(T).length === antes + 1, 'segundo pase: no se repite');
    await pasan(c.u, 90); await pase(c.u); ok((await filas(c.u)).every(f => !f.cerrada_at), 'a los 6 días y 19 h sigue abierta');
    await pasan(c.u, 6); const cierre = await pase(c.u);
    ok(cierre === 'cerrada sin respuesta (3)', 'a los 7 días se cierra', cierre);
    const f = await filas(c.u);
    ok(f.filter(z => z.status === 'disponible').length === 3 && f.every(z => z.cerrada_at), 'los que dijeron que sí conservan su propuesta');
    ok(f.find(z => z.professional_user_id === mudo.u).status === 'cancelled' && (await campana(mudo.u)).length === 0 && correos(mudo.u).length === 0, 'al que no contestó se le retira sin avisos');
    for (const p of [a, b, x]) ok((await campana(p.u)).length === 1 && correos(p.u, /solicitud cerrada/).length === 1, `${p.nombre}: campana y correo, uno de cada`);
    ok(/Ana/.test(correos(a.u, /solicitud cerrada/)[0].html) && !/privado@/.test(correos(a.u, /solicitud cerrada/)[0].html), 'el correo nombra al cliente, sin su contacto');
    await pase(c.u); await pasan(c.u, 200); const fin = await pase(c.u);
    ok(fin === 'cerrada' && (await campana(a.u)).length === 1 && wa(T).length === antes + 1, 'después, silencio', fin);
    // El cliente vuelve: su página sigue viva y puede elegir.
    const t = firmar(c.u, dia(17)), v = await fiesta(t, 'quiero', { id: f.find(z => z.professional_user_id === a.u).id, precio: 300 });
    ok(v.aviso === 'elegido' || v.pros?.some(p => p.situacion === 'elegido'), 'cerrada, aún puede elegir', v);
  }],
  ['sin WhatsApp va por correo', async () => {
    const { c } = await caso('Luis'); await pase(c.u); await pase(c.u); await pasan(c.u, 25); await pase(c.u); await pasan(c.u, 48);
    ok(await pase(c.u) === 'recordatorio 2 por correo', 'segundo recordatorio por correo');
    const m = correos(c.u).at(-1);
    ok(/sigues buscando para tu cumpleaños/.test(m.subject) && /Si no contestas antes del <strong>\S+ \d+ de \S+<\/strong>, cerramos la solicitud/.test(m.html), 'dice qué día se cierra', m.subject);
  }],
  ['un solo precio', async () => {
    const c = await usuario({ nombre: 'Eva', particular: true }), p = await usuario({ nombre: 'Jonny' }); await reserva(c, p);
    await pase(c.u); await pasan(c.u, 25); ok(await pase(c.u) === 'recordatorio', 'también se le recuerda');
    await pasan(c.u, 24 * 7); ok(await pase(c.u) === 'cerrada sin respuesta (1)' && (await campana(p.u)).length === 1, 'y se cierra');
    // Alguien nuevo dice que sí después: al cliente le llega como siempre.
    const nuevo = await usuario({ nombre: 'Nuevo' }); await reserva(c, nuevo); const antes = correos(c.u).length;
    await pase(c.u); await pasan(c.u, 2); // espera 1 h por si contesta alguien más
    ok(await pase(c.u) === 'comparativa' && correos(c.u).length === antes + 1, 'un precio nuevo tras el cierre sí le llega');
  }],
  ['si contesta no se toca', async () => {
    const T = tel(), { c, a } = await caso('Rosa', { tel: T }); await pase(c.u); await pase(c.u); await pasan(c.u, 25); await pase(c.u);
    await fiesta(firmar(c.u, dia(17)), 'duda', { id: (await filas(c.u))[0].id, opciones: ['musica'] }); await espera(400);
    await pasan(c.u, 24 * 9); await pase(c.u);
    ok((await filas(c.u)).every(f => !f.cerrada_at && !f.recordatorio2_at) && (await campana(a.u)).length === 0, 'preguntó a uno: ni recordatorio ni cierre');
  }],
  ['solicitudes de antes y apagado', async () => {
    await desde(new Date().toISOString());
    const { c } = await caso('Vieja', { tel: tel() }); await pase(c.u); await pase(c.u); await pasan(c.u, 24 * 9); await pase(c.u); await pase(c.u);
    ok((await filas(c.u)).every(f => !f.cerrada_at && !f.recordatorio2_at), 'creada antes de encenderlo: no le llega nada nuevo');
    await q("update interruptores set activo=false, cambiado_at='2026-01-01' where clave='cierre_sin_respuesta'"); await pase(c.u);
    ok((await filas(c.u)).every(f => !f.cerrada_at), 'apagado: no se cierra'); await desde('2026-01-01');
  }],
  ['dos pases a la vez y permisos', async () => {
    const { c, a, r } = await caso('Iria'); await pase(c.u); await pase(c.u); await pasan(c.u, 24 * 8);
    await q('update flash_bookings set comparativa_recordatorio_at=now() where created_by=$1', [c.u]);
    await Promise.all([funcion('particular-comparativa'), funcion('particular-comparativa')]); await espera(700);
    ok((await campana(a.u)).length === 1 && correos(a.u, /solicitud cerrada/).length === 1, 'dos pases a la vez: un aviso', (await campana(a.u)).length);
    const p = await como(a.u, `flash_bookings?id=eq.${r.a}`, { cerrada_at: null }, 'PATCH');
    ok(p.http === 403 || p.http === 401, 'el profesional no puede reabrirla a mano', p);
  }],
  ['el correo solo sale desde dentro', async () => {
    const { a } = await caso('Nora'); const antes = correos(a.u).length;
    await como(a.u, '../../functions/v1/send-email', { type: 'solicitud_cerrada', data: { user_id: a.u, cliente: 'Falso' } });
    ok(correos(a.u).length === antes, 'un usuario no puede mandarlo');
  }],
]);
