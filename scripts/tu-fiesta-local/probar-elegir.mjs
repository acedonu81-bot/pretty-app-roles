// Elegir, cambiar, confirmar y carreras. Con arrancar.mjs abierto: node probar-elegir.mjs
import { K, acepta, acuerdos, barras, caso, como, dia, escribe, espera, fiesta, firmar, ok, pruebas, q, reserva, salida, usuario } from './comun.mjs';
const de = (v, id) => v.pros.find(p => p.id === id);
await pruebas([
  ['ver', async () => {
    const { t, r, c } = await caso('Ana', { tel: '611000001' });
    const v = await fiesta(t, 'ver');
    ok(v.ok && v.estado === 'abierta' && v.pros.length === 3, 'ver: tres', v);
    ok(v.pros[0].id === r.x && v.pros[1].id === r.a && v.pros[2].id === r.b, 'ver: Premium primero y luego quien antes contestó', v.pros?.map(p => p.nombre));
    ok(v.evento === 'Cumpleaños' && v.horario === 'De 20:00 a 00:00' && v.canal === 'whatsapp', 'ver: cabecera', v);
    ok(de(v, r.a).precio === 300 && !de(v, r.a).desde && de(v, r.a).horas === 4 && de(v, r.x).desde, 'ver: total y desde', v.pros);
    const crudo = JSON.stringify(v);
    ok(!/prueba\.invalid|611000001/.test(crudo) && !crudo.includes(c.u), 'ver: no enseña correo, teléfono ni cuenta');
    ok((await q('select count(*)::int n from messages where sender_id=$1', [c.u]))[0].n === 0, 'ver: abrir no contesta nada');
  }],
  ['calendario', async () => {
    const { t, r } = await caso();
    const pide = (x, i) => fetch(`${K.api}/functions/v1/mi-fiesta?${new URLSearchParams({ t: x, id: i })}`);
    const g = await pide(t, r.a), txt = await g.text(), d = dia(17).replace(/-/g, '');
    ok(g.ok && /^text\/calendar/.test(g.headers.get('content-type')) && txt.includes(`DTSTART;VALUE=DATE:${d}`) && /Horario: De 20:00 a 00:00/.test(txt) && /LOCATION:Madrid/.test(txt) && /BEGIN:VCALENDAR\r\n/.test(txt), 'calendario: archivo con día, hora y sitio', txt);
    ok((await pide(t, crypto.randomUUID())).status === 404 && !/BEGIN/.test(await (await pide('x.y', r.a)).text()), 'calendario: sin enlace bueno no da nada');
  }],
  ['quiero', async () => {
    const { t, r, c, a, b } = await caso();
    const v = await fiesta(t, 'quiero', { id: r.a, precio: 300 });
    ok(v.aviso === 'propuesto' && de(v, r.a).situacion === 'elegido', 'quiero: elegido', v);
    const m = await acuerdos(c.u, a.u);
    ok(m.length === 1 && m[0].content === `[[acuerdo:aceptado|ACUERDO|f=${barras(dia(17))};c=Madrid;p=300;e=Cumpleaños]]`, 'quiero: mensaje exacto', m);
    await espera(400);
    ok(salida('correo', x => x.to.startsWith(`jonny.${a.u.slice(0, 6)}`) && /propone un acuerdo/.test(x.subject)).length === 1, 'quiero: un correo al profesional');
    const w = await fiesta(t, 'quiero', { id: r.a, precio: 300 });
    ok(w.aviso === 'ya' && (await acuerdos(c.u, a.u)).length === 1, 'quiero otra vez: no se repite', w.aviso);
    // cambia de idea
    const z = await fiesta(t, 'quiero', { id: r.b, precio: 340 });
    ok(z.aviso === 'propuesto' && de(z, r.b).situacion === 'elegido' && de(z, r.a).situacion === 'libre', 'cambiar: el nuevo elegido y el anterior libre', z);
    ok((await acuerdos(c.u, a.u))[0].deleted_at, 'cambiar: retira la propuesta anterior');
    ok((await q("select 1 from notifications where user_id=$1 and type='acuerdo_retirado'", [a.u])).length === 1, 'cambiar: se lo dice al anterior');
    const mal = await acepta(a, c);
    ok(mal.sin, 'cambiar: el anterior ya no tiene nada que aceptar');
    // confirma
    await q("insert into flash_bookings (professional_name, professional_role, requester_name, requester_contact, event_date, event_location, event_description, status, created_by, professional_user_id, source) select 'Tarde','dj',requester_name,requester_contact,event_date,event_location,event_description,'pending',created_by,$2,'particular' from flash_bookings where id=$1", [r.a, (await usuario({ nombre: 'Tarde' })).u]);
    const cierre = await acepta(b, c);
    ok(cierre.http === 200, 'confirma: el profesional cierra', cierre);
    const f = await fiesta(t, 'ver');
    ok(de(f, r.b).situacion === 'confirmado' && de(f, r.b).precio === 340 && f.pros[0].id === r.b, 'confirma: confirmado y el primero', f.pros);
    ok(de(f, r.a).cubierto && f.horario === 'De 20:00 a 00:00', 'confirma: los demás cubiertos y el horario no se pierde', f);
    ok((await q("select status from flash_bookings where created_by=$1 and professional_name='Tarde'", [c.u]))[0].status === 'cancelled', 'confirma: quien no había contestado deja de esperar');
    ok((await q("select 1 from notifications where user_id=$1 and type='solicitud_resuelta'", [a.u])).length === 1, 'confirma: avisa a los demás');
    ok((await fiesta(t, 'quiero', { id: r.a, precio: 300 })).aviso === 'cubierta', 'confirma: ya no deja elegir a otro');
    // se cae el acuerdo
    const [bk] = await q("select id from flash_bookings where created_by=$1 and status='confirmed'", [c.u]);
    const can = await como(b.u, 'rpc/cancelar_acuerdo_chat', { p_booking_id: bk.id });
    ok(can.http === 200, 'cancelar un acuerdo nacido de una solicitud (antes fallaba)', can);
    const g = await fiesta(t, 'quiero', { id: r.a, precio: 300 });
    ok(g.aviso === 'propuesto', 'se cae: puede elegir a otro', g.aviso);
  }],
  ['toques', async () => {
    const { t, r, c, a, b } = await caso();
    const v = await Promise.all(Array.from({ length: 10 }, () => fiesta(t, 'quiero', { id: r.a, precio: 300 })));
    ok(v.every(x => x.ok) && (await acuerdos(c.u, a.u)).length === 1, 'diez toques a la vez: un acuerdo', v.map(x => x.aviso));
    await Promise.all([fiesta(t, 'quiero', { id: r.a, precio: 300 }), fiesta(t, 'quiero', { id: r.b, precio: 340 }), fiesta(t, 'quiero', { id: r.x, precio: 320 }), fiesta(t, 'quiero', { id: r.b, precio: 340 })]);
    const e = (await fiesta(t, 'ver')).pros.filter(p => p.situacion === 'elegido');
    ok(e.length === 1, 'dos móviles eligen a distintos: queda uno', e.map(p => p.nombre));
    ok((await q('select count(*)::int n from conversations where participant_a=$1 or participant_b=$1', [c.u]))[0].n === 3 && b, 'sin chats repetidos');
  }],
  ['carrera', async () => {
    let dobles = 0, colgados = 0;
    await Promise.all(Array.from({ length: 40 }, async (_, i) => {
      const { t, r, c, a } = await caso();
      await fiesta(t, 'quiero', { id: r.a, precio: 300 });
      await Promise.all([acepta(a, c).catch(() => 0), espera(i * 3).then(() => fiesta(t, 'quiero', { id: r.b, precio: 340 }))]);
      const v = await fiesta(t, 'ver');
      const conf = v.pros.filter(p => p.situacion === 'confirmado').length, el = v.pros.filter(p => p.situacion === 'elegido').length;
      if (conf + el > 1) dobles++; if (conf + el === 0) colgados++;
    }));
    ok(dobles === 0, 'acepta uno mientras el cliente cambia: nunca dos', dobles); ok(colgados === 0, 'ni se queda sin ninguno', colgados);
  }],
  ['propone', async () => {
    const { t, r, c, a, b, x } = await caso();
    await escribe(a, c, `[[acuerdo:aceptado|ACUERDO|f=${barras(dia(17))};c=Madrid;p=250;e=Cumple]]`);
    let v = await fiesta(t, 'ver');
    ok(de(v, r.a).situacion === 'propone' && de(v, r.a).precio === 250 && !de(v, r.a).otraFecha, 'nuevo precio: se ve', de(v, r.a));
    v = await fiesta(t, 'quiero', { id: r.a, precio: 300 });
    ok(v.aviso === 'cambio_precio' && (await acuerdos(c.u, a.u)).length === 1, 'precio viejo en pantalla: no acepta sin enseñarlo', v.aviso);
    v = await fiesta(t, 'quiero', { id: r.a, precio: 250 });
    ok(v.aviso === 'confirmado' && de(v, r.a).situacion === 'confirmado' && de(v, r.a).precio === 250, 'aceptar su precio: cerrado al momento', v);
    const o = await caso();
    await escribe(o.b, o.c, `[[acuerdo:aceptado|ACUERDO|f=${barras(dia(24))};c=Toledo;p=340]]`);
    v = await fiesta(o.t, 'ver');
    ok(de(v, o.r.b).otraFecha === dia(24) && de(v, o.r.b).otraCiudad === 'Toledo', 'otro día y otro sitio: se avisa', de(v, o.r.b));
    ok((await fiesta(o.t, 'quiero', { id: o.r.b, precio: 340 })).aviso === 'cambio_fecha', 'otro día: no se acepta sin verlo');
    ok((await fiesta(o.t, 'quiero', { id: o.r.b, precio: 340, otraFecha: dia(24) })).aviso === 'cambio_ciudad', 'otro sitio: no se acepta sin verlo');
    v = await fiesta(o.t, 'quiero', { id: o.r.b, precio: 340, otraFecha: dia(24), otraCiudad: 'Toledo' });
    const h = de(v, o.r.b);
    ok(v.aviso === 'confirmado' && h?.situacion === 'confirmado' && h.otraFecha === dia(24) && h.otraCiudad === 'Toledo' && v.ciudad === 'Madrid', 'otro día aceptado: sigue en su página', v);
    ok((await fiesta(o.t, 'quiero', { id: o.r.a, precio: 300 })).aviso === 'cubierta' && de(v, o.r.a).cubierto, 'otro día aceptado: no puede elegir a un segundo', v);
    // El enlace de WhatsApp va atado al teléfono de la dueña.
    const s = await caso('Sol', { tel: '620123456' });
    ok((await fiesta(firmar(s.c.u, dia(17), Date.now(), {}), 'ver')).motivo === 'invalido', 'un enlace sin canal no vale');
    await q("insert into correos_demostrados (user_id, email, via, demostrado_at) values ($1, 'x@prueba.invalid', 'google', now() - interval '1 hour') on conflict do nothing", [s.c.u]);
    ok((await fiesta(firmar(s.c.u, dia(17), Date.now(), { c: 'w', h: 'otro' }), 'ver')).motivo === 'invalido', 'enlace mandado a otro teléfono: no abre');
    ok((await fiesta(firmar(s.c.u, dia(17)), 'ver')).ok, 'el del correo sí abre');
    // El profesional no cambia por debajo lo que el cliente vio.
    const z = await caso();
    ok((await como(z.a.u, `flash_bookings?id=eq.${z.r.a}`, { precio_horas: 2, precio_total: true }, 'PATCH')).http < 300, 'antes de elegirle sí puede cambiar su oferta');
    ok((await fiesta(z.t, 'quiero', { id: z.r.a, precio: 300, oferta: 0 })).aviso === 'cambio_precio', 'si cambian las horas mientras mira, se le enseña');
    ok((await como(z.a.u, `flash_bookings?id=eq.${z.r.a}`, { oferta_n: 0 }, 'PATCH')).http >= 400, 'el número de versión no lo toca el profesional');
    ok((await fiesta(z.t, 'quiero', { id: z.r.a, precio: 300, oferta: 1 })).aviso === 'propuesto', 'con lo que ve ahora, sí');
    const fijo = await como(z.a.u, `flash_bookings?id=eq.${z.r.a}`, { precio_horas: 1 }, 'PATCH');
    ok(fijo.http >= 400 && /oferta_ya_elegida/.test(JSON.stringify(fijo)), 'elegido: ya no puede cambiarla', fijo);
    await acepta(z.a, z.c);
    const w = await caso(); await como(w.a.u, `flash_bookings?id=eq.${w.r.a}`, { professional_note: 'Llevo micro' }, 'PATCH');
    await escribe(w.a, w.c, 'Hola'); await escribe(w.c, w.a, `[[acuerdo:aceptado|ACUERDO|f=${barras(dia(17))};c=Madrid;p=300]]`);
    ok(/oferta_ya_elegida/.test(JSON.stringify(await como(w.a.u, `flash_bookings?id=eq.${w.r.a}`, { precio_horas: 1 }, 'PATCH'))), 'aceptado desde el chat: tampoco cambia');
    ok((await como(z.a.u, `flash_bookings?id=eq.${z.r.a}`, { precio_orientativo: 900 }, 'PATCH')).http >= 400, 'confirmado: tampoco');
    // Cambiar sin parar: a la novena, basta.
    const l = await caso(); let ult;
    for (let i = 0; i < 9; i++) ult = await fiesta(l.t, 'quiero', i % 2 ? { id: l.r.b, precio: 340 } : { id: l.r.a, precio: 300 });
    ok(ult.aviso === 'limite', 'cambiar sin parar tiene tope', ult.aviso);
    ok(b && x, '');
  }],
  ['precio escrito', async () => {
    const { t, r, c, a } = await caso();
    await escribe(a, c, 'Te lo dejo en 260 € si es sin luces');
    let v = await fiesta(t, 'ver');
    ok(JSON.stringify(de(v, r.a).otrosPrecios) === '[260]' && de(v, r.a).mensaje.de === 'pro', 'precio escrito: se detecta', de(v, r.a));
    ok((await fiesta(t, 'quiero', { id: r.a, precio: 40 })).aviso === 'cambio_precio', 'un precio inventado no vale');
    v = await fiesta(t, 'quiero', { id: r.a, precio: 260 });
    ok(v.aviso === 'propuesto' && de(v, r.a).precio === 260, 'precio escrito: se le dice que sí a ese', de(v, r.a));
  }],
  ['sin registrar', async () => {
    const { t, r, c, a } = await caso();
    await fiesta(t, 'quiero', { id: r.a, precio: 300 });
    await escribe(a, c, (await acuerdos(c.u, a.u))[0].content); // aceptó y cerró el móvil antes de guardarse
    const v = await fiesta(t, 'ver');
    ok(de(v, r.a).situacion === 'confirmado' && (await q('select status from flash_bookings where id=$1', [r.a]))[0].status === 'confirmed', 'acuerdo a medias: se registra al abrir', v.pros?.map(p => p.situacion));
  }],
  ['otra fecha', async () => {
    const { t, r, c, a } = await caso();
    const otra = await reserva(c, a, { event_date: dia(45), created_at: new Date().toISOString() });
    await fiesta(t, 'quiero', { id: r.a, precio: 300 }); await acepta(a, c);
    const s = await q('select id, status, event_date from flash_bookings where id = any($1)', [[r.a, otra]]);
    ok(s.find(x => x.id === r.a).status === 'confirmed' && s.find(x => x.id === otra).status === 'disponible' && s.find(x => x.id === otra).event_date === dia(45), 'dos fechas con el mismo: confirma la suya (antes la otra)', s);
  }],
  ['otro servicio', async () => {
    const { t, r, c, a } = await caso();
    const foto = await usuario({ nombre: 'Foto', rol: 'media' });
    const rf = await reserva(c, foto, { event_description: '[Particular] [Cumpleaños] [Fotógrafo]', precio_orientativo: 200 });
    await fiesta(t, 'quiero', { id: rf, precio: 200 });
    let v = await fiesta(t, 'quiero', { id: r.a, precio: 300 });
    ok(de(v, rf).situacion === 'elegido' && de(v, r.a).situacion === 'elegido', 'DJ y fotógrafo a la vez', v.pros.map(p => [p.nombre, p.situacion]));
    await acepta(a, c); v = await fiesta(t, 'ver');
    ok(!de(v, rf).cubierto && de(v, r.b).cubierto, 'el DJ confirmado no tapa al fotógrafo', v.pros);
  }],
  ['ajenos', async () => {
    const uno = await caso(), dos = await caso('Eva');
    const v = await fiesta(uno.t, 'quiero', { id: dos.r.a, precio: 300 });
    ok(v.aviso === 'no_disponible' && (await acuerdos(dos.c.u, dos.a.u)).length === 0, 'no se puede elegir en la fiesta de otro', v.aviso);
    ok((await fiesta(uno.t, 'quiero', { id: "x' or 1=1", precio: 300 })).aviso === 'no_disponible', 'id raro');
    for (const f of ['tu_fiesta_quiero', 'tu_fiesta_escribir', 'tu_fiesta_ninguno', 'tu_fiesta_cerrar']) {
      const r = await como(uno.a.u, `rpc/${f}`, { p_cliente: uno.c.u, p_booking: uno.r.a, ...(f.endsWith('quiero') ? { p_cond: 'x', p_oferta: 0 } : f.endsWith('escribir') ? { p_texto: 'x' } : {}), ...(f.endsWith('ninguno') ? { p_booking: undefined, p_fecha: dia(17) } : {}) });
      ok(r.http === 401 || r.http === 403, `${f}: un usuario no puede llamarla`, r);
    }
    ok((await como(uno.a.u, `flash_bookings?id=eq.${uno.r.a}`, { quiero_at: new Date().toISOString() }, 'PATCH')).http >= 400, 'el profesional no puede marcarse elegido');
    ok((await como(uno.a.u, `flash_bookings?id=eq.${uno.r.a}`, { precio_orientativo: 310, precio_total: true, precio_horas: 5, incluye: ['sonido'] }, 'PATCH')).http === 200, 'sí puede poner su precio total');
  }],
  ['enlaces', async () => {
    const { t, c } = await caso();
    ok((await fiesta('x.y', 'ver')).motivo === 'invalido' && (await fiesta(t.slice(0, -2) + 'AA', 'ver')).motivo === 'invalido', 'manipulado');
    ok((await fiesta(firmar(c.u, dia(-4)), 'ver')).motivo === 'caducado', 'caducado');
    ok((await fiesta(firmar(c.u, dia(3)), 'ver')).estado === 'sin_nadie', 'otra fecha sin solicitud');
    await q('insert into correos_cambiados (user_id, cambiado_at) values ($1, now())', [c.u]);
    ok((await fiesta(t, 'ver')).motivo === 'invalido', 'si la cuenta cambió de correo, el enlace viejo no vale');
    const d = await caso(); await q("update flash_bookings set status='cancelled' where created_by=$1", [d.c.u]);
    ok((await fiesta(d.t, 'ver')).estado === 'cancelada', 'cancelada');
    const e = await caso(); await q("update flash_bookings set status='pending' where created_by=$1", [e.c.u]);
    ok((await fiesta(e.t, 'ver')).estado === 'esperando', 'esperando');
  }],
]);
