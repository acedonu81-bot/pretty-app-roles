// WhatsApp, correos, dudas, «ninguno me convence» y plazos. Con arrancar.mjs abierto: node probar-avisos.mjs
import { acepta, caso, chat, como, dia, escribe, espera, fiesta, firmar, funcion, id, ok, pruebas, q, reserva, salida, usuario } from './comun.mjs';
const boton = w => w.template.components[1].parameters[0].text;
const wa = tel => salida('whatsapp', w => w.to === `34${tel}`);
const correos = (u, re = /./) => salida('correo', c => c.to.includes(u.slice(0, 6)) && re.test(c.subject));
const interruptor = v => q("update interruptores set activo=$1 where clave='tu_fiesta'", [v]);
const abre = async enlace => fiesta(new URL(enlace.replace(/^mi-fiesta/, 'https://xpeak.es/mi-fiesta')).searchParams.get('t'), 'ver');
let n = 0; const tel = () => `62${String(Date.now()).slice(-5)}${String(++n).padStart(2, '0')}`;
await pruebas([
  ['whatsapp', async () => {
    const T = tel(), { c, a, r } = await caso('Ana', { tel: T });
    await q("update flash_bookings set status='pending', disponible_at=null where created_by=$1", [c.u]);
    await como(a.u, `flash_bookings?id=eq.${r.a}`, { status: 'disponible' }, 'PATCH'); await espera(700);
    ok(wa(T).length === 1 && boton(wa(T)[0]).startsWith('mi-fiesta?t='), '«Está disponible»: el botón abre su página', wa(T).map(boton));
    const v = await abre(boton(wa(T)[0]));
    ok(v.ok && v.pros.length === 1 && v.pros[0].nombre === 'Jonny', 'el botón enseña a quien ha contestado', v);
    // le escribe alguien de fuera de esta fiesta: su chat de siempre
    await q('delete from whatsapp_envios where user_id=$1', [c.u]);
    const fuera = await usuario({ nombre: 'Fuera' }); await escribe(fuera, c, 'Hola, ¿sigues buscando?'); await espera(700);
    ok(wa(T).length === 2 && boton(wa(T)[1]).startsWith('acceso?t='), 'otro que no es de esta fiesta: enlace de siempre', wa(T).map(boton));
    await q('delete from whatsapp_envios where user_id=$1', [c.u]);
    await escribe(a, c, 'Llevo micro también'); await espera(700);
    ok(boton(wa(T)[2]).startsWith('mi-fiesta?t='), '«Te ha escrito»: su página');
    ok((await abre(boton(wa(T)[2]))).pros[0].mensaje.texto === 'Llevo micro también', 'y allí se lee el mensaje');
    // al profesional no le cambia nada
    const TP = tel(), pro = await usuario({ nombre: 'Prem', plan: 'business', tel: TP });
    const rp = await reserva(c, pro); await fiesta(firmar(c.u, dia(17)), 'duda', { id: rp, opciones: ['musica'] }); await espera(700);
    ok(wa(TP).length === 1 && boton(wa(TP)[0]) === 'dashboard?view=messages', 'el WhatsApp del profesional sigue abriendo su chat', wa(TP).map(boton));
  }],
  ['comparativa', async () => {
    // Como en la realidad: les llega pendiente y cada uno pulsa «Sí, puedo».
    const contestan = async x => { await q("update flash_bookings set status='pending', disponible_at=null where created_by=$1", [x.c.u]);
      for (const [p, i] of [[x.a, x.r.a], [x.b, x.r.b], [x.x, x.r.x]]) await como(p.u, `flash_bookings?id=eq.${i}`, { status: 'disponible' }, 'PATCH');
      await espera(700); await funcion('particular-comparativa'); await espera(300); };
    const T = tel(), con = await caso('Eva', { tel: T }); await contestan(con);
    const suyos = correos(con.c.u);
    ok(suyos.length === 2 && suyos.every(x => (x.html.match(/mi-fiesta\?t=/g) ?? []).length >= 1 && !/responder\?r=si/.test(x.html)), 'correos (el primero y los demás): un botón, su página', suyos.map(x => x.subject));
    ok(wa(T).length === 3 && wa(T).every(w => boton(w).startsWith('mi-fiesta?t=')), 'contestan tres: tres WhatsApp, uno por profesional, y a su página', wa(T).map(boton));
    const [m] = await q('select content from messages where sender_id=$1', [con.a.u]);
    ok(m?.content === 'Sí, puedo. Mi precio: 300 € por 4 horas.', 'el chat dice el precio total', m);
    await funcion('particular-comparativa'); ok(correos(con.c.u).length === 2 && wa(T).length === 3, 'segundo pase: nada repetido');
    // Diez a la vez y sin nada reciente: sale uno.
    const T3 = tel(), muchos = await usuario({ nombre: 'Rosa', rol: 'pending', tel: T3 });
    const turnos = await Promise.all(Array.from({ length: 10 }, () => q("select whatsapp_turno($1,'mensaje',now()-interval '10 min') t", [muchos.u])));
    ok(turnos.filter(([x]) => x.t).length === 1, 'diez avisos a la vez: un solo turno', turnos.map(([x]) => x.t));
    await interruptor(false);
    const T2 = tel(), sin = await caso('Luis', { tel: T2 }); await contestan(sin);
    const viejo = correos(sin.c.u);
    ok(viejo.length === 2 && viejo.every(x => /responder\?r=si/.test(x.html) && !/mi-fiesta/.test(x.html)), 'apagado: los correos de siempre');
    ok(boton(wa(T2)[0]).startsWith('acceso?t='), 'apagado: el WhatsApp de siempre', wa(T2).map(boton));
    ok((await fiesta(sin.t, 'ver')).motivo === 'apagado', 'apagado: la página lo sabe');
    await interruptor(true);
  }],
  ['diez minutos por profesional', async () => {
    const texto = w => JSON.stringify(w.template.components[0]);
    const pasan = (u, min) => q("update whatsapp_envios set created_at = created_at - make_interval(mins => $2) where user_id=$1", [u, min]);
    const esperando = async u => (await q('select * from whatsapp_aplazados where user_id=$1', [u])).length;
    // Con los precios de la muestra ya avisados: así solo se cuenta lo que pasa después.
    const nueva = async () => { const T = tel(), x = await caso('Bea', { tel: T }); await funcion('particular-comparativa'); await espera(500); await q('delete from whatsapp_envios where user_id=$1', [x.c.u]); return { n: wa(T).length, T, ...x }; };
    const van = x => wa(x.T).slice(x.n);
    // tres mensajes seguidos del mismo: uno al momento y otro a los 10 minutos con lo último
    let x = await nueva();
    for (const m of ['Hola', '¿Qué tal?', 'Hago cumpleaños']) { await escribe(x.a, x.c, m); await espera(300); }
    await espera(400);
    ok(van(x).length === 1 && await esperando(x.c.u) === 1, 'tres seguidos del mismo: sale uno y lo demás espera', van(x).length);
    await funcion('particular-comparativa'); ok(van(x).length === 1, 'antes de 10 minutos no sale');
    // otro profesional a la vez: al momento
    await escribe(x.b, x.c, 'Yo también puedo'); await espera(600);
    ok(van(x).length === 2 && /Yo también puedo/.test(texto(van(x)[1])), 'otro profesional: avisa al momento', van(x).map(texto));
    await pasan(x.c.u, 11); await funcion('particular-comparativa');
    ok(van(x).length === 3 && /Hago cumpleaños/.test(texto(van(x)[2])) && await esperando(x.c.u) === 0, 'a los 10 minutos sale lo que faltaba', van(x).map(texto));
    await pasan(x.c.u, 11); await funcion('particular-comparativa'); ok(van(x).length === 3, 'y no se repite');
    // ya lo ha leído, o lo ha visto en «Tu fiesta»
    x = await nueva(); await escribe(x.a, x.c, 'Uno'); await espera(300); await escribe(x.a, x.c, 'Dos'); await espera(600);
    await q('update messages set read=true where sender_id=$1', [x.a.u]); await pasan(x.c.u, 11); await funcion('particular-comparativa');
    ok(van(x).length === 1 && await esperando(x.c.u) === 0, 'si ya lo ha leído, no se le avisa');
    x = await nueva(); await escribe(x.a, x.c, 'Uno'); await espera(300); await escribe(x.a, x.c, 'Dos'); await espera(600);
    await fiesta(x.t, 'ver'); await pasan(x.c.u, 11); await funcion('particular-comparativa');
    ok(van(x).length === 1, 'si ha abierto «Tu fiesta», tampoco');
    // escribe y a los 2 minutos da precio: el precio sale aunque lea el chat
    x = await nueva(); await q("update flash_bookings set status='pending', disponible_at=null where id=$1", [x.r.a]);
    await escribe(x.a, x.c, 'Ahora te digo precio'); await espera(400);
    await como(x.a.u, `flash_bookings?id=eq.${x.r.a}`, { status: 'disponible' }, 'PATCH'); await espera(600);
    await q('update messages set read=true where sender_id=$1', [x.a.u]); await pasan(x.c.u, 11); await funcion('particular-comparativa');
    ok(van(x).length === 2, 'mensaje y luego precio del mismo: el precio no se pierde', van(x).map(texto));
    // si vuelve a escribir pasado el rato, ese aviso ya cubre el que esperaba
    x = await nueva(); await escribe(x.a, x.c, 'Uno'); await espera(300); await escribe(x.a, x.c, 'Dos'); await espera(600);
    await pasan(x.c.u, 11); await escribe(x.a, x.c, 'Tres'); await espera(600); await pasan(x.c.u, 11); await funcion('particular-comparativa');
    ok(van(x).length === 2, 'el que sale después cubre al que esperaba', van(x).map(texto));
    // lo antiguo se borra sin avisar
    x = await nueva(); await escribe(x.a, x.c, 'Uno'); await espera(300); await escribe(x.a, x.c, 'Dos'); await espera(600);
    await q("update whatsapp_aplazados set created_at=now()-interval '25 hours' where user_id=$1", [x.c.u]); await pasan(x.c.u, 11); await funcion('particular-comparativa');
    ok(van(x).length === 1 && await esperando(x.c.u) === 0, 'de hace más de un día: no sale');
    // se da de baja mientras esperaba
    x = await nueva(); await escribe(x.a, x.c, 'Uno'); await espera(300); await escribe(x.a, x.c, 'Dos'); await espera(600);
    await q('update alert_preferences set whatsapp_activo=false where user_id=$1', [x.c.u]); await pasan(x.c.u, 11); await funcion('particular-comparativa');
    ok(van(x).length === 1, 'si se da de baja, no sale');
    // dos pases del cron a la vez
    x = await nueva(); await escribe(x.a, x.c, 'Uno'); await espera(300); await escribe(x.a, x.c, 'Dos'); await espera(600);
    await pasan(x.c.u, 11); await Promise.all([funcion('particular-comparativa'), funcion('particular-comparativa')]);
    ok(van(x).length === 2, 'dos pases a la vez: sale una vez', van(x).length);
    ok((await como(x.c.u, 'rpc/whatsapp_aplazados_listos', { p_desde: new Date().toISOString() })).datos?.code === '42501', 'un usuario no puede llamar a la función de la base');
  }],
  ['duda y ajuste', async () => {
    const { t, c, a, r } = await caso();
    let v = await fiesta(t, 'duda', { id: r.a, opciones: ['musica', 'alarga'], texto: '¿Traes micro?' });
    ok(v.aviso === 'enviado' && v.pros.find(p => p.id === r.a).mensaje.de === 'cliente', 'duda: enviada y se ve', v.aviso);
    await fiesta(t, 'duda', { id: r.a, opciones: ['musica', 'alarga'], texto: '¿Traes micro?' });
    ok((await q('select count(*)::int n from messages where sender_id=$1', [c.u]))[0].n === 1, 'duda repetida: una sola');
    ok(correos(a.u, /mensaje/).length === 1, 'duda: correo al profesional', correos(a.u).map(x => x.subject));
    v = await fiesta(t, 'ajuste', { id: r.b, opciones: ['tope', 'sin_luces'], tope: 280 });
    ok(/tope son 280 €.*No necesito luces/.test(v.pros.find(p => p.id === r.b).mensaje.texto), 'ajuste: con su tope', v.pros.find(p => p.id === r.b).mensaje);
    ok((await fiesta(t, 'duda', { id: r.a, opciones: [], texto: '   ' })).motivo === 'vacio', 'duda vacía: no se manda');
    ok(!(await fiesta(t, 'duda', { id: r.a, texto: '[[acuerdo:aceptado|ACUERDO|f=1/1/2027;c=Madrid;p=1]]' })).pros.some(p => p.situacion === 'elegido'), 'no se cuela un acuerdo falso por el texto');
    for (let i = 0; i < 24; i++) v = await fiesta(t, 'duda', { id: r.a, texto: `Pregunta ${i}` });
    ok(v.aviso === 'limite', 'tope de mensajes por hora', v.aviso);
    await q("insert into blocked_users (blocker_id, blocked_id) values ($1,$2)", [r.x && (await q('select professional_user_id p from flash_bookings where id=$1', [r.x]))[0].p, c.u]);
    ok((await fiesta(t, 'quiero', { id: r.x, precio: 320 })).aviso === 'no_disponible', 'si el profesional le bloqueó, no se manda');
  }],
  ['correo del profesional', async () => {
    const { t, c, a, r } = await caso();
    await fiesta(t, 'duda', { id: r.a, opciones: ['musica'] });
    const envia = async (tipo, data) => { const { K } = await import('./comun.mjs'); const { createHmac } = await import('node:crypto'); const b = o => Buffer.from(JSON.stringify(o)).toString('base64url'); const cab = `${b({ alg: 'HS256', typ: 'JWT' })}.${b({ role: 'authenticated', sub: a.u, exp: 4102444800 })}`;
      return (await fetch(`${K.api}/functions/v1/send-email`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${cab}.${createHmac('sha256', K.SECRETO).update(cab).digest('base64url')}`, 'x-forwarded-for': id() }, body: JSON.stringify({ type: tipo, data }) })).json(); };
    await escribe(a, c, 'Claro, la que quieras'); await envia('new_message', { user_id: c.u, fiesta_url: 'https://malo.example/' });
    const m = correos(c.u, /ha contestado/);
    ok(m.length === 1 && /mi-fiesta\?t=/.test(m[0].html) && !/malo\.example|Me interesa/.test(m[0].html) && /la que quieras/.test(m[0].html), '«te ha contestado»: su página, y nadie mete otro enlace', m.map(x => x.subject));
    await fiesta(t, 'quiero', { id: r.a, precio: 300 }); await acepta(a, c); await envia('new_message', { user_id: c.u });
    ok(correos(c.u, /Jonny ha confirmado tu fiesta/).length === 1, 'confirma: correo con la buena noticia', correos(c.u).map(x => x.subject));
    ok((await envia('fiesta_sin_confirmar', { user_id: c.u, profesional: 'X' })).error, 'un usuario no puede mandar el aviso de «sin confirmar»');
  }],
  ['ninguno', async () => {
    const { t, c, a, r } = await caso();
    const reservas = [await usuario({ nombre: 'Nuevo' }), await usuario({ nombre: 'Otro' })];
    const [base] = await q('select requester_name, requester_contact, event_date, event_location, event_description, created_by, source from flash_bookings where id=$1', [r.a]);
    for (const [i, p] of reservas.entries()) await q("insert into reparto_cola (created_by, event_date, event_location, professional_user_id, professional_name, professional_role, tipo, orden, fila) values ($1,$2,'Madrid',$3,$4,'dj','suplente',$5,$6)", [c.u, dia(17), p.u, p.nombre, i, base]);
    await fiesta(t, 'quiero', { id: r.a, precio: 300 });
    let v = await fiesta(t, 'ninguno', { motivos: ['precio', 'nada'] });
    ok(v.aviso === 'buscando' && v.pendientes === 2 && v.pros.every(p => p.apartado && p.situacion === 'libre'), 'ninguno: entran los dos siguientes y se retira lo elegido', v);
    ok(correos(reservas[0].u).length === 1 && correos(reservas[1].u).length === 1, 'ninguno: les llega la solicitud');
    ok((await acepta(a, c)).sin, 'ninguno: el elegido ya no puede cerrar');
    const antes = correos('info', /no ha elegido/).length;
    v = await fiesta(t, 'ninguno', { motivos: [] });
    ok(v.pendientes === 2 && correos('info', /no ha elegido/).length === antes, 'ninguno otra vez: no molesta a nadie más');
    // contesta uno nuevo
    const [f] = await q('select id from flash_bookings where professional_user_id=$1', [reservas[0].u]);
    await como(reservas[0].u, `flash_bookings?id=eq.${f.id}`, { status: 'disponible', precio_orientativo: 250, precio_total: true }, 'PATCH');
    const previos = correos(c.u).length; await funcion('particular-comparativa');
    ok(correos(c.u).length === previos + 1, 'contesta uno nuevo: se le avisa', correos(c.u).map(x => x.subject));
    v = await fiesta(t, 'ver'); ok(v.pros[0].nombre === 'Nuevo' && !v.pros[0].apartado, 'y sale el primero', v.pros.map(p => p.nombre));
    // sin cola: a XPEAK, una vez
    const quien = `Marta${id().slice(0, 4)}`, o = await caso(quien); await Promise.all([fiesta(o.t, 'ninguno', { motivos: ['estilo'] }), fiesta(o.t, 'ninguno', { motivos: ['estilo'] })]);
    const av = salida('correo', x => x.subject.includes(`${quien} no ha elegido`));
    ok(av.length === 1 && av[0].to === 'info@xpeak.es' && /busca otro estilo/.test(av[0].html), 'sin nadie en la cola: un aviso a XPEAK', av.map(x => x.to));
  }],
  ['sin confirmar', async () => {
    const T = tel(), con = await caso('Ana', { tel: T }), sin = await caso('Sara');
    for (const x of [con, sin]) await fiesta(x.t, 'quiero', { id: x.r.a, precio: 300 });
    await espera(400); await funcion('particular-comparativa');
    ok(correos(sin.c.u, /aún no ha confirmado/).length === 0, 'recién elegido: no se avisa');
    await q("update flash_bookings set quiero_at = now() - interval '25 hours' where id = any($1)", [[con.r.a, sin.r.a]]);
    await q('delete from whatsapp_envios where user_id=$1', [con.c.u]);
    await funcion('particular-comparativa'); await funcion('particular-comparativa');
    ok(correos(sin.c.u, /Jonny aún no ha confirmado/).length === 1, 'a las 24 h: un correo', correos(sin.c.u).map(x => x.subject));
    ok(wa(T).filter(w => /aún no ha confirmado/.test(JSON.stringify(w))).length === 1 && !correos(con.c.u, /aún no/).length, 'con WhatsApp: por ahí y sin correo', wa(T).length);
    ok((await q("select 1 from notifications where user_id=$1 and type='acuerdo_sin_confirmar'", [sin.a.u])).length === 1, 'y se lo recuerda al profesional una vez');
    // si ya había contestado otra cosa, no
    const y = await caso(); await fiesta(y.t, 'quiero', { id: y.r.a, precio: 300 }); await escribe(y.a, y.c, '[[acuerdo:aceptado|ACUERDO|f=1/1/2027;c=Madrid;p=350]]');
    await q("update flash_bookings set quiero_at = now() - interval '25 hours' where id=$1", [y.r.a]); await funcion('particular-comparativa');
    ok(correos(y.c.u, /aún no/).length === 0, 'si ha contestado con otro precio, no se dice que no contesta');
    ok(await chat(y.a.u, y.c.u), '');
  }],
]);
