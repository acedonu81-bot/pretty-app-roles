// El profesional contesta sin entrar: del aviso a que el cliente ve su precio. Con arrancar.mjs y
// web.mjs abiertos: node probar-contestar.mjs [parte del nombre]. «WhatsApp» apaga el interruptor: va sola.
import crypto from 'node:crypto'; import { K, como, dia, escribe, espera, fiesta, firmar, funcion, id, ok, pruebas, q, reserva, salida, usuario } from './comun.mjs';
import { abre as abreNav, foto, movil } from './navegador.mjs';
const WEB = 'http://localhost:54480', SERV = { 'content-type': 'application/json', authorization: `Bearer ${K.SERVICIO}` };
const encender = v => q("update interruptores set activo=$1 where clave='contestar_sin_entrar'", [v]);
const llama = async (t, accion, o = {}) => (await fetch(process.env.CONTESTAR ?? `${K.api}/functions/v1/contestar-solicitud`, { method: 'POST', headers: { 'content-type': 'application/json', apikey: K.ANON }, body: JSON.stringify({ t, accion, ...o }) })).json();
const correoA = (u, tipo = 'booking_received', data = {}, h = SERV) => fetch(`${K.api}/functions/v1/send-email`, { method: 'POST', headers: h, body: JSON.stringify({ type: tipo, data: { professional_user_id: u, requester_name: 'Ana', event_date: dia(17), event_location: 'Madrid', event_description: 'x', ...data } }) });
const correos = (u, re = /./) => salida('correo', c => c.to.includes(u.slice(0, 6)) && re.test(c.subject));
const enlaceDe = c => /https:\/\/xpeak\.es\/contestar\?t=([\w.-]+)/.exec((c.html ?? '') + JSON.stringify(c).replace(/=\\r\\n/g, ''))?.[1];
const fila = async r => (await q('select * from flash_bookings where id=$1', [r]))[0];
const nueva = async (o = {}, pro = {}) => { const c = await usuario({ nombre: 'Ana', particular: true }), p = await usuario({ nombre: 'Jonny', price_per_event: 280, ...pro });
  const r = await reserva(c, p, { status: 'pending', disponible_at: null, precio_orientativo: null, precio_total: false, precio_horas: null, created_at: new Date(Date.now() - 600_000).toISOString(), ...o }); return { c, p, r }; };
const llave = async (p, r) => { await correoA(p.u, 'booking_received', { booking_id: r }); await espera(150); return enlaceDe(correos(p.u).at(-1)); };
await encender(true);
const nav = await abreNav(process.argv[3]); // webkit: el motor del iPhone
const solo = process.argv[2] ? new RegExp(process.argv[2]) : /./;
await pruebas([
  ['de punta a punta, en un móvil sin sesión', async () => {
    const { c, p, r } = await nueva(), t = await llave(p, r);
    ok(!!t, 'el correo lleva el botón a la página', correos(p.u).map(x => x.subject));
    const m = await movil(nav); await m.goto(`${WEB}/contestar?t=${t}`);
    await m.getByRole('heading', { name: 'Cumpleaños de Ana' }).waitFor(); await espera(500); await foto(m, 'c1-abierta');
    ok(await m.getByLabel('Tu precio total').inputValue() === '280', 'sale puesto el precio de su ficha');
    ok(await m.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'nada se sale por los lados');
    for (const n of [/^Sí, puedo/, 'No puedo']) { const b = await m.getByRole('button', { name: n }).boundingBox(); ok(b.y + b.height <= 664 && b.height >= 44, `«${n}» se ve sin bajar`, b); }
    ok((await fila(r)).status === 'pending', 'abrir la página no contesta por él');
    await m.getByLabel('Tu precio total').fill('320'); await m.getByRole('button', { name: 'Llevo el sonido' }).click();
    await m.getByRole('button', { name: 'Añadir una nota' }).click(); await m.getByLabel('Algo más que deba saber').fill('Llevo micro'); await foto(m, 'c2-rellena');
    await m.getByRole('button', { name: 'Sí, puedo por 320 €' }).dblclick();
    await m.getByRole('heading', { name: 'Ana ya puede ver tu precio' }).waitFor(); await espera(1400); await foto(m, 'c3-hecho');
    const f = await fila(r);
    ok(f.status === 'disponible' && +f.precio_orientativo === 320 && f.precio_total && +f.precio_horas === 4 && f.incluye.join() === 'sonido' && f.professional_note === 'Llevo micro' && !!f.disponible_at, 'queda guardado como en el panel', f);
    ok((await q('select fast_responder_count n from profiles where user_id=$1', [p.u]))[0].n === 1, 'doble toque: cuenta una sola respuesta rápida');
    ok((await q("select 1 from notifications where user_id=$1 and type='reserva_disponible'", [c.u])).length === 1, 'el cliente recibe un solo aviso');
    const v = await fiesta(firmar(c.u, dia(17)), 'ver');
    ok(v.pros?.[0]?.precio === 320 && v.pros[0].nota === 'Llevo micro', 'el cliente ve su precio en «Tu fiesta»', v);
    // cambia el precio
    await m.getByRole('button', { name: 'Cambiar mi precio' }).click(); await m.getByLabel('Tu precio total').fill('300'); await m.getByRole('button', { name: 'Cambiar a 300 €' }).click();
    await m.getByRole('heading', { name: 'Ana ya puede ver tu precio' }).waitFor();
    ok(+(await fila(r)).precio_orientativo === 300, 'puede cambiarlo');
    // el cliente lo elige: ya no se toca
    const q2 = await fiesta(firmar(c.u, dia(17)), 'quiero', { id: r, precio: 300 }); ok(q2.aviso === 'propuesto', 'el cliente lo elige', q2);
    const tarde = await llama(t, 'puedo', { precio: 500, horas: '4', incluye: [], nota: '' });
    ok(tarde.estado === 'elegida' && +(await fila(r)).precio_orientativo === 300, 'elegido: el precio ya no cambia por debajo', tarde);
    await m.reload(); await m.getByText('Falta que aceptes en el chat').waitFor(); await espera(900); await foto(m, 'c4-elegido');
    ok(!m.fallos.length, 'sin errores en la página', m.fallos); await m.context().close();
  }],
  ['no puedo', async () => {
    const { c, p, r } = await nueva({ requester_contact: `cli.${id().slice(0, 6)}@prueba.invalid` }), t = await llave(p, r);
    const contacto = (await fila(r)).requester_contact;
    const m = await movil(nav); await m.goto(`${WEB}/contestar?t=${t}`); await m.getByRole('button', { name: 'No puedo' }).click();
    await m.getByRole('heading', { name: 'Apuntado: no puedes' }).waitFor(); await espera(400); await foto(m, 'c5-no');
    ok((await fila(r)).status === 'rejected', 'queda como que no'); await espera(200);
    ok(salida('correo', x => x.to.includes(contacto)).length === 1, 'era el único: al cliente se le dice');
    await llama(t, 'nopuedo'); await espera(200); ok(salida('correo', x => x.to.includes(contacto)).length === 1, 'dos veces no: un solo correo');
    await m.getByRole('button', { name: /sí puedo/ }).click(); await m.getByRole('button', { name: /^Sí, puedo por/ }).click();
    await m.getByRole('heading', { name: 'Ana ya puede ver tu precio' }).waitFor(); ok((await fila(r)).status === 'disponible', 'se puede arrepentir'); await m.context().close();
    const d = await nueva({ requester_contact: `cli.${id().slice(0, 6)}@prueba.invalid` }), con = (await fila(d.r)).requester_contact, otro = await usuario({ nombre: 'Otro' });
    await reserva(d.c, otro, { status: 'pending', requester_contact: con }); await llama(await llave(d.p, d.r), 'nopuedo'); await espera(200);
    ok(!salida('correo', x => x.to.includes(con)).length, 'si quedan otros, al cliente no se le molesta');
  }],
  ['el plan depende del oficio', async () => {
    const sinPlan = async (rol, pide) => { const a = await nueva({ professional_role: pide }), t = await llave(a.p, a.r); await q('update profiles set role=$2, roles=$3 where user_id=$1', [a.p.u, rol, [rol]]); await q('insert into sin_plan values ($1)', [a.p.u]); return { ...a, t }; };
    const az = await sinPlan('azafata', 'azafata'), r = await llama(az.t, 'puedo', { precio: 120, horas: '4', incluye: [], nota: '' });
    ok(r.aviso === 'dicho' && (await fila(az.r)).status === 'disponible', 'una azafata sin plan puede decir que sí', r);
    const truco = await sinPlan('mago', 'dj');
    ok((await llama(truco.t, 'puedo', { precio: 120 })).aviso === 'sin_plan' && (await fila(truco.r)).status === 'pending', 'quitarse «DJ» de la ficha no abre una solicitud de DJ');
    // Desde el panel, con su propia sesión.
    const panel = async x => { const { default: pg } = await import('pg'); const c = new pg.Client('postgres://postgres:local@127.0.0.1:54490/xpeak'); await c.connect();
      try { await c.query('begin'); await c.query("select set_config('request.jwt.claims',$1,true)", [JSON.stringify({ sub: x.p.u, role: 'authenticated' })]); await c.query('set local role authenticated');
        const u = await c.query("update flash_bookings set status='disponible', precio_orientativo=120 where id=$1", [x.r]); return `filas ${u.rowCount}`; } catch (e) { return e.message; } finally { await c.query('rollback'); await c.end(); } };
    ok(/sin_plan/.test(await panel(truco)), 'tampoco desde el panel', await panel(truco));
    const az2 = await sinPlan('azafata', 'azafata'); ok(await panel(az2) === 'filas 1', 'la azafata, también desde el panel', await panel(az2));
  }],
  ['sin plan, cerrada, pasada', async () => {
    const a = await nueva(); const t = await llave(a.p, a.r); await q('insert into sin_plan values ($1)', [a.p.u]);
    ok((await llama(t, 'puedo', { precio: 300 })).aviso === 'sin_plan' && (await fila(a.r)).status === 'pending', 'sin plan no puede decir que sí');
    const m = await movil(nav); await m.goto(`${WEB}/contestar?t=${t}`); await m.getByRole('link', { name: 'Ver planes' }).waitFor(); await foto(m, 'c6-sinplan'); await m.context().close();
    ok((await llama(t, 'nopuedo')).estado === 'nopuede', 'pero sí que no');
    const b = await nueva(), tb = await llave(b.p, b.r), o = await usuario({ nombre: 'Elegido' }); await reserva(b.c, o, { status: 'confirmed' });
    ok((await llama(tb, 'puedo', { precio: 300 })).estado === 'cerrada' && (await fila(b.r)).status === 'pending', 'ya tiene a otro DJ: cerrada');
    const f = await nueva(), tf = await llave(f.p, f.r), fot = await usuario({ nombre: 'Foto', rol: 'fotografo' }); await reserva(f.c, fot, { status: 'confirmed', event_description: 'Cliente particular que busca fotógrafo para un evento de tipo Cumpleaños.' });
    ok((await llama(tf, 'ver')).estado === 'abierta', 'que tenga fotógrafo no cierra al DJ');
    const d = await nueva(), td = await llave(d.p, d.r); await q('update flash_bookings set event_date=$1 where id=$2', [dia(-2), d.r]);
    ok((await llama(td, 'puedo', { precio: 300 })).estado === 'pasada', 'fiesta pasada');
    const e = await nueva(), te = await llave(e.p, e.r); await q("update flash_bookings set status='cancelled' where id=$1", [e.r]);
    ok((await llama(te, 'puedo', { precio: 300 })).estado === 'cerrada' && (await fila(e.r)).status === 'cancelled', 'retirada por el cliente');
  }],
  ['seguridad', async () => {
    const a = await nueva({ event_description: '[Horario: 23-3] Cliente particular que busca dj para un evento de tipo Boda. Llámame al 612345678 o ana@correo.es' }), t = await llave(a.p, a.r), otro = await usuario({ nombre: 'Otro' });
    const v = JSON.stringify(await llama(t, 'ver'));
    ok(!/612345678|correo\.es|prueba\.invalid|user_id/.test(v), 'no enseña el teléfono ni el correo del cliente', v);
    for (const [x, n] of [[t.slice(0, -3) + 'AAA', 'tocado'], ['', 'vacío'], [firmar(a.p.u, dia(17)), 'la llave de «Tu fiesta»']]) ok((await llama(x, 'puedo', { precio: 1 })).motivo === 'invalido', `enlace ${n}: no abre`);
    ok((await fiesta(t, 'ver')).ok === false, 'y este enlace no abre «Tu fiesta»');
    await correoA(otro.u, 'booking_received', { booking_id: a.r }); await espera(150);
    ok(!enlaceDe(correos(otro.u).at(-1)), 'a otro profesional no se le da la llave de esta');
    await correoA(a.p.u, 'booking_received', { booking_id: a.r, email: 'ladron@prueba.invalid' }, { 'content-type': 'application/json', authorization: `Bearer ${K.ANON}`, 'x-forwarded-for': '9.9.9.9' }); await espera(150);
    ok(!salida('correo', c => c.to.includes('ladron')).length, 'desde fuera no se puede mandar a otro correo');
    ok(correos(a.p.u).length === 2 && !enlaceDe(correos(a.p.u).at(-1)), 'ni pedir el enlace desde fuera', correos(a.p.u).length);
    const directo = await como(a.p.u, 'rpc/contestar_solicitud', { p_pro: a.p.u, p_booking: a.r }); ok(directo.http >= 400, 'nadie llama a la regla de la base por su cuenta', directo);
    for (const o of [{ precio: 0 }, { precio: 'x' }, { precio: 300, horas: '99' }, {}]) ok((await llama(t, 'puedo', o)).motivo === 'datos', `datos malos: ${JSON.stringify(o)}`);
    await q('update flash_bookings set professional_user_id=$1 where id=$2', [otro.u, a.r]); ok((await llama(t, 'ver')).motivo === 'invalido', 'si la solicitud pasa a otro, su enlace deja de valer');
    // sin fecha de fiesta y con el enlace de hace 61 días: no se guarda nada
    const v2 = await nueva({ event_date: 'Por confirmar' }), k = crypto.createHmac('sha256', K.SERVICIO).update('xpeak-contestar-solicitud-v1').digest();
    const llaveDe = dias => { const x = Buffer.from(JSON.stringify({ u: v2.p.u, b: v2.r, iat: Date.now() - dias * 86_400_000, c: 'e' })); return `${x.toString('base64url')}.${crypto.createHmac('sha256', k).update(x).digest('base64url')}`; };
    for (const a2 of ['puedo', 'nopuedo']) ok((await llama(llaveDe(61), a2, { precio: 300 })).motivo === 'caducado' && (await fila(v2.r)).status === 'pending', `enlace caducado: «${a2}» no guarda nada`);
    ok((await llama(llaveDe(59), 'puedo', { precio: 300 })).estado === 'puede', 'con 59 días todavía vale');
    const b = await nueva({ source: 'web' }); await correoA(b.p.u, 'booking_received', { booking_id: b.r }); await espera(150); ok(!enlaceDe(correos(b.p.u).at(-1)), 'las que no son de particular siguen igual');
  }],
  ['WhatsApp y recordatorio', async () => {
    const tel = `62${String(Date.now()).slice(-7)}`, a = await nueva({}, { plan: 'business', tel });
    const empuja = tag => fetch(`${K.api}/functions/v1/send-push`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-internal-secret': 'interno-local', authorization: `Bearer ${K.ANON}` }, body: JSON.stringify({ user_id: a.p.u, title: 'Te llega primero por ser Premium', body: 'Ana quiere contratarte', url: '/dashboard?view=flashbooking&tab=solicitudes', tag }) });
    const boton = () => salida('whatsapp', w => w.to === `34${tel}`).map(w => w.template.components[1].parameters[0].text);
    await empuja(`flash-${a.r}`); await espera(500); const s = boton()[0];
    ok(s?.startsWith('contestar?t='), 'el botón del WhatsApp abre la página', boton());
    const t = s.split('t=')[1]; ok((await llama(t, 'ver')).estado === 'abierta', 'y abre');
    await q("update alert_preferences set whatsapp_phone='699999999' where user_id=$1", [a.p.u]); ok((await llama(t, 'ver')).motivo === 'invalido', 'si cambia de número, el del viejo no vale');
    await q('update alert_preferences set whatsapp_phone=$1 where user_id=$2', [tel, a.p.u]);
    await q("update flash_bookings set created_at=now()-interval '20 minutes' where id=$1", [a.r]); await q('select remind_pending_flash_bookings()'); await espera(1500);
    const c = correos(a.p.u, /esperando respuesta/); ok(c.length === 1 && !!enlaceDe(c[0]), 'el recordatorio también lleva el enlace', c.map(x => x.subject));
    await encender(false); await empuja(`flash-${a.r}`); await espera(500); ok(boton().at(-1) === 'dashboard?view=flashbooking&tab=solicitudes', 'apagado: todo como antes', boton());
    ok((await llama(t, 'puedo', { precio: 300 })).motivo === 'apagado', 'y la página no contesta'); await encender(true);
  }],
  ['cobertura mala', async () => {
    const a = await nueva(), t = await llave(a.p, a.r); const m = await movil(nav); await m.goto(`${WEB}/contestar?t=${t}`); await m.getByRole('button', { name: /^Sí, puedo/ }).waitFor();
    await m.context().setOffline(true); await m.getByRole('button', { name: /^Sí, puedo/ }).click();
    await m.getByText('No ha llegado').waitFor(); await foto(m, 'c7-sinred'); ok(await m.getByLabel('Tu precio total').inputValue() === '280', 'sin conexión avisa y no pierde lo escrito');
    await m.context().setOffline(false); await m.getByRole('button', { name: /^Sí, puedo/ }).click(); await m.getByRole('heading', { name: 'Ana ya puede ver tu precio' }).waitFor(); ok((await fila(a.r)).status === 'disponible', 'a la segunda llega'); await m.context().close();
  }],
  ['«Tu fiesta» enseña la conversación entera', async () => {
    await q("update interruptores set activo=true where clave='tu_fiesta'");
    const { c, p: a } = await nueva({ status: 'disponible', precio_orientativo: 300 }); for (const x of ['Hola Bea', 'Me puedes explicar un poco la fiesta', 'Dónde sería, personas, horario...']) await escribe(a, c, x);
    const m = await movil(nav); await m.goto(`${WEB}/mi-fiesta?t=${encodeURIComponent(firmar(c.u, dia(17)))}`);
    await m.getByRole('button', { name: /Te ha escrito 3 mensajes/ }).click(); await m.getByText('Me puedes explicar un poco la fiesta').waitFor(); await espera(500);
    ok(await m.locator('.hilo p').count() === 3, 'los tres mensajes de Jonny, no solo el último'); await foto(m, 'c8-tufiesta'); await m.context().close();
  }],
].filter(([n]) => solo.test(n)));
