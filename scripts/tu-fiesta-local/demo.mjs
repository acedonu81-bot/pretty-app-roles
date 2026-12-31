// Una solicitud de muestra en la base local y el correo que le llegaría al DJ, con el botón a la página local.
import fs from 'node:fs'; import path from 'node:path'; import { AQUI, K, dia, escribe, espera, firmar, q, reserva, salida, usuario } from './comun.mjs';
await q("update interruptores set activo=true where clave in ('contestar_sin_entrar','tu_fiesta')");
const c = await usuario({ nombre: 'Ana', particular: true }), p = await usuario({ nombre: 'Daniel Torrez', price_per_event: 300 }), g = await usuario({ nombre: 'Gonzalo' });
const d = '[Personas: 30 a 80] [Horario: De 20:00 a 00:00] [Música: Comercial, Reggaetón y urbano] Cliente particular que busca dj para un evento de tipo Cumpleaños. Cumplo 40 y quiero que la gente baile. Es en un local con terraza.';
const r = await reserva(c, p, { status: 'pending', disponible_at: null, precio_orientativo: null, precio_total: false, precio_horas: null, event_description: d, created_at: new Date().toISOString() });
await reserva(c, g, { precio_orientativo: 150 }); for (const x of ['Hola Ana', 'Me puedes explicar un poco la fiesta', 'Dónde sería, personas, horario...']) await escribe(g, c, x);
await fetch(`${K.api}/functions/v1/send-email`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${K.SERVICIO}` }, body: JSON.stringify({ type: 'booking_received', data: { professional_user_id: p.u, booking_id: r, requester_name: 'Ana', event_date: dia(17), event_location: 'Madrid', event_description: d } }) });
await espera(300);
const m = salida('correo', x => x.to.includes(p.u.slice(0, 6))).at(-1);
const f = path.join(AQUI, 'capturas/correo.html'); fs.writeFileSync(f, m.html.replaceAll('https://xpeak.es/contestar', 'http://localhost:54480/contestar'));
console.log(f); console.log(`http://localhost:54480/mi-fiesta?t=${encodeURIComponent(firmar(c.u, dia(17)))}`); process.exit();
