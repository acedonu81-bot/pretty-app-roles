import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { firmarAcceso, firmarRespuesta, firmarValoracion } from '../_shared/accesoParticular.ts';
import { enlaceFiesta, estadoAcuerdo, leerFiesta, type Mensaje } from '../_shared/tuFiesta.ts';
import { enlaceContestar, taparLlaves } from '../_shared/contestar.ts';
import { ocultarContacto } from '../_shared/ocultarContacto.ts';
import { saleAunqueEsteDeBaja } from '../_shared/saleAunqueEsteDeBaja.ts';
import { queSolicitud } from '../_shared/respuestaSolicitud.ts';
import { SMTPClient } from 'https://deno.land/x/denomailer@1.6.0/mod.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const ALLOWED_ORIGIN = 'https://xpeak.es';

const corsHeaders = {
  'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// HMAC-SHA256 token for unsubscribe links (prevents email enumeration)
async function signEmail(email: string): Promise<string> {
  const key = Deno.env.get('UNSUB_SECRET');
  if (!key) throw new Error('UNSUB_SECRET not configured');
  const enc = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', cryptoKey, enc.encode(email));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

// Buzón de XPEAK: recibe los avisos internos y las respuestas de los clientes.
const ADMIN = 'info@xpeak.es';
// La cuenta XPEAK EVENTOS sigue registrada con el correo antiguo (31 dic 2026): sus
// avisos tampoco llevan tope ni baja. Quitarlo cuando la cuenta cambie de correo.
const esBuzonXpeak = (e: string) => e === ADMIN || e === 'info@xpeak.site';
// Lead general de particular que pide que lo organice XPEAK (lo crea particular-solicitud).
const ORGANIZA_NOMBRE = 'Solicitud particular: Que lo organice XPEAK';

// Los emails recibian el slug interno del rol: "Tu perfil como **staff** ya
// esta activo". Un camarero no se llama staff a si mismo, y menos uno que
// acaba de salir de una escuela de hosteleria. Mismo vocabulario que ROLE_ES
// del frontend (no se puede importar: esta funcion corre en Deno, aislada).
const ROL_ES: Record<string, string> = {
  dj: 'DJ', staff: 'Sala & Barra', camarero: 'Sala & Barra', azafata: 'Azafata',
  event_manager: 'Coordinador/a de eventos', promotor: 'Promotor & RRPP',
  catering: 'Catering', makeup: 'Maquillaje', peluqueria: 'Peluquería',
  media: 'Media & Fotografía', 'grupo-musical': 'Grupo Musical', mago: 'Mago',
  humorista: 'Humorista', animador: 'Animador', navidad: 'Especial Navidad', bailarin: 'Bailarín',
  speaker: 'Speaker', vestuario: 'Estilismo', 'photo-booth': 'Photo Booth', 'food-truck': 'Food Truck', 'disco-movil': 'Disco Móvil',
  empresario: 'Organizador',
  tecnico: 'Técnico de Sonido y Montaje', alquiler: 'Alquiler de Equipos', local_eventos: 'Local para eventos',
  // Alta por Google OAuth sin rol elegido todavía (handle_new_user cae aquí
  // en vez de inventar un oficio) — sin esta entrada, rolLegible() capitaliza
  // el string crudo y el email dice "Pending" en vez de un texto en español.
  pending: 'Pendiente de elegir',
};
const rolLegible = (r: unknown): string => {
  const k = String(r ?? '').trim();
  return ROL_ES[k] ?? (k ? k.charAt(0).toUpperCase() + k.slice(1) : 'profesional');
};
// Remitente configurable (30 nov 2026). Si existe SMTP_FROM (p. ej. 'XPEAK <info@xpeak.es>'),
// se envía con la cuenta de xpeak.es (SMTP_ES_USER / SMTP_ES_PASS). Sin SMTP_FROM sigue
// la cuenta antigua de xpeak.site (SMTP_USER / SMTP_PASS), que NO se toca: volver atrás
// es borrar SMTP_FROM.
const USA_XPEAK_ES = !!Deno.env.get('SMTP_FROM');
const FROM = Deno.env.get('SMTP_FROM') ?? 'XPEAK <info@xpeak.site>';

// Escape user-supplied strings before inserting into HTML to prevent injection
// Enlace de acción de un email (17 oct 2026): solo se acepta el enlace de entrada
// de Supabase Auth de este proyecto o una URL de xpeak.es. Cualquier otra cosa se
// ignora y se usa el enlace por defecto de la plantilla.
const enlaceSeguro = (u: unknown, porDefecto: string): string => {
  const s = typeof u === 'string' ? u : '';
  return /^https:\/\/ddrqhwravupjzysriblq\.supabase\.co\/auth\/v1\/verify\?/.test(s) || /^https:\/\/xpeak\.es\//.test(s) ? s : porDefecto;
};

const esc = (s: unknown): string =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/**
 * Lista de profesionales avisados con su Instagram para pinchar (25 nov 2026).
 * El valor guardado puede ser "usuario", "@usuario" o la URL entera, así que se
 * reduce al usuario y solo se acepta lo que un usuario de Instagram puede ser
 * (letras, números, punto y guion bajo): el enlace sale siempre de instagram.com.
 */
const instagramHandle = (raw: unknown): string | null => {
  let v = String(raw ?? '').trim().replace(/^@/, '');
  const m = v.match(/instagram\.com\/([^/?#\s]+)/i);
  if (m) v = m[1];
  return /^[A-Za-z0-9._]{1,30}$/.test(v) ? v : null;
};
// Con una oferta de DJ el aviso sale a ~90 personas: se enseñan primero los que tienen
// Instagram válido, hasta 15, y el resto se cuenta (están todos en el panel).
const listaAvisados = (nombres: string[], redes: unknown[] = []): string => {
  const items = nombres.map((n, i) => ({ n, raw: String(redes[i] ?? '').trim(), h: instagramHandle(redes[i]) }));
  items.sort((a, b) => Number(!!b.h) - Number(!!a.h));
  const MAX = 15;
  const filas = items.slice(0, MAX).map(x => x.h
    ? `<a href="https://instagram.com/${x.h}" style="color:#8B6A00;font-weight:700">${esc(x.n)}</a> <span style="color:#6B7280">(@${esc(x.h)})</span>`
    : `${esc(x.n)} <span style="color:#9CA3AF">(${x.raw ? 'Instagram no válido' : 'sin Instagram'})</span>`);
  const resto = items.length - MAX;
  if (resto > 0) filas.push(`<span style="color:#6B7280">y ${resto} más, en el panel</span>`);
  return filas.join('<br>');
};

const UNSUB_PLACEHOLDER = '{{UNSUB_URL}}';

const FONT = `-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif`;

/**
 * Texto de vista previa (preheader): lo que la bandeja muestra junto al asunto
 * ANTES de abrir el correo. Sin él, Gmail rellena ese hueco con el primer
 * texto que encuentre en el HTML — normalmente basura del layout.
 *
 * Va oculto en el cuerpo (los &zwnj;&nbsp; empujan cualquier resto para que no
 * se cuele detrás) y solo lo lee el cliente de correo.
 */
const preheader = (texto: string) => `
  <div style="display:none;font-size:1px;color:#FFFFFF;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden">
    ${esc(texto)}
    ${'&zwnj;&nbsp;'.repeat(60)}
  </div>`;

/**
 * Los clientes de correo (iOS Mail y Gmail sobre todo) convierten en enlaces
 * lo que les parece un teléfono, una fecha o una dirección: "697417407" o
 * "20:00 a 23:00" salían en azul y subrayados sin que nadie los pusiera así.
 *
 * No hay <head> donde meter <meta name="format-detection">, así que se
 * neutraliza con el truco que funciona en todos: envolver el cuerpo en un
 * <a> inerte cuyo color hereda el texto. El autolink sigue creándose, pero
 * hereda el color del contenedor en vez del azul por defecto.
 */
const noAutolink = (html: string) =>
  `<a href="#" style="color:inherit;text-decoration:none;pointer-events:none;cursor:default" tabindex="-1">${html}</a>`;

const base = (content: string, preview?: string) => `
<div style="background:#E8E9EB;padding:40px 16px;font-family:${FONT}">
${preview ? preheader(preview) : ''}
<div style="max-width:520px;margin:0 auto;background:#FFFFFF;border-radius:16px;word-break:break-word;overflow-wrap:anywhere;box-shadow:0 1px 3px rgba(10,9,8,0.06),0 12px 32px rgba(10,9,8,0.16),0 32px 64px rgba(10,9,8,0.14);overflow:hidden">
  <div style="text-align:center;padding:32px 32px 20px;border-bottom:1px solid rgba(212,175,55,0.25)">
    <a href="https://xpeak.es" style="text-decoration:none;display:inline-block">
      <img src="https://xpeak.es/xpeak-icon-512.png" width="40" height="40" alt="XPEAK"
        style="display:block;margin:0 auto 10px;border-radius:9px;border:0;outline:none;text-decoration:none">
      <span style="font-size:24px;font-weight:800;letter-spacing:1.5px;color:#0a0908">X<span style="color:#D4AF37">PEAK</span></span>
    </a>
  </div>
  <div style="padding:32px 24px">
    ${content}
  </div>
  <div style="padding:20px 32px 28px;text-align:center;border-top:1px solid rgba(10,9,8,0.06)">
    <p style="color:#6B7280;font-size:12px;line-height:1.5;margin:0 0 6px">XPEAK · <a href="mailto:info@xpeak.es" style="color:#6B7280">info@xpeak.es</a> · <a href="https://xpeak.es" style="color:#6B7280">xpeak.es</a></p>
    <p style="color:#4B5563;font-size:14px;line-height:1.5;margin:0 0 12px">En XPEAK no queremos ataduras: salir tiene que ser tan fácil como entrar.</p>
    <a href="${UNSUB_PLACEHOLDER}" style="display:inline-block;background:#ffffff;color:#0a0908;border:1.5px solid #0a0908;border-radius:8px;padding:9px 18px;font-size:14px;font-weight:700;text-decoration:none">Darme de baja de estos emails</a>
  </div>
</div>
</div>`;

const badge = (text: string, color = '#7a6216') =>
  `<span style="display:inline-block;line-height:1.5;max-width:100%;box-sizing:border-box;background:rgba(212,175,55,0.1);border:1px solid rgba(212,175,55,0.3);border-radius:6px;padding:3px 10px;font-size:11px;font-weight:700;color:${color};text-transform:uppercase;letter-spacing:1px;box-shadow:0 1px 2px rgba(212,175,55,0.15)">${esc(text)}</span>`;

const btn = (text: string, url: string) =>
  `<a href="${esc(url)}" style="display:block;text-align:center;background:linear-gradient(135deg,#E0BC4B,#B8941E);color:#0a0908;font-weight:700;font-size:14px;padding:15px;border-radius:10px;text-decoration:none;margin:24px 0 4px;box-shadow:inset 0 1px 0 rgba(255,255,255,0.4),0 6px 14px rgba(212,175,55,0.35),0 16px 32px rgba(184,148,30,0.28)">${esc(text)}</a>`;

// Correo al particular cuando un profesional le escribe (18 nov 2026, ficha
// XDS 78,7). Antes solo decía "X te ha enviado un mensaje" y un botón: ningún
// particular contestaba. Ahora ve quién es, lo que le ha escrito y responde
// con un toque; la respuesta se confirma en xpeak.es/responder (POST), así que
// abrir el enlace no contesta por él.
// Página «Tu fiesta» (30 dic 2026). null si no viene o no es de xpeak.es.
const enlaceDeFiesta = (u: unknown): string | null =>
  typeof u === 'string' && /^https:\/\/xpeak\.es\/mi-fiesta\?t=[A-Za-z0-9_.-]+$/.test(u) ? u : null;

const mensajeAParticular = (d: Record<string, any>) => {
  const t = encodeURIComponent(String(d.respuesta_t));
  const fiesta = enlaceDeFiesta(d.fiesta_url);
  const foto = typeof d.pro_foto === 'string' && /^https:\/\//.test(d.pro_foto)
    ? `<img src="${esc(d.pro_foto)}" width="64" height="64" alt="" style="width:64px;height:64px;border-radius:50%;object-fit:cover;display:block;margin:0 auto 12px;border:1px solid rgba(212,175,55,0.35)">`
    : avatarCircle(esc(d.sender_name).charAt(0).toUpperCase());
  const sub = [d.pro_oficio, d.pro_zona].filter(Boolean).map(esc).join(' · ');
  // El profesional acaba de aceptar: es la noticia que espera el cliente.
  if (fiesta && d.confirmado) {
    return {
      subject: `${esc(d.sender_name)} ha confirmado tu fiesta`,
      to: d.email,
      replyTo: 'info@xpeak.es',
      html: base(`
        <div style="text-align:center">
          ${foto}
          <h2 style="font-size:20px;font-weight:900;margin:0 0 8px;color:#0a0908">${esc(d.sender_name)} ha confirmado</h2>
          <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">Ya tienes a tu profesional. En tu página están el día, el sitio y el precio, y desde ahí puedes escribirle.</p>
        </div>
        ${btn('Ver mi fiesta', fiesta)}`, 'Ya tienes a tu profesional'),
    };
  }
  const botonNo = `<a href="https://xpeak.es/responder?r=no&t=${t}" style="display:block;text-align:center;background:#FFFFFF;color:#374151;font-weight:700;font-size:14px;padding:13px;border-radius:10px;text-decoration:none;margin:10px 0 4px;border:1px solid #E5E7EB">No, gracias</a>`;
  return {
    subject: `${esc(d.sender_name)} ha contestado a tu solicitud`,
    to: d.email,
    replyTo: 'info@xpeak.es',
    html: base(`
      <div style="text-align:center">
        ${foto}
        <h2 style="font-size:20px;font-weight:900;margin:0 0 4px;color:#0a0908">${esc(d.sender_name)} te ha contestado</h2>
        ${sub ? `<p style="color:#6B7280;font-size:13px;margin:0 0 16px">${sub}</p>` : ''}
      </div>
      ${d.mensaje ? `<div style="background:#FBF3DD;border:1px solid rgba(212,175,55,0.3);border-radius:12px;padding:14px 16px;margin:0 0 6px;color:#1F2937;font-size:14px;line-height:1.6;white-space:pre-line">${esc(d.mensaje)}</div>` : ''}
      ${fiesta ? btn('Ver y contestar', fiesta) : `<p style="color:#4b5563;font-size:14px;line-height:1.6;text-align:center;margin:16px 0 0">¿Te interesa? Respóndele con un toque, sin contraseña.</p>
      ${btn('Me interesa', `https://xpeak.es/responder?r=si&t=${t}`)}
      ${botonNo}
      <p style="text-align:center;margin:14px 0 8px;font-size:13px"><a href="${esc(enlaceSeguro(d.action_url, 'https://xpeak.es/auth?acceso=1'))}" style="color:#8B6A00">Ver la conversación completa</a></p>`}
      <p style="color:#6B7280;font-size:11px;text-align:center;margin:0">Puedes desactivar estas notificaciones en Ajustes → Privacidad.</p>`,
      d.mensaje ? String(d.mensaje).slice(0, 110) : `${String(d.sender_name ?? '')} puede ayudarte con tu evento`),
  };
};

// Círculo con inicial/emoji — para remitentes de mensajes, avisos de perfil, etc.
const avatarCircle = (initialOrEmoji: string) =>
  `<div style="width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,rgba(212,175,55,0.18),rgba(212,175,55,0.06));border:1px solid rgba(212,175,55,0.35);box-shadow:0 6px 16px rgba(212,175,55,0.25);display:table;margin:0 auto 18px"><div style="display:table-cell;text-align:center;vertical-align:middle;font-size:22px;font-weight:800;color:#7a6216">${esc(initialOrEmoji)}</div></div>`;

// Sello de check animado — confirmaciones de alto valor (solicitud enviada/aceptada).
// @keyframes se anima en Apple Mail/iOS Mail; Gmail/Outlook lo ignoran y muestran el
// sello estático (degradación segura, sin roturas). prefers-reduced-motion respetado.
const confirmSeal = () => `
  <style>
    @keyframes xpk-pop { 0% { transform:scale(0.5); opacity:0 } 65% { transform:scale(1.15); opacity:1 } 100% { transform:scale(1) } }
    @keyframes xpk-ring { 0% { transform:scale(0.8); opacity:0.75 } 100% { transform:scale(2.2); opacity:0 } }
    @media (prefers-reduced-motion: reduce) { .xpk-pop, .xpk-ring { animation:none !important } }
  </style>
  <div style="position:relative;width:64px;height:64px;margin:0 auto 18px">
    <div class="xpk-ring" style="position:absolute;inset:0;border-radius:50%;border:2px solid rgba(212,175,55,0.7);animation:xpk-ring 1.6s ease-out infinite"></div>
    <div class="xpk-ring" style="position:absolute;inset:0;border-radius:50%;border:2px solid rgba(212,175,55,0.7);animation:xpk-ring 1.6s ease-out infinite;animation-delay:0.8s"></div>
    <div class="xpk-pop" style="position:relative;width:64px;height:64px;border-radius:50%;background:linear-gradient(135deg,rgba(212,175,55,0.22),rgba(212,175,55,0.08));border:1px solid rgba(212,175,55,0.45);box-shadow:0 8px 20px rgba(212,175,55,0.32);display:table;animation:xpk-pop 0.55s cubic-bezier(0.34,1.56,0.64,1)"><div style="display:table-cell;text-align:center;vertical-align:middle;font-size:26px;font-weight:800;color:#7a6216">✓</div></div>
  </div>`;

/**
 * Tabla etiqueta/valor de los correos.
 *
 * La etiqueta ocupaba 140px fijos y el valor el resto, así que un texto largo
 * (la descripción de un evento, por ejemplo) se aplastaba en una columna
 * estrecha y salía partido en dos palabras por línea — ilegible en móvil, que
 * es donde se leen casi todos.
 *
 * Ahora, si el valor pasa de 60 caracteres (o es largo y sin espacios, como un
 * email, que en 2 columnas se cortaba en el borde en móviles estrechos), la
 * etiqueta va encima y el texto ocupa el ancho completo. Los valores cortos (fecha, lugar, pago) siguen en
 * dos columnas, que para ellos se lee mejor.
 */
const rows = (pairs: [string, string][]) =>
  `<table style="width:100%;border-collapse:collapse">${pairs.map(([k, v]) => {
    const val = esc(v) || '—';
    const borde = 'border-bottom:1px solid rgba(10,9,8,0.06)';
    if (val.length > 60 || (val.length > 20 && !/\s/.test(val))) {
      return `<tr><td colspan="2" style="padding:10px 0;${borde}">`
        + `<div style="color:#6B7280;font-size:12px;margin-bottom:4px">${esc(k)}</div>`
        + `<div style="color:#0a0908;font-size:13px;font-weight:600;line-height:1.6">${noAutolink(val)}</div>`
        + `</td></tr>`;
    }
    return `<tr><td style="padding:10px 12px 10px 0;color:#6B7280;font-size:12px;vertical-align:top;${borde}">${esc(k)}</td>`
      + `<td style="padding:10px 0;color:#0a0908;font-size:13px;font-weight:600;line-height:1.6;word-break:break-word;overflow-wrap:anywhere;${borde}">${noAutolink(val)}</td></tr>`;
  }).join('')}</table>`;

// Fechas de una oferta ("2026-10-16", "2026-10-17") a texto: "16 y 17 de octubre".
const MESES_ES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const fechasLegibles = (fechas: unknown): string => {
  const ds = (Array.isArray(fechas) ? fechas : []).map((f) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(f));
    return m ? { d: Number(m[3]), m: Number(m[2]) - 1 } : null;
  }).filter((x): x is { d: number; m: number } => !!x);
  if (ds.length === 0) return 'Por confirmar';
  const porMes = new Map<number, number[]>();
  for (const x of ds) porMes.set(x.m, [...(porMes.get(x.m) ?? []), x.d]);
  return [...porMes.entries()].map(([m, dias]) => {
    const l = dias.length > 1 ? `${dias.slice(0, -1).join(', ')} y ${dias[dias.length - 1]}` : String(dias[0]);
    return `${l} de ${MESES_ES[m]}`;
  }).join(' y ');
};

const TEMPLATES: Record<string, (d: any) => { subject: string; html: string; to: string; replyTo?: string }> = {

  // Nueva reseña pendiente de aprobar — sin esto, la moderación depende de
  // entrar manualmente al Panel Admin sin ningún aviso de que hay algo que
  // revisar. Va al admin, no al profesional (es quien puede aprobar/rechazar).
  new_review_pending: (d) => ({
    subject: `Nueva reseña pendiente: ${esc(d.professionalName)} (${d.rating}★)`,
    to: ADMIN,
    html: base(`
      ${avatarCircle(String(d.rating))}
      <h2 style="font-size:20px;font-weight:900;margin:0 0 4px;text-align:center;color:#0a0908">Nueva reseña pendiente de aprobar</h2>
      <p style="color:#6B7280;font-size:13px;text-align:center;margin:0 0 20px">Para: <strong style="color:#D4AF37">${esc(d.professionalName)}</strong></p>
      <div style="background:rgba(10,9,8,0.03);border:1px solid rgba(10,9,8,0.06);border-radius:10px;padding:18px;margin:0 0 20px;box-shadow:0 4px 14px rgba(10,9,8,0.08)">
        ${rows([
          ['De', d.reviewerName],
          ['Rol', d.reviewerRole],
          ['Evento', d.eventType || '—'],
          ['Valoración', `${'★'.repeat(d.rating)}${'☆'.repeat(5 - d.rating)}`],
        ])}
        <p style="color:#0a0908;font-size:13px;line-height:1.6;margin:14px 0 0;padding-top:14px;border-top:1px solid rgba(10,9,8,0.05)">${d.comment ? `"${esc(d.comment)}"` : 'Sin comentario, solo estrellas'}</p>
      </div>
      ${btn('Revisar en el Panel Admin →', 'https://xpeak.es/dashboard?view=admin')}
    `),
  }),

  // 0. Early Adopter — primeros 20 profesionales
  early_adopter: (d) => ({
    subject: `${esc(d.name)}, eres Early Adopter de XPEAK: 6 meses en posición Elite`,
    to: d.email,
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#D4AF37">Eres Early Adopter de XPEAK</h2>
      <p style="color:#0a0908;font-size:14px;line-height:1.7;margin:0 0 16px">
        Hola <strong>${esc(d.name)}</strong>, eres uno de los primeros profesionales en confiar en XPEAK desde el primer día. Eso tiene valor real para nosotros y queremos recompensarte.
      </p>
      <div style="background:rgba(212,175,55,0.08);border:1px solid rgba(212,175,55,0.3);border-radius:8px;padding:20px;margin:20px 0;box-shadow:0 8px 22px rgba(212,175,55,0.2)">
        <p style="color:#D4AF37;font-weight:700;font-size:15px;margin:0 0 12px">Tu recompensa, válida hasta diciembre 2026:</p>
        <ul style="color:#0a0908;line-height:2.2;margin:0;padding-left:20px;font-size:14px">
          <li>Posición <strong style="color:#D4AF37">Elite</strong> en el directorio, 6 meses gratis</li>
          <li>Apareces el <strong style="color:#D4AF37">primero en todas las búsquedas</strong> de tu ciudad</li>
          <li>Badge exclusivo <strong style="color:#D4AF37">Early Adopter</strong> en tu ficha</li>
          <li>Acceso prioritario a todas las nuevas funciones</li>
          <li>Línea directa con el equipo: responde a este email</li>
        </ul>
      </div>
      <p style="color:#4b5563;font-size:13px;line-height:1.7;margin:0 0 24px">
        Solo hay <strong style="color:#0a0908">20 plazas Early Adopter</strong> en toda España. La tuya está asegurada. Gracias por estar desde el principio.
      </p>
      ${btn('Ver mi perfil en XPEAK →', 'https://xpeak.es/dashboard')}
      <p style="color:#6B7280;font-size:12px;text-align:center;margin-top:16px">¿Tienes dudas o sugerencias? Responde directamente a este email.</p>
    `),
  }),

  // 21 oct 2026: confirmación de email del alta desde el navegador de Instagram
  // (signup-inapp). Ese alta no pasa por signUp de Supabase, así que el enlace
  // (generateLink type 'signup') lo manda XPEAK. Solo con clave de servicio.
  confirmar_cuenta: (d) => ({
    subject: `${esc(d.name)}, confirma tu email para activar tu cuenta de XPEAK`,
    to: d.email,
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Confirma tu email</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Hola <strong style="color:#0a0908">${esc(d.name)}</strong>, pulsa el botón para confirmar que este email es tuyo y activar tu cuenta. Sin este paso no podrás entrar en XPEAK.
      </p>
      ${btn('Confirmar mi email →', String(d.url ?? ''))}
      <p style="color:#6B7280;font-size:12px;text-align:center">Si no has creado una cuenta en XPEAK, ignora este correo.</p>`),
  }),

  // 1. Bienvenida al nuevo usuario
  // Registro directo sin aprobación manual desde el 22 sep 2026: el texto ya
  // no habla de revisión. Un profesional solo aparece en el directorio con
  // foto (filtro de foto obligatoria); un empresario no aparece, contrata.
  welcome: (d) => {
    const esEmpresa = d.role === 'empresario';
    // Alta por Google (handle_new_user, 29 sep 2026): no manda rol y el
    // perfil se crea como 'pending' en vez de inventar un oficio. Sin este
    // caso, el texto de abajo diría "Tu perfil como Pendiente de elegir ya
    // está activo" — nada está activo de verdad hasta que elige su oficio.
    // 28 dic 2026: hasta hoy decía "tu voto cuenta" (de cuando casi todos los
    // que entraban sin oficio venían a votar en el Concurso DJ, cerrado el 2 nov).
    // El alta con correo sin ?role= también llega como 'pending', y el correo sale
    // al confirmar, antes de que elija oficio: es el caso normal de un profesional.
    const sinRolTodavia = !esEmpresa && (!d.role || d.role === 'pending');
    return {
    // 21 oct 2026: con la verificación de email esto sale al CONFIRMAR el correo
    // (trigger on_auth_user_confirmed), así que es la "cuenta activada" y lleva el
    // enlace directo a rellenar los datos obligatorios (/dashboard?completar=1).
    subject: sinRolTodavia ? `Bienvenido a XPEAK, ${esc(d.name)}` : `${esc(d.name)}, tu cuenta de XPEAK está activada`,
    to: d.email,
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Hola, ${esc(d.name)}</h2>
      ${esEmpresa ? `
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Tu email está confirmado y tu cuenta de organizador, activada. Ya puedes pedir lo que necesitas: publica tu solicitud con lo que buscas, la fecha y la ciudad, y la verán los profesionales de XPEAK durante 7 días.
      </p>
      ${btn('Publicar mi primera solicitud →', 'https://xpeak.es/dashboard?view=flashbooking')}
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:20px 0 6px">
        Cuando tengas un momento, añade el logo o una foto de tu local, una descripción y tu ciudad: los profesionales miran quién les escribe antes de responder, y con tus datos completos te contestan antes.
      </p>
      <p style="font-size:14px;margin:0 0 20px"><a href="https://xpeak.es/dashboard?completar=1" style="color:#8B6A00;font-weight:700">Completar mis datos →</a></p>` : sinRolTodavia ? `
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Tu cuenta ya está creada. Falta un paso: elige a qué te dedicas y añade tu foto y tu ciudad. Es lo primero que mira un cliente antes de escribirte.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Si lo que buscas es contratar para tu fiesta o tu local, elige «Busco talento». Y si ya lo has rellenado todo, no tienes que hacer nada más.
      </p>
      ${btn('Completar mis datos →', 'https://xpeak.es/dashboard?completar=1')}` : `
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        Tu email está confirmado y tu cuenta como <strong style="color:#8B6A00">${esc(rolLegible(d.role))}</strong>, activada. Falta un paso: rellena tus datos obligatorios (foto de perfil y ciudad) para aparecer en el directorio y que los organizadores puedan encontrarte.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Completa también tu descripción, tarifa y ejemplos de tu trabajo: cuanto más completo esté tu perfil, más fácil es que te contraten.
      </p>
      ${btn('Completar mis datos →', 'https://xpeak.es/dashboard?completar=1')}`}
      <p style="color:#6B7280;font-size:12px;text-align:center">Cualquier duda, responde a este email.</p>`),
    };
  },

  // 1a2. Recordatorio si el perfil sigue incompleto — solo se manda una vez
  // (dedupe vía email_logs), nunca si ya se completó. El perfil SÍ aparece
  // en el directorio (no hay gate de visibilidad), pero incompleto pierde
  // oportunidades reales frente a organizadores que ya están buscando.
  profile_incomplete_reminder: (d) => {
    // El organizador NO busca que le contraten: contrata él. El texto del
    // profesional ("para que te contraten") le sonaría a error, así que la
    // plantilla cambia el motivo — un perfil de sala vacío hace que su oferta
    // parezca spam y baja la respuesta de los profesionales.
    const esEmpresa = d.role === 'empresario';
    return {
    subject: esEmpresa
      ? `${esc(d.name)}, completa tu perfil para que los profesionales confíen en tus ofertas`
      : `${esc(d.name)}, te faltan ${esc(String(d.missingCount))} pasos para que te contraten`,
    to: d.email,
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Te faltan ${esc(String(d.missingCount))} pasos</h2>
      ${esEmpresa ? `
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        Cuando envías una oferta, el profesional entra a ver quién se la manda. Tu perfil está al ${esc(String(d.percent))}%: sin logo ni descripción, muchos lo toman por spam y ni responden.
      </p>` : `
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        Ahora mismo hay organizadores buscando profesionales como tú en XPEAK, y tu perfil como <strong style="color:#D4AF37">${esc(rolLegible(d.role))}</strong> está al ${esc(String(d.percent))}%: les cuesta más confiar en contratarte sin esta información, y algunos directamente pasan al siguiente perfil.
      </p>`}
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Solo te queda: ${esc(d.missingLabels)}.
      </p>
      ${btn(esEmpresa ? 'Completar mi perfil de empresa →' : 'Terminar mi perfil →', 'https://xpeak.es/dashboard')}
      <p style="color:#6B7280;font-size:12px;text-align:center">Cualquier duda, responde a este email.</p>`,
      esEmpresa
        ? `Te faltan ${esc(String(d.missingCount))} datos: ${esc(d.missingLabels)}`
        : `Perfil al ${esc(String(d.percent))}%: te faltan ${esc(String(d.missingCount))} pasos`),
    };
  },

  // 30 nov 2026: al profesional que contestó una solicitud y pasó su teléfono,
  // si el cliente llegó a contactarle (la conversación sigue fuera de XPEAK y
  // no la vemos). Botones mailto a info@xpeak.es: sin página nueva y sin que
  // los antivirus del correo "pulsen" la respuesta. Solo con clave de servicio.
  seguimiento_contacto: (d) => {
    const asunto = (r: string) => `mailto:info@xpeak.es?subject=${encodeURIComponent(`${r} · ${d.evento ?? 'solicitud'} (${d.name ?? ''})`)}`;
    const boton = (texto: string, url: string, oscuro: boolean) =>
      `<a href="${url}" style="display:inline-block;margin:0 6px 10px;padding:12px 26px;border-radius:10px;font-size:15px;font-weight:800;text-decoration:none;${oscuro ? 'background:#0a0908;color:#FFFDF7' : 'background:#ffffff;color:#0a0908;border:1.5px solid #0a0908'}">${texto}</a>`;
    return {
      subject: `${esc(d.name)}, una pregunta rápida sobre ${esc(d.evento ?? 'la solicitud')}`,
      to: d.email,
      replyTo: 'info@xpeak.es',
      html: base(`
        <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Hola, ${esc(d.name)}</h2>
        <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 10px">
          Gracias por responder tan rápido a la solicitud de <strong style="color:#0a0908">${esc(d.evento ?? '')}</strong>${d.fecha ? ` del ${esc(d.fecha)}` : ''}.
        </p>
        <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
          Para seguir mejorando el flujo de contactos en XPEAK nos ayuda saber una cosa: <strong style="color:#0a0908">¿la clienta ha contactado contigo?</strong>
        </p>
        <div style="text-align:center;margin:0 0 8px">
          ${boton('Sí', asunto('Sí, me ha contactado'), true)}${boton('No', asunto('No me ha contactado'), false)}
        </div>
        <p style="color:#6B7280;font-size:12px;text-align:center;margin:8px 0 0">Es solo para nuestras métricas. Se abre un correo ya escrito: solo tienes que enviarlo.</p>`,
        '¿La clienta ha contactado contigo?'),
    };
  },

  // 30 nov 2026: las solicitudes de clientes se reparten solas por ciudad y,
  // en música, por estilos. A quien le falta ciudad, estilos o foto, el reparto
  // no le tiene en cuenta (caso boda en Benicàssim: nadie recibió el aviso).
  // Solo con la clave de servicio o el secreto interno, uno por profesional.
  ficha_reparto_solicitudes: (d) => {
    const faltan = (Array.isArray(d.faltan) ? d.faltan as string[] : []).slice(0, 3);
    return {
      subject: `${esc(d.name)}, completa tu ficha para recibir solicitudes de clientes`,
      to: d.email,
      replyTo: 'info@xpeak.es',
      html: base(`
        <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Hola, ${esc(d.name)}</h2>
        <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 10px">
          Cuando un cliente pide un profesional en XPEAK, la solicitud llega sola a los que mejor encajan: los más cercanos al evento${d.musica ? ' y, en música, los que pinchan o tocan los estilos que pide' : ''}. Para eso miramos tu ficha.
        </p>
        <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">A la tuya le falta:</p>
        <ul style="color:#0a0908;font-size:14px;line-height:1.8;margin:0 0 16px;padding-left:20px">
          ${faltan.map(f => `<li><strong>${esc(f)}</strong></li>`).join('')}
        </ul>
        <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
          Con esos datos puestos, las solicitudes de tu zona te llegan directamente y respondes antes que nadie.
        </p>
        ${btn('Completar mi ficha →', 'https://xpeak.es/dashboard')}`,
        'Las solicitudes de clientes se reparten según tu ficha'),
    };
  },

  // 1a2a. Aviso puntual (23 sep 2026) a profesionales recientes: ya se
  // cierran contrataciones y un perfil completo recibe más oportunidades.
  // Sin cifras: el volumen real aún es bajo y no se inventan números.
  oportunidades_contrataciones: (d) => ({
    subject: `${esc(d.name)}, ya se están cerrando contrataciones en XPEAK`,
    to: d.email,
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Hola, ${esc(d.name)}</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        Organizadores de eventos ya están contratando profesionales a través de XPEAK. Cuando buscan, comparan perfiles y escriben primero a los que tienen la información completa: foto, descripción, tarifa y ejemplos de su trabajo.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Para que tu perfil como <strong style="color:#D4AF37">${esc(rolLegible(d.role))}</strong> tenga más oportunidades, te falta añadir: ${esc(d.missingLabels)}. Son pocos minutos.
      </p>
      ${btn('Completar mi perfil →', 'https://xpeak.es/dashboard')}
      <p style="color:#6B7280;font-size:12px;text-align:center">Cualquier duda, responde a este email.</p>`,
      'Los perfiles completos reciben más contactos de organizadores'),
  }),

  // 1a2a2. Empresario que en realidad ofrece servicios (23 sep 2026, caso
  // Vulcano Grill): se le añade un perfil profesional en la misma cuenta y se
  // le avisa de que ya aparece en el directorio de su categoría.
  perfil_profesional_anadido: (d) => ({
    subject: `${esc(d.name)}, ya apareces en el directorio de ${esc(rolLegible(d.role))}`,
    to: d.email,
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Hola, ${esc(d.name)}</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        Como ofreces tus servicios para eventos, hemos activado en tu cuenta un perfil de <strong style="color:#D4AF37">${esc(rolLegible(d.role))}</strong> con tu foto y tu descripción. Ya apareces en el directorio y los organizadores que buscan ${esc(rolLegible(d.role)).toLowerCase()} en ${esc(d.zone)} pueden encontrarte y escribirte.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        Tu cuenta de organizador sigue igual, por si también quieres contratar. Puedes cambiar de un perfil a otro en <strong>Ajustes → Mis perfiles</strong>.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Para recibir más contactos, añade tu precio orientativo y algunas fotos de tu trabajo.
      </p>
      ${btn('Ver mi perfil →', 'https://xpeak.es/dashboard')}
      <p style="color:#6B7280;font-size:12px;text-align:center">Cualquier duda, responde a este email.</p>`,
      'Los organizadores ya pueden encontrarte en XPEAK'),
  }),

  // 1a2a3. Ficha de DJ activada a mano (14 nov 2026, caso DJ Kevin): su cuenta
  // quedó en pending tras registrarse, se le asigna rol DJ y se le avisa.
  // Solo con clave de servicio (no está en PUBLIC/LOGGED/ADMIN_TYPES).
  ficha_dj_activada: (d) => ({
    subject: `${esc(d.name)}, tu ficha de DJ ya está activada en XPEAK`,
    to: d.email,
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Hola, ${esc(d.name)}</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        Tu ficha de <strong style="color:#D4AF37">DJ</strong> ya está activada. Apareces en el directorio de DJs de XPEAK y los organizadores que buscan DJ en ${esc(d.zone)} pueden encontrarte y escribirte.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Para recibir más contactos, añade tus géneros, algún set o mix y fotos de tus eventos.
      </p>
      ${btn('Ver mi ficha →', 'https://xpeak.es/dashboard')}
      <p style="color:#6B7280;font-size:12px;text-align:center">Cualquier duda, responde a este email.</p>`,
      'Los organizadores ya pueden encontrarte en XPEAK'),
  }),

  // 1a2b. Foto subida pero no válida (textura/producto/imagen borrosa en vez
  // de una foto real) — caso puntual, sin cron asociado. Distinto de
  // profile_incomplete_reminder porque ahí SÍ hay una imagen en photo_url, el
  // problema no es que falte sino que no sirve para el directorio.
  photo_invalid_reminder: (d) => ({
    subject: `${esc(d.name)}, tu foto de perfil no se ve bien en XPEAK`,
    to: d.email,
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Revisa tu foto de perfil</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        Hemos visto que la imagen subida a tu perfil como <strong style="color:#D4AF37">${esc(rolLegible(d.role))}</strong> no muestra tu cara: parece un fondo o una foto de producto en vez de tu foto real. Los organizadores confían más en perfiles con una foto clara de la persona con la que van a trabajar.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Sube una foto tuya real desde tu panel para que tu perfil vuelva a estar completo.
      </p>
      ${btn('Cambiar mi foto →', 'https://xpeak.es/dashboard')}
      <p style="color:#6B7280;font-size:12px;text-align:center">Cualquier duda, responde a este email.</p>`,
      'Tu foto de perfil no muestra tu cara'),
  }),

  // 1a2c. Último aviso — solo a perfiles SIN foto (no confundir con
  // profile_incomplete_reminder, que cubre cualquier dato que falte y no
  // amenaza con nada). Envío puntual, un único disparo manual, 14 sep 2026:
  // la base de usuarios ya está creciendo y las primeras contrataciones
  // reales han empezado, así que un perfil sin cara empieza a perder
  // oportunidades de verdad frente a los que sí tienen foto.
  photo_last_call: (d) => ({
    subject: `${esc(d.name)}, tu perfil sigue sin foto`,
    to: d.email,
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Tu perfil sigue sin foto</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        XPEAK está creciendo muy rápido y ya se han cerrado las primeras contrataciones a través de la plataforma. Cada vez más organizadores entran a buscar profesionales como tú.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        Tu perfil como <strong style="color:#D4AF37">${esc(rolLegible(d.role))}</strong> todavía no tiene foto, y sin ella un organizador no confía en contratarte: pasa directamente al siguiente perfil.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Sube tu foto y completa la información que se te pide en el panel: es lo único que falta para que tu perfil siga apareciendo en el directorio. Si no se actualiza, tu perfil se ocultará del panel hasta que subas contenido.
      </p>
      ${btn('Completar mi perfil ahora →', 'https://xpeak.es/dashboard')}
      <p style="color:#6B7280;font-size:12px;text-align:center">Cualquier duda, responde a este email.</p>`,
      'Último aviso: sube tu foto para seguir apareciendo'),
  }),

  // 1a2d. Solicitud recibida SIN foto (16 nov 2026): una solicitud directa de
  // Flash Booking llegó a un perfil que el directorio oculta por no tener foto
  // (caso Eva, catering). Envío puntual con la clave de servicio (no está en
  // PUBLIC/LOGGED/ADMIN_TYPES). No lleva datos del cliente.
  solicitud_sin_foto: (d) => ({
    subject: `${esc(d.name)}, te ha llegado una solicitud${d.tipo ? ` de ${esc(d.tipo)}` : ''} en XPEAK`,
    to: d.email,
    replyTo: 'info@xpeak.es',
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Te ha llegado una solicitud</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 10px">
        Hola <strong style="color:#0a0908">${esc(d.name)}</strong>, un cliente ha pedido ${d.tipo ? `<strong style="color:#0a0908">${esc(d.tipo)}</strong>` : 'un servicio'}${d.evento ? ` para ${esc(d.evento)}` : ''} y tu perfil estaba entre los que han recibido la solicitud.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Tu perfil todavía no tiene foto. Sin ella no apareces en el directorio y los clientes dudan en contestar. Se sube en un par de minutos desde el panel.
      </p>
      ${btn('Subir mi foto →', 'https://xpeak.es/dashboard?view=profile')}
      <p style="color:#6B7280;font-size:12px;text-align:center">Cualquier duda, responde a este email.</p>`,
      'Sube tu foto para que los clientes puedan encontrarte'),
  }),

  // 1a2e. Registro con Google que no se completó (16 nov 2026): una persona
  // entró con Google, el aviso "Este Google no tenía cuenta" la confundió y su
  // cuenta se borró. Ese aviso ya no existe. Envío puntual con la clave de
  // servicio (no está en PUBLIC/LOGGED/ADMIN_TYPES).
  registro_google_reintento: (d) => ({
    subject: `${esc(d.name)}, tu registro en XPEAK no se llegó a completar`,
    to: d.email,
    replyTo: 'info@xpeak.es',
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Tu registro no se completó</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 10px">
        Hola <strong style="color:#0a0908">${esc(d.name)}</strong>, hace un rato intentaste crear tu cuenta en XPEAK con Google y se quedó a medias: nuestra pantalla de entrada pudo confundirte y la cuenta no llegó a crearse.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Ya está arreglado. Entra otra vez con Google y tu cuenta se crea al momento, sin más preguntas.
      </p>
      ${btn('Crear mi cuenta →', 'https://xpeak.es/auth?mode=register')}
      <p style="color:#6B7280;font-size:12px;text-align:center">Cualquier duda, responde a este email.</p>`,
      'Entra otra vez con Google y tu cuenta se crea al momento'),
  }),

  // 1a3. Recordatorio de trabajo mañana — cron diario (bolo-reminder-24h),
  // dedupe vía email_logs (una fila por evento, no por usuario). Type name
  // conserva "bolo" por compatibilidad con la función ya desplegada; el
  // copy visible ya no menciona bolos (aplica a cualquier rol).
  bolo_reminder_24h: (d) => ({
    subject: `Mañana tienes: ${esc(d.title)}`,
    to: d.email,
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Trabajo mañana</h2>
      <p style="color:#0a0908;font-size:15px;line-height:1.7;margin:0 0 6px">
        <strong style="color:#D4AF37">${esc(d.title)}</strong>
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        ${esc(new Date(String(d.date) + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }))}${d.location ? ` · ${esc(d.location)}` : ''}
      </p>
      ${btn('Ver mi calendario →', 'https://xpeak.es/dashboard?view=calendar')}
      <p style="color:#6B7280;font-size:12px;text-align:center">Puedes desactivar este aviso desde tu Calendario en XPEAK.</p>`),
  }),

  // 1a4. Confirmación de trabajo nuevo — se dispara al cerrar un acuerdo
  // real: aceptar una solicitud de Flash Booking (SolicitudesTab.tsx) o
  // generar un contrato con fecha de evento (ContractModal.tsx). Ya no se
  // dispara al añadir un evento a mano al calendario.
  bolo_new_confirmation: (d) => ({
    subject: `Trabajo confirmado: ${esc(d.title)}`,
    to: d.email,
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Trabajo añadido a tu calendario</h2>
      <p style="color:#0a0908;font-size:15px;line-height:1.7;margin:0 0 6px">
        <strong style="color:#D4AF37">${esc(d.title)}</strong>
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        ${esc(new Date(String(d.date) + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }))}${d.location ? ` · ${esc(String(d.location))}` : ''}
      </p>
      ${btn('Ver mi calendario →', 'https://xpeak.es/dashboard?view=calendar')}
      <p style="color:#6B7280;font-size:12px;text-align:center">Puedes desactivar este aviso desde tu Calendario en XPEAK.</p>`),
  }),

  // 1b. Anuncio del programa de referidos — a profesionales ya registrados
  referral_announcement: (d) => ({
    subject: `${esc(d.name)}, invita a otro profesional y suma 6 meses de prioridad`,
    to: d.email,
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#2563eb">Invita y gana prioridad</h2>
      <p style="color:#0a0908;font-size:14px;line-height:1.7;margin:0 0 16px">
        Hola <strong>${esc(d.name)}</strong>, tienes disponible tu propio enlace de invitación en XPEAK, y cada profesional que invites y complete su perfil te da <strong style="color:#2563eb">+6 meses de badge azul de prioridad</strong>, apareciendo antes que el resto en el directorio de tu ciudad.
      </p>
      <div style="background:rgba(37,99,235,0.06);border:1px solid rgba(37,99,235,0.25);border-radius:8px;padding:20px;margin:20px 0;box-shadow:0 8px 22px rgba(37,99,235,0.18)">
        <p style="color:#2563eb;font-weight:700;font-size:15px;margin:0 0 12px">Tu enlace de invitación:</p>
        <p style="color:#0a0908;font-family:monospace;font-size:13px;background:#F3F4F1;border-radius:6px;padding:10px 12px;margin:0 0 8px;word-break:break-all">https://xpeak.es/auth?mode=register&amp;ref=${esc(d.referral_code)}</p>
        <p style="color:#6B7280;font-size:12px;line-height:1.6;margin:0">Compártelo con otros DJs, fotógrafos, camareros o cualquier profesional del sector que conozcas. Cuando complete su perfil (foto, bio y algún media), el premio se activa solo.</p>
      </div>
      ${btn('Ver mi enlace en mi perfil →', 'https://xpeak.es/dashboard')}
      <p style="color:#6B7280;font-size:12px;text-align:center;margin-top:16px">¿Tienes dudas? Responde directamente a este email.</p>
    `),
  }),

  // Anuncio de la sección Producciones a DJs. Solo envío interno (no está en
  // PUBLIC_TYPES ni LOGGED_TYPES). sin_foto añade el aviso de foto porque sin
  // ella la ficha no se publica en el directorio.
  novedad_producciones: (d) => {
    const nombre = String(d.name ?? '').trim();
    return {
      subject: nombre ? `${esc(nombre)}, ya puedes enlazar tus producciones en XPEAK` : 'Ya puedes enlazar tus producciones en XPEAK',
      to: d.email,
      html: base(`
        <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Nueva sección: <span style="color:#D4AF37">Producciones</span></h2>
        <p style="color:#0a0908;font-size:14px;line-height:1.7;margin:0 0 16px">
          ${nombre ? `Hola <strong>${esc(nombre)}</strong>, tu` : 'Tu'} perfil tiene una sección nueva. Junto a tus sesiones, ahora puedes enlazar tus lanzamientos para que los organizadores escuchen también lo que produces.
        </p>
        <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.3);border-radius:8px;padding:18px 20px;margin:20px 0">
          <p style="color:#7a6216;font-weight:700;font-size:13px;margin:0 0 8px;text-transform:uppercase;letter-spacing:1px">Plataformas admitidas</p>
          <p style="color:#0a0908;font-size:14px;line-height:1.7;margin:0 0 8px">Spotify · Apple Music · YouTube · Bandcamp · Beatport · Patreon</p>
          <p style="color:#6B7280;font-size:12px;line-height:1.6;margin:0">Spotify, Apple Music y YouTube se reproducen directamente en tu ficha. El resto aparece con un botón para escucharlo en su plataforma.</p>
        </div>
        <p style="color:#0a0908;font-size:14px;line-height:1.7;margin:0 0 4px">
          Ve a <strong>Mi perfil</strong>, baja hasta <strong>Producciones</strong> y pulsa <strong>Añadir enlace</strong>. Es cuestión de un minuto.
        </p>
        ${d.sin_foto ? `<p style="color:#0a0908;font-size:14px;line-height:1.7;margin:16px 0 0">
          Aprovecha también para subir tu <strong>foto de perfil</strong>: sin ella tu ficha no aparece en el directorio.
        </p>` : ''}
        ${btn('Añadir mis producciones →', 'https://xpeak.es/dashboard?view=profile')}
      `, 'Spotify, Bandcamp, Beatport y más, directamente en tu ficha'),
    };
  },

  // Aviso a los profesionales de «Pide tu reseña» (1 ene 2027). Solo envío interno. El botón abre
  // WhatsApp con el mensaje escrito (el mismo de PideTuResena.tsx), sin pasar por el panel.
  pide_tu_resena: (d) => {
    const nombre = String(d.name ?? '').trim();
    const p = /^[0-9a-f-]{36}$/.test(String(d.user_id)) ? d.user_id : '';
    const mensaje = `¡Gracias por contar conmigo! ¿Me dejas una reseña en XPEAK? Me ayuda mucho: https://xpeak.es/valorar?p=${p}`;
    return {
      subject: 'Pide reseña a tus clientes de diciembre',
      to: d.email,
      html: base(`
        <img src="https://xpeak.es/api/valorar-imagen?p=${p}" width="472" alt="¿Qué tal fue?" style="display:block;width:100%;height:auto;margin:0 0 28px;border:0;border-radius:16px;background:#F0D27A;box-shadow:0 2px 4px rgba(74,50,0,0.16),0 16px 30px rgba(110,78,0,0.28)">
        <h2 style="font-size:24px;line-height:1.25;font-weight:900;margin:0 0 14px;color:#0a0908">Pide reseña a tus clientes de diciembre</h2>
        <p style="color:#374151;font-size:15px;line-height:1.7;margin:0 0 14px">
          ${nombre ? `Hola, <strong style="color:#0a0908">${esc(nombre)}</strong>. ` : ''}Ya tienes tu enlace para que tus clientes te valoren en XPEAK, aunque te contrataran por fuera. ${d.con_foto ? 'Les llega esta imagen, con tu foto.' : 'Les llega esta imagen; si subes tu foto, saldrá en ella.'}
        </p>
        <p style="color:#374151;font-size:15px;line-height:1.7;margin:0 0 4px">
          Solo vale para trabajos de los <strong style="color:#0a0908">últimos 30 días</strong>: a los de principios de diciembre se les acaba el plazo.
        </p>
        ${btn('Pedir reseña por WhatsApp', `https://wa.me/?text=${encodeURIComponent(mensaje)}`)}
        <p style="color:#4B5563;font-size:13px;line-height:1.6;margin:14px 0 0;text-align:center">
          Se abre WhatsApp con el mensaje escrito y tú eliges a quién. El enlace también está en tu panel, en «Reseñas».
        </p>
        <p style="color:#4B5563;font-size:13px;line-height:1.6;margin:22px 0 0;padding-top:18px;border-top:1px solid rgba(212,175,55,0.3)">
          Tu cliente confirma su correo, XPEAK la revisa y sale en tu ficha. Se publican las buenas y las malas, y no se puede dar nada a cambio.
        </p>
      `, 'Mándales tu enlace por WhatsApp: el mensaje ya está escrito'),
    };
  },

  // 2c. La oferta se cubrió — aviso a quien se apuntó y no salió elegido.
  //
  // 13 oct 2026: la oferta de Burguerfest (DJ en Seseña, 16 y 17 oct) avisó a 43
  // profesionales solo por campana y push, y solo 2 tenían push. Pasó igual con
  // el Burger Gourmet Fest el 10 sep. El email es el único canal que llega a
  // todos. Misma información que ya ve el profesional en la campana: no se
  // añade teléfono, email ni dirección exacta (el contacto va por el chat).
  // Confirmación al organizador al publicar una oferta (25 nov 2026). Antes solo
  // veía un aviso en pantalla. Solo por secreto interno (trigger notify_new_event_request).
  oferta_publicada_confirm: (d) => {
    const fechas = Array.isArray(d.fechas) && d.fechas.length ? d.fechas.join(', ') : 'Por confirmar';
    const que = d.roles || 'profesionales';
    return {
      subject: `Hemos recibido tu solicitud de ${esc(que)} ✓`,
      to: d.email,
      html: base(`
        ${confirmSeal()}
        <h2 style="font-size:22px;font-weight:900;margin:0 0 8px;text-align:center;color:#0a0908">Solicitud recibida</h2>
        <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 24px;text-align:center">
          Hola${d.name ? ` <strong style="color:#0a0908">${esc(d.name)}</strong>` : ''}. Tu solicitud ya está publicada. Además de publicarla, desde XPEAK te ayudamos a encontrar profesionales disponibles. Cuando alguien se apunte, te avisamos por aquí.
        </p>
        <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.2);border-radius:10px;padding:18px;margin:0 0 20px;box-shadow:0 6px 16px rgba(212,175,55,0.14)">
          ${rows([
            ['Se busca', que],
            ['Dónde', d.city ?? 'Por confirmar'],
            ['Cuándo', fechas],
          ])}
        </div>
        ${btn('Ver mi solicitud →', 'https://xpeak.es/dashboard?view=flashbooking')}
        <p style="color:#6B7280;font-size:12px;margin-top:20px;text-align:center">
          Si tienes dudas, escríbenos a <a href="mailto:info@xpeak.es" style="color:#D4AF37">info@xpeak.es</a>
        </p>`, `Tu solicitud de ${que} está publicada`),
    };
  },

  oferta_nueva: (d) => {
    const dato =(k: string, v: string) =>
      `<tr><td style="padding:9px 0;border-bottom:1px solid rgba(10,9,8,0.06);color:#6B7280;font-size:13px;width:34%;vertical-align:top">${esc(k)}</td>`
      + `<td style="padding:9px 0;border-bottom:1px solid rgba(10,9,8,0.06);color:#0a0908;font-size:14px;font-weight:600;line-height:1.5">${esc(v)}</td></tr>`;
    const presupuesto = d.budget_max
      ? (d.budget_min && d.budget_min !== d.budget_max ? `${d.budget_min} a ${d.budget_max} €` : `Hasta ${d.budget_max} €`)
      : 'A convenir';
    const quien = d.client_name || 'Un organizador';
    const que = d.roles || 'profesionales';
    return {
      subject: `${esc(quien)} busca ${esc(que)}${d.city ? ` en ${esc(d.city)}` : ''}${d.budget_max ? `, hasta ${esc(d.budget_max)} €` : ''}`,
      to: d.email,
      html: base(`
        <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Nueva oferta para ti</h2>
        <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 16px">
          Hola <strong style="color:#0a0908">${esc(d.name)}</strong>. Un organizador acaba de publicar una oferta que encaja con tu perfil.
        </p>
        ${d.adelanto === true ? `<p style="background:#FBF3DD;border-radius:8px;padding:10px 14px;color:#8B6A00;font-size:13px;font-weight:700;line-height:1.6;margin:0 0 16px">Eres Premium: la ves antes que nadie. El resto de profesionales recibe el aviso dentro de 30 minutos.</p>` : ''}
        <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.25);border-radius:8px;padding:8px 18px;margin:0 0 6px">
          <table style="width:100%;border-collapse:collapse">
            ${dato('Organizador', quien)}
            ${dato('Se busca', que)}
            ${d.event_type ? dato('Tipo de evento', d.event_type) : ''}
            ${dato('Dónde', d.city || 'Por confirmar')}
            ${dato('Cuándo', fechasLegibles(d.fechas))}
            ${dato('Presupuesto', presupuesto)}
          </table>
        </div>
        ${btn('Ver la oferta y responder →', 'https://xpeak.es/dashboard?view=flashbooking&tab=demanda')}
        <p style="color:#4b5563;font-size:13px;line-height:1.7;margin:18px 0 0">
          Responder de los primeros cuenta a tu favor: el organizador suele cerrar con quien contesta antes. Todo el contacto se hace dentro de XPEAK, por el chat.
        </p>`, `${quien} busca ${que}${d.city ? ` en ${d.city}` : ''}`),
    };
  },

  // 13 oct 2026: un DJ se apuntó a Burguerfest y el organizador no se enteró: su
  // único aviso era la campana (sin push, sin email, sin globo en el menú). Va a
  // quien publicó la oferta, con enlace que abre la oferta y deja el candidato a
  // un clic de "Elegir". No lleva teléfono ni correo del profesional: el
  // contacto va por el chat de XPEAK.
  oferta_respuesta: (d) => {
    const id = /^[0-9a-f-]{36}$/i.test(String(d.request_id ?? '')) ? String(d.request_id) : '';
    const url = `https://xpeak.es/dashboard?view=flashbooking&tab=demanda${id ? `&oferta=${id}` : ''}`;
    const plano = (v: unknown) => String(v ?? '').replace(/[\r\n<>]+/g, ' ').trim();
    const pro = d.profesional || 'Un profesional';
    const titulo = d.titulo || 'tu oferta';
    return {
      // El asunto es texto plano: esc() lo dejaría como "Tom &amp; Jerry".
      subject: `${plano(pro)} se ha apuntado a tu oferta de ${plano(titulo)}`,
      to: d.email,
      html: base(`
        <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Alguien se ha apuntado a tu oferta</h2>
        <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 16px">
          Hola <strong style="color:#0a0908">${esc(d.name || 'organizador')}</strong>.
          <strong style="color:#0a0908">${esc(pro)}</strong> quiere hacer el bolo de
          <strong style="color:#0a0908">${esc(titulo)}</strong>${d.rol ? ` (${esc(d.rol)})` : ''}.
        </p>
        ${d.mensaje ? `<div style="background:rgba(10,9,8,0.03);border-left:3px solid #D4AF37;border-radius:4px;padding:10px 14px;margin:0 0 16px">
          <p style="color:#0a0908;font-size:14px;line-height:1.6;margin:0">${esc(d.mensaje)}</p>
        </div>` : ''}
        <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.25);border-radius:8px;padding:14px 18px;margin:0 0 6px">
          <p style="color:#7a6216;font-weight:700;font-size:12px;margin:0 0 8px;text-transform:uppercase;letter-spacing:1px">Para cerrarlo</p>
          <p style="color:#0a0908;font-size:14px;line-height:1.8;margin:0">
            1. Pulsa el botón y se abre tu oferta.<br>
            2. Mira su perfil y pulsa <strong>Elegir</strong>.<br>
            3. Le avisamos al momento. En cuanto confirme, la plaza queda cubierta y puedes hacer el contrato.
          </p>
        </div>
        ${btn('Ver y elegir →', url)}
        <p style="color:#4b5563;font-size:13px;line-height:1.7;margin:18px 0 0">
          Si antes quieres preguntarle algo, también puedes escribirle desde esa misma pantalla. Todo se hace dentro de XPEAK.
        </p>`, `${pro} quiere el bolo de ${titulo}. Elígele con un clic.`),
    };
  },

  // El organizador anula la contratación: el profesional lo sabe por email.
  contratacion_anulada: (d) => ({
    subject: `Se ha caído la contratación de ${String(d.titulo ?? 'tu bolo').replace(/[\r\n<>]+/g, ' ').trim()}`,
    to: d.email,
    html: base(`
      <div style="background:rgba(245,158,11,0.10);border:1px solid rgba(217,119,6,0.4);border-radius:8px;padding:16px;margin-bottom:20px">
        <p style="font-size:20px;font-weight:900;margin:0;color:#0a0908">Se ha caído la contratación</p>
      </div>
      <p style="color:#0a0908;font-size:14px;line-height:1.7;margin:0 0 16px">
        Hola <strong>${esc(d.name || 'profesional')}</strong>. <strong>${esc(d.titulo || 'El organizador')}</strong> ha anulado tu contratación y ha vuelto a abrir la oferta. El bolo ya no está en tu calendario.
      </p>
      <p style="color:#4b5563;font-size:13px;line-height:1.7;margin:0">Si quieres saber qué ha pasado, escríbele por el chat de XPEAK.</p>
      ${btn('Abrir mis mensajes →', 'https://xpeak.es/dashboard?view=messages')}
    `, 'El organizador ha anulado tu contratación.'),
  }),

  // El profesional contratado ha dicho que no: el organizador tiene que relanzar la oferta.
  oferta_baja: (d) => {
    const id = /^[0-9a-f-]{36}$/i.test(String(d.request_id ?? '')) ? String(d.request_id) : '';
    const url = `https://xpeak.es/dashboard?view=flashbooking&tab=demanda${id ? `&oferta=${id}` : ''}`;
    const plano = (v: unknown) => String(v ?? '').replace(/[\r\n<>]+/g, ' ').trim();
    return {
      subject: `${plano(d.profesional || 'El profesional')} ya no puede: relanza tu oferta de ${plano(d.titulo || 'tu evento')}`,
      to: d.email,
      html: base(`
        <div style="background:rgba(245,158,11,0.10);border:1px solid rgba(217,119,6,0.4);border-radius:8px;padding:16px;margin-bottom:20px">
          <p style="font-size:20px;font-weight:900;margin:0;color:#0a0908">Hay que buscar a otro</p>
        </div>
        <p style="color:#0a0908;font-size:14px;line-height:1.7;margin:0 0 16px">
          Hola <strong>${esc(d.name || 'organizador')}</strong>.
          <strong>${esc(d.profesional || 'El profesional')}</strong> ha dicho que ya no puede hacer el bolo de
          <strong>${esc(d.titulo || 'tu oferta')}</strong>. Relanza la oferta y los profesionales vuelven a verla.
        </p>
        ${btn('Relanzar mi oferta →', url)}
      `, 'Relanza tu oferta para buscar a otro profesional.'),
    };
  },

  // 10 sep 2026: dos DJs se apuntaron al Burger Gourmet Fest en 17 minutos y el
  // organizador cerró el bolo por teléfono con otro de fuera. Solo se les avisó
  // por campana, que ninguno vio. Quien responde rápido y se queda esperando sin
  // noticias es el que deja de responder la próxima vez.
  oferta_cubierta: (d) => ({
    subject: `La oferta de ${esc(d.titulo)} ya está cubierta`,
    to: d.email,
    html: base(`
      <p style="color:#0a0908;font-size:14px;line-height:1.7;margin:0 0 16px">
        Hola <strong>${esc(d.name)}</strong>, gracias por responder tan rápido a la oferta
        de <strong>${esc(d.titulo)}</strong>.
      </p>
      <p style="color:#0a0908;font-size:14px;line-height:1.7;margin:0 0 16px">
        La plaza ya está cubierta, así que puedes liberar esa fecha. Te avisamos para que
        no te quedes esperando.
      </p>
      <p style="color:#0a0908;font-size:13px;line-height:1.6;margin:0 0 8px">
        Responder de los primeros es justo lo que hay que hacer: en las próximas ofertas
        cuenta a tu favor.
      </p>
      ${Array.isArray(d.falta) && d.falta.length > 0 ? `
      <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.2);border-radius:8px;padding:16px;margin:20px 0">
        <p style="font-size:13px;font-weight:700;margin:0 0 8px;color:#0a0908">
          Para la próxima, súbete estas posibilidades
        </p>
        <p style="font-size:13px;line-height:1.6;margin:0 0 10px;color:#0a0908">
          Cuando varios se apuntan al mismo bolo, el organizador ve primero los perfiles
          más completos. En el tuyo falta:
        </p>
        <ul style="margin:0;padding-left:18px;color:#0a0908;font-size:13px;line-height:1.9">
          ${d.falta.map((f: string) => `<li>${esc(f)}</li>`).join('')}
        </ul>
      </div>
      ${btn('Completar mi perfil →', 'https://xpeak.es/dashboard?view=perfil')}
      ` : btn('Ver ofertas abiertas →', 'https://xpeak.es/dashboard?view=flashbooking')}
    `, `El bolo se ha cerrado con otro profesional`),
  }),

  // 2d. Contratación cerrada — aviso al profesional elegido.
  contratado: (d) => {
    const id = /^[0-9a-f-]{36}$/i.test(String(d.request_id ?? '')) ? String(d.request_id) : '';
    const url = `https://xpeak.es/dashboard?view=flashbooking&tab=demanda${id ? `&oferta=${id}` : ''}`;
    return {
    subject: `Te han contratado para ${esc(d.titulo)}`,
    to: d.email,
    html: base(`
      <div style="background:rgba(34,197,94,0.06);border:1px solid rgba(34,197,94,0.25);border-radius:8px;padding:16px;margin-bottom:20px">
        <p style="font-size:20px;font-weight:900;margin:0;color:#0a0908">¡El bolo es tuyo!</p>
      </div>
      <p style="color:#0a0908;font-size:14px;line-height:1.7;margin:0 0 16px">
        Hola <strong>${esc(d.name)}</strong>, <strong>${esc(d.titulo)}</strong> te ha elegido
        para el evento. Entra en XPEAK para ver los detalles y hablar directamente con quien
        te contrata.
      </p>
      ${rows([
        ['Dónde', esc(d.lugar ?? 'Por concretar')],
        ['Cuándo', esc(d.fecha ?? 'Por concretar')],
      ])}
      ${btn('Ver los detalles →', url)}
    `, `${esc(d.titulo)} te ha elegido para el evento`),
    };
  },

  // 2d2. Preselección: el organizador eligió, pero el bolo NO es firme hasta
  // que el profesional confirma dentro de la app (doble aceptación, 11 sep
  // 2026) — a diferencia de "contratado", aquí falta un paso, así que el
  // texto y el CTA insisten en "confirma" y no en "ya es tuyo".
  preseleccionado: (d) => {
    const id = /^[0-9a-f-]{36}$/i.test(String(d.request_id ?? '')) ? String(d.request_id) : '';
    const url = `https://xpeak.es/dashboard?view=flashbooking&tab=demanda${id ? `&oferta=${id}` : ''}`;
    return {
      subject: `${esc(d.titulo)} te ha elegido: confirma tu plaza`,
      to: d.email,
      html: base(`
        <div style="background:rgba(212,175,55,0.08);border:1px solid rgba(212,175,55,0.3);border-radius:8px;padding:16px;margin-bottom:20px">
          <p style="font-size:20px;font-weight:900;margin:0;color:#0a0908">¡Te han elegido!</p>
        </div>
        <p style="color:#0a0908;font-size:14px;line-height:1.7;margin:0 0 16px">
          <strong>${esc(d.titulo)}</strong> te ha elegido. Falta un paso: confirma tu plaza para cerrar el bolo.
        </p>
        <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.25);border-radius:8px;padding:14px 18px;margin:0 0 6px">
          <p style="color:#0a0908;font-size:14px;line-height:1.8;margin:0">
            1. Pulsa el botón y se abre la oferta.<br>
            2. Pulsa <strong>Aceptar el bolo</strong>.<br>
            3. Se abre el chat con el organizador y queda en tu calendario.
          </p>
        </div>
        ${btn('Confirmar mi plaza →', url)}
        <p style="color:#4b5563;font-size:13px;line-height:1.7;margin:18px 0 0">
          Si no respondes, el organizador puede elegir a otro profesional.
        </p>
      `, `${esc(d.titulo)} te ha elegido. Confirma tu plaza para cerrar el bolo.`),
    };
  },

  // 13 oct 2026: cuando el profesional confirma, el organizador solo recibía
  // campana y push (y 3 de cada 4 no tienen push). Es el momento en que el bolo
  // se cierra de verdad: lleva un email con el siguiente paso.
  oferta_aceptada: (d) => {
    const id = /^[0-9a-f-]{36}$/i.test(String(d.request_id ?? '')) ? String(d.request_id) : '';
    const url = `https://xpeak.es/dashboard?view=flashbooking&tab=demanda${id ? `&oferta=${id}` : ''}`;
    const plano = (v: unknown) => String(v ?? '').replace(/[\r\n<>]+/g, ' ').trim();
    const pro = d.profesional || 'El profesional';
    const titulo = d.titulo || 'tu oferta';
    return {
      subject: `${plano(pro)} ha confirmado el bolo de ${plano(titulo)}`,
      to: d.email,
      html: base(`
        <div style="background:rgba(34,197,94,0.06);border:1px solid rgba(34,197,94,0.25);border-radius:8px;padding:16px;margin-bottom:20px">
          <p style="font-size:20px;font-weight:900;margin:0;color:#0a0908">Bolo cerrado</p>
        </div>
        <p style="color:#0a0908;font-size:14px;line-height:1.7;margin:0 0 16px">
          Hola <strong>${esc(d.name || 'organizador')}</strong>.
          <strong>${esc(pro)}</strong> ha confirmado el bolo de <strong>${esc(titulo)}</strong>.
          La plaza está cubierta y el chat ya está abierto.
        </p>
        <p style="color:#0a0908;font-size:14px;line-height:1.7;margin:0">
          Desde tu oferta puedes escribirle y hacer el contrato.
        </p>
        ${btn('Abrir mi oferta →', url)}
      `, `${pro} ha confirmado el bolo de ${titulo}.`),
    };
  },

  // 2e. Al día siguiente del bolo: pedir la valoración.
  //
  // Es el momento con más probabilidad de respuesta: el evento está fresco.
  // Se pide a las dos partes, y se les invita a contar cómo fue — una reseña
  // con historia vale mucho más que cinco estrellas sueltas.
  pedir_valoracion: (d) => ({
    subject: `¿Cómo fue ${esc(d.titulo)}?`,
    to: d.email,
    html: base(`
      <p style="color:#0a0908;font-size:14px;line-height:1.7;margin:0 0 16px">
        Hola <strong>${esc(d.name)}</strong>, ayer fue <strong>${esc(d.titulo)}</strong>.
        ${d.es_organizador
          ? `¿Qué tal salió con <strong>${esc(d.otra_parte)}</strong>?`
          : `¿Qué tal la experiencia con <strong>${esc(d.otra_parte)}</strong>?`}
      </p>
      <p style="color:#0a0908;font-size:14px;line-height:1.7;margin:0 0 16px">
        Cuéntanoslo en dos líneas. ${d.es_organizador
          ? 'Tu valoración ayuda a otros organizadores a elegir con criterio.'
          : 'Las valoraciones son lo que hace que te contraten la próxima vez.'}
      </p>
      ${d.es_organizador
        ? btn('Dejar mi valoración →', `https://xpeak.es/p/${esc(d.ref ?? '')}`)
        : btn('Valorar al organizador →', 'https://xpeak.es/dashboard?view=flashbooking&tab=solicitudes')}
      <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.2);border-radius:8px;padding:16px;margin-top:20px">
        <p style="color:#0a0908;font-size:13px;line-height:1.6;margin:0 0 10px">
          <strong>¿Te está funcionando XPEAK?</strong> ${d.es_organizador
            ? 'Aprovecha y coméntaselo a otros organizadores que conozcas. Cuanta más gente organice sus eventos aquí, más fácil es que crezca la comunidad y mejor la oferta de profesionales.'
            : 'Aprovecha y coméntaselo a otros profesionales que conozcas: DJs, fotógrafos, camareros, maquilladores, cualquier oficio de eventos. Cuantos más seamos, más bolos hay para repartir entre todos.'}
        </p>
        <p style="color:#0a0908;font-size:13px;line-height:1.6;margin:0">
          Y si nos quieres seguir la pista: <a href="https://www.instagram.com/xpeaksite" style="color:#B8941E;font-weight:700;text-decoration:none">@xpeaksite en Instagram</a>.
        </p>
      </div>
      <p style="color:#6B7280;font-size:12px;margin-top:20px">
        Un minuto de tu tiempo. Si prefieres no valorar, ignora este correo.
      </p>
    `, `Cuéntanos qué tal fue ${esc(d.titulo)}`),
  }),

  // Trayectoria verificada (22 nov 2026): un profesional Premium pide al
  // organizador que confirme que trabajó en su evento. Sale como XPEAK.
  // El enlace va firmado (caduca a los 30 días) y la página pide pulsar el
  // botón: abrir el correo no confirma nada.
  confirmar_evento: (d) => ({
    subject: `¿Trabajó ${esc(d.profesional)} en tu evento?`,
    to: d.email,
    html: base(`
      <p style="color:#0a0908;font-size:14px;line-height:1.7;margin:0 0 16px">
        Hola, <strong>${esc(d.profesional)}</strong> ha añadido a su trayectoria en XPEAK el evento
        <strong>${esc(d.titulo)}</strong> (${esc(d.fecha)}) y nos ha pedido que lo confirmes tú, que lo organizaste.
      </p>
      <p style="color:#0a0908;font-size:14px;line-height:1.7;margin:0 0 16px">
        Es un clic y no hace falta crear cuenta. Ayuda a otros organizadores a contratar con confianza.
      </p>
      ${btn('Sí, trabajó en mi evento', String(d.enlace ?? 'https://xpeak.es'))}
      <p style="color:#6B7280;font-size:12px;margin-top:20px">
        Si no conoces a esta persona o no trabajó en tu evento, ignora este correo y no se confirmará nada.
      </p>
    `, `Confirma el evento de ${esc(d.profesional)}`),
  }),

  // Enlace «Pide tu reseña» (1 ene 2027): el cliente confirma que el correo es suyo. La
  // página pide pulsar un botón: abrir el correo no confirma nada. Solo lo manda resena-enlace.
  // Sin nombre, nota ni comentario: el correo lo puede haber puesto otra persona y nadie debe
  // poder mandar su texto con nuestra marca. Lo escrito se ve en la página, con el enlace firmado.
  confirmar_resena: (d) => ({
    subject: `Confirma tu reseña de ${esc(d.profesional)}`,
    to: d.email,
    html: base(`
      ${/^[0-9a-f-]{36}$/.test(String(d.p)) ? `<img src="https://xpeak.es/api/valorar-imagen?p=${d.p}" width="472" alt="¿Qué tal fue?" style="display:block;width:100%;height:auto;margin:0 0 26px;border:0;border-radius:16px;background:#F0D27A;box-shadow:0 2px 4px rgba(74,50,0,0.16),0 16px 30px rgba(110,78,0,0.28)">` : ''}
      <h2 style="font-size:24px;font-weight:900;margin:0 0 10px;color:#0a0908">Solo falta confirmarla</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Alguien ha escrito una reseña de <strong style="color:#0a0908">${esc(d.profesional)}</strong> en XPEAK con este correo. Si has sido tú, pulsa el botón para verla y confirmarla.
      </p>
      ${btn('Ver y confirmar mi reseña', enlaceSeguro(d.enlace, 'https://xpeak.es'))}
      <p style="color:#6B7280;font-size:13px;line-height:1.6;margin:20px 0 0;text-align:center">
        El botón vale 7 días. Si no has sido tú, ignora este correo y no se publicará nada.
      </p>
    `, 'Pulsa el botón para confirmar tu reseña'),
  }),

  // Trayectoria verificada (22 nov 2026): a los 3 días del evento se pregunta a
  // cada parte si el acuerdo se cerró. Sale como XPEAK; el enlace va firmado y
  // la página pide pulsar un botón: abrir el correo no contesta por nadie.
  acuerdo_cerrado: (d) => ({
    subject: `¿Se cerró el acuerdo para ${esc(d.titulo)}?`,
    to: d.email,
    html: base(`
      <p style="color:#0a0908;font-size:14px;line-height:1.7;margin:0 0 16px">
        Hola <strong>${esc(d.name)}</strong>, el evento <strong>${esc(d.titulo)}</strong> (${esc(d.fecha)}) ya pasó.
        ¿Se cerró el acuerdo entre las dos partes?
      </p>
      <p style="color:#0a0908;font-size:14px;line-height:1.7;margin:0 0 16px">
        Es un clic y nos ayuda a saber si XPEAK sirve para cerrar eventos. Solo usamos tu respuesta para eso.
      </p>
      ${btn('Contestar', String(d.enlace ?? 'https://xpeak.es'))}
      <p style="color:#6B7280;font-size:12px;margin-top:20px">Si prefieres no contestar, ignora este correo.</p>
    `, `¿Se cerró el acuerdo para ${esc(d.titulo)}?`),
  }),

  // 2e-bis. "¿Con quién lo cerraste?" al cliente (4 dic 2026, opción A elegida
  // por Daniel). Antes le llegaba un acuerdo_cerrado idéntico por cada
  // profesional con el que habló. Ahora un solo correo con un botón por
  // profesional: abre /acuerdo-cerrado con él marcado y se confirma allí (POST),
  // así que abrir el correo o el enlace no contesta por él. Solo lo manda
  // acuerdo-cerrado-reminder (tipo interno: no está en las listas de arriba).
  acuerdo_cliente: (d) => {
    const ENLACE = /^https:\/\/xpeak\.es\/acuerdo-cerrado\?t=[A-Za-z0-9_.-]+&e=[A-Za-z0-9-]+$/;
    const tarjetas = (Array.isArray(d.tarjetas) ? d.tarjetas : []).slice(0, 8) as Array<Record<string, unknown>>;
    const fecha = /^\d{4}-\d{2}-\d{2}$/.test(String(d.fecha ?? ''))
      ? new Date(`${d.fecha}T12:00:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' })
      : '';
    const evento = d.evento ? `Tu ${String(d.evento).toLowerCase()}` : 'Tu evento';
    const que = [evento, fecha && `del ${fecha}`].filter(Boolean).join(' ');
    const n = tarjetas.length;
    const subject = `${que}: ¿con quién lo cerraste?`;
    const fila = (c: Record<string, unknown>) => {
      const enlace = String(c.enlace ?? '');
      if (!ENLACE.test(enlace)) return '';
      const nombre = String(c.nombre ?? 'Profesional');
      const foto = typeof c.foto === 'string' && /^https:\/\//.test(c.foto)
        ? `<img src="${esc(c.foto)}" width="44" height="44" alt="" style="width:44px;height:44px;border-radius:50%;object-fit:cover;display:block;border:1px solid rgba(212,175,55,0.35)">`
        : `<div style="width:44px;height:44px;border-radius:50%;background:rgba(212,175,55,0.15);border:1px solid rgba(212,175,55,0.35);text-align:center;line-height:44px;font-weight:800;color:#7a6216">${esc(nombre.charAt(0).toUpperCase())}</div>`;
      const sub = [c.oficio, c.zona].filter(Boolean).map(x => esc(String(x))).join(' · ');
      return `<a href="${esc(enlace)}" style="display:block;text-decoration:none;color:#0a0908;margin:0 0 10px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid rgba(212,175,55,0.35);border-radius:12px;background:#FFFDF7"><tr>
          <td width="56" style="padding:10px 0 10px 12px">${foto}</td>
          <td style="padding:10px 8px"><div style="font-weight:700;font-size:14px;color:#0a0908">${esc(nombre)}</div>${sub ? `<div style="font-size:12px;color:#6B7280">${sub}</div>` : ''}</td>
          <td align="right" style="padding:10px 12px 10px 0;white-space:nowrap"><span style="display:inline-block;background:linear-gradient(135deg,#E0BC4B,#B8941E);color:#0a0908;font-weight:700;font-size:13px;padding:8px 12px;border-radius:8px">Con este</span></td>
        </tr></table></a>`;
    };
    const ninguno = String(d.enlace_ninguno ?? '');
    return {
      subject,
      to: d.email,
      html: base(`
        <p style="color:#0a0908;font-size:14px;line-height:1.7;margin:0 0 16px">
          Hola <strong>${esc(d.name)}</strong>, ${esc(que.charAt(0).toLowerCase() + que.slice(1))} ya pasó. ¿Con quién lo cerraste?
        </p>
        ${tarjetas.map(fila).join('')}
        ${ENLACE.test(ninguno) ? `<a href="${esc(ninguno)}" style="display:block;text-align:center;background:#FFFFFF;color:#374151;font-weight:700;font-size:14px;padding:13px;border-radius:10px;text-decoration:none;margin:10px 0 4px;border:1px solid #E5E7EB">Con ninguno de XPEAK</a>` : ''}
        <p style="color:#6B7280;font-size:12px;text-align:center;margin:16px 0 0">Solo lo usamos para saber si XPEAK sirve para cerrar eventos. Si prefieres no contestar, ignora este correo.</p>
      `, `Hablaste con ${n} ${n === 1 ? 'profesional' : 'profesionales'}. Es un toque.`),
    };
  },

  // 2f. Reseña antigua sin las 3 preguntas nuevas: invitar a completarla.
  //
  // Reseñas aprobadas antes de añadir llego_puntual / cumplio_acordado /
  // volveria_contratar se quedaron incompletas. Se recuerda al empresario
  // que puede volver a la ficha del profesional y terminarla.
  completar_valoracion: (d) => ({
    subject: 'Termina tu valoración en XPEAK',
    to: d.email,
    html: base(`
      <p style="color:#0a0908;font-size:14px;line-height:1.7;margin:0 0 16px">
        Hola, dejaste una valoración en XPEAK pero desde entonces añadimos tres
        preguntas nuevas que ayudan mucho más a otros organizadores: si el
        profesional llegó puntual, si cumplió lo acordado y si volverías a
        contratarlo.
      </p>
      <p style="color:#0a0908;font-size:14px;line-height:1.7;margin:0 0 16px">
        Solo te llevará un minuto completarla.
      </p>
      ${btn('Completar mi valoración →', `https://xpeak.es/dashboard?view=empresario&tab=historial`)}
      <p style="color:#6B7280;font-size:12px;margin-top:20px">
        Si prefieres no completarla, ignora este correo.
      </p>
    `, 'Termina tu valoración en XPEAK'),
  }),

  // 2a. Oferta Flash publicada — aviso al PROFESIONAL del rol buscado.
  //
  // Antes, publicar una oferta solo escribía una fila en flash_jobs: el toast
  // decía "visible 24h para todos los profesionales" pero nadie recibía aviso,
  // así que la oferta dependía de que alguien entrase al panel por casualidad.
  // Es el mismo agujero del caso Ramón (22 ago: 5 profesionales, 0 respuestas,
  // nadie se enteró en 12 días) por el otro lado del flujo.
  flash_job_nuevo: (d) => ({
    subject: `Nueva oferta para ti: ${esc(d.title)}${d.location ? ` · ${esc(d.location)}` : ''}`,
    to: d.email,
    html: base(`
      <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.2);border-radius:8px;padding:16px;margin-bottom:20px">
        <p style="margin:0 0 4px">${badge('Oferta urgente')}</p>
        <p style="font-size:20px;font-weight:900;margin:6px 0 0;color:#0a0908">${esc(d.title)}</p>
      </div>
      <p style="color:#0a0908;font-size:14px;line-height:1.7;margin:0 0 16px">
        Hola <strong>${esc(d.name)}</strong>, un organizador busca <strong>${esc(rolLegible(d.role_needed))}</strong> y tu perfil encaja.
      </p>
      ${rows([
        ['Qué buscan', esc(d.role_needed ?? '—')],
        ['Dónde', esc(d.location ?? 'Por concretar')],
        ['Pago', esc(d.pay ?? 'A consultar')],
        ['Detalles', esc(d.description ?? '—')],
      ])}
      <p style="color:#0a0908;font-size:13px;line-height:1.6;margin:16px 0 0">
        Las ofertas Flash caducan rápido: quien responde primero suele llevarse el bolo.
      </p>
      ${btn('Ver la oferta →', 'https://xpeak.es/dashboard?view=flashbooking')}
      ${d.sin_foto ? `
      <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.2);border-radius:8px;padding:16px;margin-top:20px">
        <p style="color:#0a0908;font-size:13px;font-weight:700;line-height:1.6;margin:0 0 6px">Tu perfil todavía no tiene foto</p>
        <p style="color:#4b5563;font-size:13px;line-height:1.6;margin:0 0 14px">
          Esta oferta te ha llegado por tu rol, pero sin foto tu perfil no aparece en el directorio: el organizador nunca podrá encontrarte ni ver tu propuesta. Súbela ahora para no perderte la próxima.
        </p>
        ${btn('Subir mi foto →', 'https://xpeak.es/dashboard')}
      </div>` : ''}
    `, `${esc(d.role_needed ?? 'Profesional')} · ${esc(d.location ?? 'España')} · ${esc(d.pay ?? 'A consultar')}`),
  }),

  // 1b. Reseña nueva pendiente de aprobar — aviso a admin (13 sep 2026).
  // Antes solo se veía entrando a la pestaña "Reseñas" del panel: si el admin
  // no navegaba ahí, una reseña podía quedar semanas sin aprobar/rechazar sin
  // que nadie se enterara. Complementa el badge en AdminView.tsx (ver
  // admin_reviews_badge_trigger.sql), no lo sustituye — el badge es para
  // cuando ya estás en el panel, este email es para cuando no lo estás.
  resena_pendiente: (d) => ({
    subject: `Nueva reseña pendiente: ${esc(d.reviewer_name)} → ${esc(d.professional_name)}`,
    to: ADMIN,
    html: base(`
      <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.2);border-radius:8px;padding:16px;margin-bottom:20px">
        <p style="margin:0 0 4px">${badge('Reseña pendiente')}</p>
        <p style="font-size:18px;font-weight:900;margin:6px 0 0">${esc(d.reviewer_name)} → ${esc(d.professional_name)}</p>
      </div>
      ${rows([
        ['Puntuación', `${'★'.repeat(Number(d.rating) || 0)}${'☆'.repeat(5 - (Number(d.rating) || 0))}`],
        ['Comentario', d.comment],
      ])}
      ${btn('Revisar en el panel →', 'https://xpeak.es/dashboard?view=admin')}
    `, `Nueva reseña de ${esc(d.reviewer_name)} pendiente de aprobación`),
  }),

  // 2. Flash Booking — aviso a admin
  flash_booking: (d) => {
    // 25 nov 2026: en las de particular, el asunto dice a quién se mandó (o que
    // no fue a nadie) para saber de un vistazo si hay que moverla a mano.
    // d.reparto solo llega desde particular-solicitud (clave de servicio).
    const reparto: string[] | null = Array.isArray(d.reparto) ? d.reparto.map((n: unknown) => String(n)) : null;
    const estado = reparto === null ? ''
      : reparto.length ? `Enviada a ${reparto.length} · ` : 'SIN NADIE, repártela tú · ';
    return {
    // Particular que pide que lo organice XPEAK (27 oct 2026): se distingue en la bandeja.
    subject: ORGANIZA_NOMBRE === d.professional_name
      ? `ORGANIZAR EVENTO (Madrid): ${esc(d.requester_name)} · ${esc(d.event_date ?? 'Sin fecha')}`
      : `${estado}${reparto === null ? 'Flash Booking: ' : ''}${esc(d.professional_name)} · ${esc(d.event_date ?? 'Sin fecha')}`,
    to: ADMIN,
    replyTo: d.requester_contact?.includes('@') ? d.requester_contact : ADMIN,
    html: base(`
      <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.2);border-radius:8px;padding:16px;margin-bottom:20px;box-shadow:0 6px 16px rgba(212,175,55,0.16)">
        <p style="margin:0 0 4px">${badge('Flash Booking')}</p>
        <p style="font-size:20px;font-weight:900;margin:6px 0 0">Para: ${esc(d.professional_name)}</p>
      </div>
      ${reparto === null ? '' : `<p style="font-size:15px;font-weight:700;margin:0 0 16px;color:${reparto.length ? '#0A0908' : '#B42318'}">${
        reparto.length
          ? `Se ha enviado a ${reparto.length}. Si en unas horas nadie contesta, muévela tú.</p><p style="font-size:14px;line-height:1.9;margin:-8px 0 16px">${listaAvisados(reparto, d.reparto_redes)}`
          : 'No ha ido a ningún profesional: no hay nadie que encaje. Búscale tú a alguien.'}</p>`}
      ${d.whatsapp ? `<p style="font-size:15px;font-weight:800;margin:0 0 16px;padding:12px 14px;border-radius:10px;background:#E7F8EE;color:#065F46">Le llega un WhatsApp solo con el precio de un Premium o de 2 DJs. Su número: <a href="https://wa.me/${esc(String(d.whatsapp).replace(/\D/g, ''))}" style="color:#065F46">${esc(d.whatsapp)}</a></p>` : ''}
      ${rows([
        ['Solicitante', d.requester_name],
        ['Contacto', d.requester_contact],
        ['Fecha', d.event_date],
        ['Lugar', d.event_location],
        ['Descripción', d.event_description],
      ])}
      <p style="color:#6B7280;font-size:12px;margin-top:16px">Responder a este email contacta directamente al solicitante.</p>`),
    };
  },

  // Oferta nueva de un organizador — aviso a admin (25 nov 2026). Antes solo
  // salía en la campana. Solo por secreto interno (trigger notify_new_event_request).
  admin_oferta_nueva: (d) => {
    const fechas = Array.isArray(d.fechas) && d.fechas.length ? d.fechas.join(', ') : 'Sin fecha';
    const n = Number(d.avisados) || 0;
    // Quién recibió el aviso, con su Instagram (lo manda el trigger notify_new_event_request).
    const lista: { nombre: string; instagram: string | null }[] = Array.isArray(d.lista)
      ? d.lista.slice(0, 200).map((x: any) => ({ nombre: String(x?.nombre ?? 'profesional'), instagram: x?.instagram ?? null }))
      : [];
    const presupuesto = d.budget_max ? `${d.budget_min ? `${d.budget_min} a ` : 'hasta '}${d.budget_max} €` : '';
    return {
      subject: `${n ? `Avisados ${n}` : 'Sin nadie avisado'} · Oferta nueva: ${esc(d.roles ?? 'profesionales')}${d.city ? ` en ${esc(d.city)}` : ''} · ${esc(fechas)}`,
      to: ADMIN,
      html: base(`
        <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.2);border-radius:8px;padding:16px;margin-bottom:20px">
          <p style="margin:0 0 4px">${badge('Oferta nueva')}</p>
          <p style="font-size:18px;font-weight:900;margin:6px 0 0">${esc(d.client_name ?? 'Un organizador')} busca ${esc(d.roles ?? 'profesionales')}</p>
        </div>
        <p style="font-size:15px;font-weight:700;margin:0 0 16px;color:${n ? '#0A0908' : '#B42318'}">${
          n ? `Se ha avisado a ${n} profesional(es). Si en unas horas nadie se apunta, muévela tú.`
            : 'No se ha avisado a nadie: ningún profesional encaja. Búscale tú a alguien.'}</p>
        ${lista.length ? `<p style="font-size:14px;line-height:1.9;margin:-8px 0 16px">${listaAvisados(lista.map(x => x.nombre), lista.map(x => x.instagram))}</p>` : ''}
        ${rows([
          ['Tipo de evento', d.event_type ?? ''],
          ['Ciudad', d.city ?? ''],
          ['Fechas', fechas],
          ['Presupuesto', presupuesto],
          ['Descripción', d.description ?? ''],
        ])}
        ${btn('Ver ofertas en el panel →', 'https://xpeak.es/dashboard?view=flashbooking')}
      `, `Oferta nueva: ${esc(d.roles ?? 'profesionales')}`),
    };
  },

  // 3. Flash Booking — confirmación al solicitante
  flash_booking_confirm: (d) => ({
    // Las del particular llegan como "Solicitud particular: DJ" (18 oct 2026):
    // el asunto salía "Solicitud enviada a Solicitud particular: DJ".
    subject: ORGANIZA_NOMBRE === d.professional_name
      ? 'Hemos recibido tu solicitud ✓'
      : String(d.professional_name ?? '').startsWith('Solicitud particular: ')
      ? `Tu solicitud de ${esc(String(d.professional_name).slice(22))} está en marcha ✓`
      : `Solicitud enviada a ${esc(d.professional_name)} ✓`,
    to: d.requester_contact,
    html: base(`
      ${confirmSeal()}
      <h2 style="font-size:22px;font-weight:900;margin:0 0 8px;text-align:center;color:#0a0908">Solicitud enviada</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 24px;text-align:center">
        ${ORGANIZA_NOMBRE === d.professional_name
          ? 'Nuestro equipo ha recibido tu solicitud y te escribe en breve para entender qué necesitas y contarte el precio antes de empezar. No hay ningún cobro hasta que lo aceptes.'
          : String(d.professional_name ?? '').startsWith('Solicitud particular: ')
          // 25 nov 2026: el equipo se implica en cada solicitud, sin prometer cobertura.
          ? 'Hemos recibido tu solicitud. Además de enviarla a los profesionales de XPEAK que encajan, nuestro equipo te ayuda a encontrar profesionales disponibles para tu fecha. Cuando alguien pueda cubrirla, te lo contamos por aquí.'
          : `<strong style="color:#D4AF37">${esc(d.professional_name)}</strong> ha recibido tu solicitud y se pondrá en contacto contigo en breve.`}
      </p>
      <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.2);border-radius:10px;padding:18px;margin:0 0 20px;box-shadow:0 6px 16px rgba(212,175,55,0.14)">
        ${rows([
          ...(ORGANIZA_NOMBRE === d.professional_name ? [] : [['Profesional', d.professional_name] as [string, string]]),
          ['Evento', d.event_date],
          ['Lugar', d.event_location],
        ])}
      </div>
      ${d.cancelar_t ? `<p style="color:#6B7280;font-size:12px;line-height:1.6;text-align:center;margin:18px 0 0">¿Han cambiado los planes? Avísanos y los profesionales no te esperan.</p>
      <p style="text-align:center;margin:18px 0 6px"><a href="${esc(`https://xpeak.es/responder?r=resuelto&t=${encodeURIComponent(String(d.cancelar_t))}`)}" style="display:inline-block;border:1px solid #d1d5db;border-radius:8px;padding:9px 18px;font-size:13px;font-weight:700;color:#4b5563;text-decoration:none">Cancelar mi solicitud</a></p>` : ''}
      <p style="color:#6B7280;font-size:12px;margin-top:20px;text-align:center">
        Si tienes dudas, escríbenos a <a href="mailto:info@xpeak.es" style="color:#D4AF37">info@xpeak.es</a>
      </p>`),
  }),

  // 4. Empresario registrado — aviso admin
  empresario_registered: (d) => ({
    subject: `Nuevo empresario registrado: ${esc(d.name)}`,
    to: ADMIN,
    html: base(`
      <div style="background:rgba(10,9,8,0.03);border:1px solid rgba(10,9,8,0.06);border-radius:8px;padding:16px;margin-bottom:20px;box-shadow:0 4px 14px rgba(10,9,8,0.08)">
        <p style="margin:0 0 4px">${badge('Nuevo Empresario', '#8E8EA0')}</p>
        <p style="font-size:18px;font-weight:900;margin:6px 0 0">${esc(d.name)}</p>
      </div>
      ${rows([
        ['Email', d.email],
        ['Nombre', d.name],
        ['Fecha registro', new Date().toLocaleDateString('es-ES')],
      ])}
      ${btn('Ver en panel admin →', 'https://xpeak.es/dashboard?view=admin')}`),
  }),

  // 4-bis. Profesional — aviso al admin de cada alta nueva.
  // Existia empresario_registered pero no su equivalente para profesionales,
  // asi que un alta con datos raros podia pasar dias sin que nadie la viera:
  // el 2 sep 2026 una cantante se registro con rol 'rookie' y zona Benidorm y
  // quedo invisible en el directorio hasta que se detecto por casualidad.
  // Incluye rol y zona precisamente para poder revisarlo el mismo dia.
  profesional_registered: (d) => ({
    subject: `Nuevo profesional: ${esc(d.name)} (${esc(rolLegible(d.role))}, ${esc(d.zone)})`,
    to: ADMIN,
    html: base(`
      <div style="background:rgba(10,9,8,0.03);border:1px solid rgba(10,9,8,0.06);border-radius:8px;padding:16px;margin-bottom:20px;box-shadow:0 4px 14px rgba(10,9,8,0.08)">
        <p style="margin:0 0 4px">${badge('Nuevo Profesional', '#D4AF37')}</p>
        <p style="font-size:18px;font-weight:900;margin:6px 0 0">${esc(d.name)}</p>
      </div>
      ${rows([
        ['Email', d.email],
        ['Rol', d.role],
        ['Zona', d.zone],
        ['Fecha registro', new Date().toLocaleDateString('es-ES')],
      ])}
      <p style="font-size:13px;color:#6b6b6b;margin:18px 0 0">
        Revisa que el rol y la zona sean correctos: un rol equivocado deja el
        perfil fuera del directorio donde la gente lo busca.
      </p>
      ${btn('Ver en panel admin →', 'https://xpeak.es/dashboard?view=admin')}`),
  }),

  // Resumen diario de altas para el admin (sustituye a empresario_registered y
  // profesional_registered sueltos). Solo con clave de servicio o secreto interno.
  admin_altas_resumen: (d) => ({
    subject: `Altas del día: ${Number(d.altas?.length ?? 0)}`,
    to: ADMIN,
    html: base(`
      <p style="font-size:18px;font-weight:900;margin:0 0 14px">${Number(d.altas?.length ?? 0)} altas en las últimas 24 horas</p>
      ${(d.altas ?? []).map((a: { name: string; email: string; role: string; zone: string }) => rows([
        ['Nombre', a.name],
        ['Email', a.email],
        ['Rol', rolLegible(a.role)],
        ['Zona', a.zone || 'Sin zona'],
      ])).join('<div style="height:14px"></div>')}
      <p style="font-size:13px;color:#6b6b6b;margin:18px 0 0">
        Revisa que el rol y la zona sean correctos: un rol equivocado deja el
        perfil fuera del directorio donde la gente lo busca.
      </p>
      ${btn('Ver en panel admin →', 'https://xpeak.es/dashboard?view=admin')}`),
  }),

  // Aviso a un profesional de que su ficha ya esta publicada.
  // Se enmarca como fin del proceso de validacion, nunca como fallo nuestro:
  // admitir un error resta credibilidad, una validacion suma profesionalidad.
  // Se firma como XPEAK, sin nombre propio, y sin invitar a reportar problemas.
  perfil_visible_disculpa: (d) => ({
    subject: 'Tu perfil ya está activo en XPEAK',
    to: d.email,
    html: base(`
      <p style="font-size:15px;line-height:1.6;margin:0 0 14px">Hola ${esc(d.name)},</p>
      <p style="font-size:15px;line-height:1.6;margin:0 0 14px">
        Ya hemos terminado de validar tu ficha y está publicada. Apareces en el
        directorio y en las búsquedas de ${esc(d.city)}${d.city_ref ? ' y ' + esc(d.city_ref) : ''}.
      </p>
      <p style="font-size:15px;line-height:1.6;margin:0 0 14px">
        Si te animas a subir algún audio o vídeo cantando, es lo que más ayuda a
        que un local se decida.
      </p>
      <p style="font-size:15px;line-height:1.6;margin:0">Un saludo,<br>XPEAK</p>
      ${btn('Ver mi perfil →', 'https://xpeak.es/dashboard')}`),
  }),

  // 6. Cancelación de suscripción — aviso admin
  subscription_cancelled: (d) => ({
    subject: `Cancelación: ${esc(d.name)}: Plan ${esc(d.plan)}`,
    to: ADMIN,
    html: base(`
      <div style="background:rgba(255,95,86,0.06);border:1px solid rgba(255,95,86,0.2);border-radius:8px;padding:16px;margin-bottom:20px;box-shadow:0 6px 16px rgba(255,95,86,0.18)">
        <p style="margin:0 0 4px">${badge('Cancelación', '#ff5f56')}</p>
        <p style="font-size:18px;font-weight:900;margin:6px 0 0">${esc(d.name)} · ${esc(d.plan)}</p>
      </div>
      ${rows([
        ['Email', d.email],
        ['Plan cancelado', d.plan],
        ['Motivo', d.reason || '—'],
        ['Comentario', d.comment || '—'],
      ])}`),
  }),

  // 7. Fan se suscribe — aviso al profesional (in-app por ahora, email futuro)
  fan_subscribed: (d) => ({
    subject: `Nuevo fan: ${esc(d.fan_name)} se ha suscrito a tu perfil`,
    to: ADMIN, // hasta que haya email del profesional en DB
    html: base(`
      <h2 style="font-size:18px;font-weight:900;margin:0 0 10px;color:#0a0908">Nuevo suscriptor</h2>
      ${rows([
        ['Profesional', d.professional_name],
        ['Fan', d.fan_name],
      ])}`),
  }),

  // 8. Formulario de contacto
  contact_form: (d) => ({
    subject: `Contacto web: ${esc(d.subject ?? 'Sin asunto')}`,
    to: ADMIN,
    replyTo: d.email,
    html: base(`
      <div style="background:rgba(212,175,55,0.04);border:1px solid rgba(212,175,55,0.15);border-radius:8px;padding:16px;margin-bottom:20px;box-shadow:0 6px 16px rgba(212,175,55,0.14)">
        <p style="margin:0 0 4px">${badge('Formulario de contacto')}</p>
        <p style="font-size:18px;font-weight:900;margin:6px 0 0">${esc(d.subject ?? 'Mensaje de contacto')}</p>
      </div>
      ${rows([
        ['Nombre', d.name],
        ['Email', d.email],
        ['Teléfono', d.phone || '—'],
        ['Asunto', d.subject || '—'],
      ])}
      <div style="margin-top:16px;padding:14px;background:rgba(10,9,8,0.03);border-radius:8px">
        <p style="color:#6B7280;font-size:11px;margin:0 0 6px;text-transform:uppercase;letter-spacing:1px">Mensaje</p>
        <p style="font-size:14px;line-height:1.6;margin:0">${esc(d.message)}</p>
      </div>`),
  }),

  // 9. Solicitud de verificación sello dorado — aviso admin
  verification_request: (d) => ({
    subject: `Solicitud verificación: ${esc(d.name)}`,
    to: ADMIN,
    html: base(`
      <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.2);border-radius:8px;padding:16px;margin-bottom:20px;box-shadow:0 6px 16px rgba(212,175,55,0.16)">
        <p style="margin:0 0 4px">${badge('Verificación Sello Dorado')}</p>
        <p style="font-size:18px;font-weight:900;margin:6px 0 0">${esc(d.name)}</p>
      </div>
      ${rows([
        ['Email', d.email],
        ['Rol', d.role],
        ['Zona', d.zone || '—'],
      ])}
      ${btn('Revisar perfil en admin →', 'https://xpeak.es/dashboard?view=admin')}`),
  }),

  // 10. Feature request — confirmación al usuario
  feature_request: (d) => ({
    subject: `Sugerencia recibida | XPEAK`,
    to: d.email,
    html: base(`
      <h2 style="font-size:18px;font-weight:900;margin:0 0 10px">Gracias por tu sugerencia</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 16px">
        Hemos recibido tu propuesta: <strong style="color:#D4AF37">${esc(d.feature)}</strong>.<br>
        La analizaremos y si entra en el roadmap te avisaremos.
      </p>
      <p style="color:#6B7280;font-size:12px;text-align:center">
        XPEAK está en fase beta: tu feedback es fundamental.
      </p>`),
  }),

  // 9. Validación aprobada — profesional
  admin_approved: (d) => ({
    subject: `Perfil aprobado: Bienvenido a XPEAK, ${esc(d.name)}`,
    to: d.email,
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">¡Perfil aprobado!</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        Hola <strong style="color:#0a0908">${esc(d.name)}</strong>, tu perfil como <strong style="color:#D4AF37">${esc(rolLegible(d.role))}</strong> ha sido verificado y ya apareces en el directorio de XPEAK.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Completa tu bio, sube tu audio y activa tu disponibilidad para empezar a recibir contactos.
      </p>
      ${btn('Ir a mi perfil →', 'https://xpeak.es/dashboard')}
      <p style="color:#6B7280;font-size:12px;text-align:center">¿Dudas? Escríbenos a <a href="mailto:info@xpeak.es" style="color:#D4AF37">info@xpeak.es</a></p>`),
  }),

  // 10. Validación rookie
  admin_rookie: (d) => ({
    subject: `Acceso Rookie activado | XPEAK`,
    to: d.email,
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Bienvenido como Rookie</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        Hola <strong style="color:#0a0908">${esc(d.name)}</strong>, hemos activado tu acceso con categoría <strong style="color:#D4AF37">Rookie</strong>.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Completa tu perfil y sube contenido de calidad. Cuando tengas suficiente historial podrás solicitar la validación como Profesional.
      </p>
      ${btn('Completar mi perfil →', 'https://xpeak.es/dashboard')}
      <p style="color:#6B7280;font-size:12px;text-align:center">¿Dudas? Escríbenos a <a href="mailto:info@xpeak.es" style="color:#D4AF37">info@xpeak.es</a></p>`),
  }),

  // 11. Validación rechazada
  admin_rejected: (d) => ({
    subject: `Actualización sobre tu perfil XPEAK`,
    to: d.email,
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Sobre tu solicitud de validación</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        Hola <strong style="color:#0a0908">${esc(d.name)}</strong>, hemos revisado tu perfil y en este momento no cumple los criterios mínimos para aparecer en el directorio.
      </p>
      ${d.reason ? `<p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px"><strong>Motivo:</strong> ${esc(d.reason)}</p>` : ''}
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Puedes completar tu perfil con más información (audio, bio, zona) y volver a solicitar validación cuando esté listo.
      </p>
      ${btn('Mejorar mi perfil →', 'https://xpeak.es/dashboard')}
      <p style="color:#6B7280;font-size:12px;text-align:center">¿Tienes preguntas? Escríbenos a <a href="mailto:info@xpeak.es" style="color:#D4AF37">info@xpeak.es</a></p>`),
  }),

  // 11b. Foto de portada retirada por política de contacto (16 sep 2026):
  // la imagen incluía un teléfono visible, saltándose el contacto interno
  // que XPEAK garantiza a quien contrata. Tono: nunca "hemos detectado un
  // fallo tuyo", sino explicar la política y agradecer, sin admitir fallos.
  photo_policy_violation: (d) => ({
    subject: `Tu foto de perfil en XPEAK: acción necesaria`,
    to: d.email,
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Sobre tu foto de perfil</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        Hola <strong style="color:#0a0908">${esc(d.name)}</strong>, estamos encantados de contar contigo en XPEAK.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        Nuestras políticas no permiten que la foto de portada del perfil muestre datos de contacto (teléfono, redes, webs externas): todo el contacto entre profesionales y organizadores pasa por dentro de XPEAK, así queda protegido para ambas partes.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Hemos retirado temporalmente tu foto de portada. Puedes subir una nueva sin datos de contacto visibles en cualquier momento desde tu panel.
      </p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px">
        <tr>
          <td width="48%" style="background:rgba(239,68,68,0.06);border:1px solid rgba(239,68,68,0.25);border-radius:8px;padding:12px;vertical-align:top">
            <p style="margin:0 0 4px;font-size:12px;font-weight:900;color:#DC2626">✗ Evitar</p>
            <p style="margin:0;font-size:12px;color:#6b7280;line-height:1.5">Teléfono, WhatsApp, Instagram o web escritos sobre la foto</p>
          </td>
          <td width="4%"></td>
          <td width="48%" style="background:rgba(34,197,94,0.06);border:1px solid rgba(34,197,94,0.25);border-radius:8px;padding:12px;vertical-align:top">
            <p style="margin:0 0 4px;font-size:12px;font-weight:900;color:#16A34A">✓ Correcto</p>
            <p style="margin:0;font-size:12px;color:#6b7280;line-height:1.5">Tu foto o cartel, sin datos de contacto visibles</p>
          </td>
        </tr>
      </table>
      ${btn('Subir nueva foto →', 'https://xpeak.es/dashboard?view=settings')}
      <p style="color:#6B7280;font-size:12px;text-align:center">¿Dudas? Escríbenos a <a href="mailto:info@xpeak.es" style="color:#D4AF37">info@xpeak.es</a></p>`),
  }),

  // 11c. Datos de contacto difuminados en las fotos (12 oct 2026, Dj eloy):
  // a diferencia de photo_policy_violation la foto NO se retira, solo se tapa
  // el teléfono/email. Recuerda los Términos (apartado 12) y pide la bio.
  photo_contact_blurred: (d) => ({
    subject: `Tu perfil en XPEAK: hemos ajustado tus fotos`,
    to: d.email,
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Hemos ajustado tus fotos</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        Hola <strong style="color:#0a0908">${esc(d.name)}</strong>, gracias por unirte a XPEAK.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        Hemos revisado tu perfil y hemos difuminado ${esc(d.detalle ?? 'el teléfono y el correo que aparecían escritos en tu foto de perfil y en tu foto de portfolio. Tus fotos siguen publicadas, solo esa parte queda tapada')}.
      </p>
      ${d.restaurada ? `<p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        <strong style="color:#0a0908">Tu perfil vuelve a aparecer en el directorio de XPEAK</strong> y ya pueden encontrarte los organizadores.
      </p>` : ''}
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Nuestros <a href="https://xpeak.es/terminos" style="color:#D4AF37">Términos de uso</a> (apartado 12) no permiten que el perfil muestre datos de contacto directos: teléfono, WhatsApp, email, redes o webs externas. Todo el contacto entre profesionales y clientes pasa por dentro de XPEAK. Así cada solicitud queda registrada y protegida para ambas partes. Si vuelven a aparecer datos de contacto, tendríamos que retirar la foto.
      </p>
      ${d.bio_vacia === false ? btn('Ver mi perfil →', 'https://xpeak.es/dashboard') : `<div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.25);border-radius:8px;padding:14px 16px;margin:0 0 20px">
        <p style="margin:0 0 6px;font-size:14px;font-weight:900;color:#0a0908">Te falta un paso: tu bio está vacía.</p>
        <p style="margin:0 0 8px;font-size:13px;color:#4b5563;line-height:1.6">Es lo primero que leen los organizadores antes de escribirte. Con 3 o 4 líneas basta:</p>
        <ul style="margin:0;padding-left:18px;font-size:13px;color:#4b5563;line-height:1.7">
          <li>Qué eventos haces (bodas, comuniones, fiestas, verbenas…)</li>
          <li>Qué equipo de sonido e iluminación llevas</li>
          <li>Zona en la que trabajas${d.city ? ` (${esc(d.city)} y alrededores)` : ''}</li>
          <li>Estilos musicales que pinchas</li>
        </ul>
      </div>
      ${btn('Completar mi bio →', 'https://xpeak.es/dashboard?view=settings')}`}
      <p style="color:#6B7280;font-size:12px;text-align:center">¿Dudas? Escríbenos a <a href="mailto:info@xpeak.es" style="color:#D4AF37">info@xpeak.es</a></p>`),
  }),

  // Aviso al admin del filtro de contacto en imágenes (scan-image-contact, 15 oct
  // 2026). Solo con x-internal-secret/clave de servicio.
  admin_imagen_contacto: (d) => ({
    subject: d.modo === 'oculta' ? 'XPEAK: imagen retirada por datos de contacto' : 'XPEAK: imagen con datos de contacto (modo sombra)',
    to: d.email,
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Imagen con datos de contacto</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        ${d.modo === 'oculta'
          ? 'Se ha sustituido en público por un placeholder. El original está guardado en cuarentena y se puede restaurar.'
          : 'Modo sombra: la imagen sigue visible, solo se ha registrado.'}
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px"><strong style="color:#0a0908">Detectado:</strong> ${esc(d.tipos)}</p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px"><strong style="color:#0a0908">Texto:</strong> ${esc(d.texto)}</p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px"><strong style="color:#0a0908">Usuario:</strong> ${esc(d.owner_id ?? 'desconocido')}</p>
      ${btn('Ver la imagen →', String(d.url ?? 'https://xpeak.es'))}
      <p style="color:#6B7280;font-size:12px">Registro: image_contact_flags ${esc(d.flag_id ?? '')}</p>`),
  }),

  // 12. Flash Booking — aviso al profesional (nueva solicitud recibida)
  // Alta como organizador con pinta de DJ (13 oct 2026, Dj MONSTER): los
  // perfiles de empresario no salen en el directorio, así que si en realidad
  // quiere que le contraten nadie le encuentra. Solo con clave de servicio.
  organizador_es_dj: (d) => ({
    subject: `${esc(d.name)}, ¿te damos de alta como DJ en XPEAK?`,
    to: d.email,
    replyTo: 'info@xpeak.es',
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">¿Organizador o DJ?</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        Hola <strong style="color:#0a0908">${esc(d.name)}</strong>, bienvenido a XPEAK.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        Hemos visto que te has dado de alta como organizador de eventos. Si lo que buscas es que te contraten como DJ, responde a este correo y pasamos tu cuenta a perfil de DJ para que aparezcas en el directorio.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Si eres organizador, no tienes que hacer nada.
      </p>
      ${btn('Entrar en XPEAK →', 'https://xpeak.es/dashboard')}`),
  }),

  // Captación de locales medianos para Navidad (14 nov 2026). Correo
  // personalizado uno a uno a bares y pubs con email público; solo con clave
  // de servicio. Texto aprobado por Daniel el 14 nov.
  captacion_local_navidad: (d) => {
    const enlace = 'https://xpeak.es/auth?mode=register&role=empresario&utm_source=email&utm_medium=directo&utm_campaign=navidad_salas';
    const p = (t: string, mb = 12) => `<p style="color:#4b5563;font-size:15px;line-height:1.7;margin:0 0 ${mb}px">${t}</p>`;
    return {
      subject: `${esc(d.name)}, ¿abrís en Nochevieja o en las fiestas de Navidad?`,
      to: d.email,
      replyTo: 'info@xpeak.es',
      html: base(`
      ${p(`Hola, equipo de <strong style="color:#0a0908">${esc(d.name)}</strong>:`)}
      ${p('Si este año vais a montar algo en Navidad (Nochevieja, Reyes, una noche especial o las cenas de empresa que os pidan), un DJ cambia el ambiente y la caja de la noche.')}
      ${p('En XPEAK publicáis la fecha, el horario y el estilo de música que buscáis, y os escriben DJs de Madrid disponibles esa noche. Veis su ficha, sus sesiones y sus reseñas, habláis con ellos dentro de la web y elegís vosotros.')}
      ${p('Para el local no tiene ningún coste: ni por publicar ni por contratar a través de XPEAK. El precio de la actuación lo acordáis directamente con el DJ.')}
      ${p('Publicar vuestra fecha lleva un par de minutos:', 18)}
      ${btn('Publicar mi fecha →', enlace)}
      ${p('Si preferís que lo publiquemos nosotros por vosotros, contestad a este correo con la fecha y lo que buscáis.', 18)}
      ${p('Un saludo,<br><strong style="color:#0a0908">Equipo XPEAK</strong>', 18)}
      <p style="color:#9ca3af;font-size:12px;line-height:1.6;margin:0">Os escribimos porque vuestro local aparece como bar con música en Google. Si no queréis recibir más correos de XPEAK, contestad con la palabra BAJA y no volveremos a escribiros.</p>`),
    };
  },

  // Cuenta confirmada pero la persona no consigue entrar (6 nov 2026, Agüero
  // Magic: contraseña mal escrita y alta repetida). Pasos numerados y un botón
  // que abre "poner contraseña nueva" con el correo ya escrito. Solo con clave
  // de servicio, uno a uno.
  cuenta_activada_acceso: (d) => {
    const enlace = `https://xpeak.es/auth?mode=login&olvide=1&e=${encodeURIComponent(String(d.email ?? ''))}`;
    const paso = (n: number, texto: string) => `
      <tr>
        <td style="vertical-align:top;padding:0 12px 16px 0;width:38px">
          <div style="width:32px;height:32px;border-radius:16px;background:#D4AF37;color:#0a0908;font-weight:900;font-size:16px;line-height:32px;text-align:center">${n}</div>
        </td>
        <td style="vertical-align:top;padding:5px 0 16px 0;color:#1f2937;font-size:16px;line-height:1.5">${texto}</td>
      </tr>`;
    return {
      subject: `${esc(d.name)}, tu cuenta de XPEAK está lista`,
      to: d.email,
      replyTo: 'info@xpeak.es',
      html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Tu cuenta está lista</h2>
      <p style="color:#4b5563;font-size:16px;line-height:1.6;margin:0 0 18px">
        Hola <strong style="color:#0a0908">${esc(d.name)}</strong>, solo te falta poner tu contraseña para entrar. No crees la cuenta otra vez.
      </p>
      <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 6px">
        ${paso(1, 'Pulsa el botón de abajo.')}
        ${paso(2, 'Pulsa <strong>"Enviar enlace"</strong>.')}
        ${paso(3, 'Te llega otro correo de XPEAK (mira en spam). Pulsa su enlace, elige tu contraseña y ya estás dentro.')}
      </table>
      ${btn('Poner mi contraseña →', enlace)}
      <p style="color:#6B7280;font-size:13px;line-height:1.6;margin:16px 0 0">
        Hazlo todo desde el mismo móvil.
      </p>`),
    };
  },

  // Respuesta a una empresa de limpieza que pidió información por Instagram
  // (4 nov 2026, Limpiezas Rue). Solo con clave de servicio, uno a uno.
  captacion_limpieza: (d) => ({
    subject: 'Información de XPEAK para vuestra empresa de limpieza',
    to: d.email,
    replyTo: 'info@xpeak.es',
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Información de XPEAK</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 10px">Hola,</p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 10px">
        Os escribimos desde XPEAK, tal y como nos pedíais por Instagram.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 10px">
        XPEAK es un directorio de profesionales para eventos en España. Estamos creando la plataforma para dar visibilidad a servicios como el vuestro, y ya somos muchos los profesionales que estamos dentro. Las empresas de limpieza tienen su propio perfil, donde muestran sus servicios y su zona de trabajo, y organizadores y locales pueden encontraros y pediros presupuesto. XPEAK no cobra comisiones por los trabajos que consigáis.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Podéis echar un vistazo sin registraros. Si os convence, el alta lleva un par de minutos, y si tenéis cualquier problema os ayudamos.
      </p>
      ${btn('Ver XPEAK →', 'https://xpeak.es')}
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:20px 0 0">Un saludo,<br>El equipo de XPEAK</p>`),
  }),

  // Respuesta a una empresa de catering que pidió información por correo desde
  // Instagram (4 nov 2026, Lakook). Solo con clave de servicio, uno a uno.
  captacion_catering: (d) => ({
    subject: 'Información de XPEAK para vuestro catering',
    to: d.email,
    replyTo: 'info@xpeak.es',
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Información de XPEAK</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 10px">Hola,</p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 10px">
        Os escribimos desde XPEAK, tal y como nos pedíais por Instagram.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 10px">
        XPEAK es un directorio de profesionales para eventos en España. Estamos creando la plataforma para dar visibilidad a servicios como el vuestro. Las empresas de catering tienen su propio perfil, con su cocina, su carta, su zona de trabajo y sus fotos, y organizadores y locales pueden encontraros y pediros presupuesto.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Podéis echar un vistazo sin registraros. Si os convence, el alta lleva un par de minutos, y si tenéis cualquier problema os ayudamos.
      </p>
      ${btn('Ver XPEAK →', 'https://xpeak.es')}
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:20px 0 0">Un saludo,<br>El equipo de XPEAK</p>`),
  }),

  // Captación en frío de caterings de la Costa del Sol (1 dic 2026). Gancho real:
  // solicitud de catering para una boda en Casares (16 may 2027, 30-80 pers.)
  // que solo pudo ir a caterings lejanos. Lleva el Instagram de XPEAK. Solo con
  // clave de servicio, uno a uno. d.name = nombre comercial del catering.
  captacion_catering_costa: (d) => {
    const enlace = 'https://xpeak.es/auth?mode=register&role=profesional&utm_source=email&utm_medium=directo&utm_campaign=catering_costa_sol';
    const p = (t: string, mb = 12) => `<p style="color:#4b5563;font-size:15px;line-height:1.7;margin:0 0 ${mb}px">${t}</p>`;
    return {
      subject: `${esc(d.name)}, buscan catering para una boda en Casares`,
      to: d.email,
      replyTo: 'info@xpeak.es',
      html: base(`
      ${p(`Hola, equipo de <strong style="color:#0a0908">${esc(d.name)}</strong>:`)}
      ${p('Os escribimos desde XPEAK, la plataforma donde particulares, organizadores y locales encuentran profesionales para sus eventos en España.')}
      ${p('Nos ha llegado una solicitud de catering para una <strong style="color:#0a0908">boda en Casares (Málaga) el 16 de mayo de 2027</strong>, de 30 a 80 invitados, y queremos que la atienda alguien de la zona.')}
      ${p('En XPEAK cada catering tiene su ficha, con su cocina, sus menús, sus fotos y su zona de trabajo. Las solicitudes de vuestra zona os llegan directamente y habláis con el cliente dentro de la web. No cobramos comisión por los eventos que cerréis.')}
      ${p('Si os dais de alta, os hacemos llegar esta solicitud. El alta lleva un par de minutos:', 18)}
      ${btn('Crear la ficha de mi catering →', enlace)}
      <div style="height:22px"></div>
      ${p(`Podéis ver lo que hacemos en nuestro Instagram: <a href="https://www.instagram.com/xpeaksite" style="color:#B8962E;font-weight:700;text-decoration:none">@xpeaksite</a>`, 18)}
      ${p('Un saludo,<br><strong style="color:#0a0908">Equipo XPEAK</strong>', 18)}
      <p style="color:#9ca3af;font-size:12px;line-height:1.6;margin:0">Os escribimos porque vuestro catering aparece en directorios de bodas de la Costa del Sol. Si no queréis recibir más correos de XPEAK, contestad con la palabra BAJA y no volveremos a escribiros.</p>`),
    };
  },

  // Recordatorio del Concurso DJ (28 oct 2026) a los DJs que aún no han subido
  // sesión. Tres variantes según lo que les falte para poder inscribirse, porque
  // las bases piden residir en la Comunidad de Madrid y tener foto y bio:
  //   d.variante = 'completo' (solo falta pegar el enlace) | 'falta_perfil'
  //   (foto/bio) | 'sin_ciudad' (no han indicado ciudad). d.falta = "una foto".
  // Plazo según las bases: hasta el 2 de noviembre a las 23:59, hora de Madrid.
  // Solo con clave de servicio, uno a uno. No promete fechas ni detalles de los
  // próximos concursos porque aún no están definidos.
  concurso_recordatorio: (d) => {
    const v = d.variante === 'falta_perfil' || d.variante === 'sin_ciudad' ? d.variante : 'completo';
    const falta = esc(d.falta ?? 'foto y bio');
    return {
      subject: `${esc(d.name)}, hasta el 2 de noviembre para entrar en el Concurso DJ XPEAK Madrid`,
      to: d.email,
      replyTo: 'info@xpeak.es',
      html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Aún estás a tiempo</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        Hola <strong style="color:#0a0908">${esc(d.name)}</strong>. El Concurso DJ XPEAK Madrid cierra el <strong style="color:#0a0908">2 de noviembre a las 23:59</strong> (hora de Madrid) y todavía no has subido tu sesión. Estás a tiempo de participar y optar a unos <strong style="color:#0a0908">Pioneer DJ HDJ-X5</strong>.
      </p>
      <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.25);border-radius:8px;padding:16px 18px;margin:16px 0">
        <p style="margin:0 0 6px;font-size:14px;font-weight:900;color:#0a0908">Cómo funciona</p>
        <ul style="margin:0;padding-left:18px;font-size:13px;color:#4b5563;line-height:1.8">
          <li>Pegas el enlace de una sesión tuya de SoundCloud, de 30 a 80 minutos.</li>
          <li>Hasta el 2 de noviembre, cualquier usuario de XPEAK puede votar con un me gusta.</li>
          <li>Las 3 sesiones con más me gusta pasan a la final y un jurado elige al ganador el 9 de noviembre.</li>
        </ul>
      </div>
      ${v === 'completo'
        ? `<p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">Tu perfil ya está listo: solo te falta pegar el enlace de tu sesión.</p>
           ${btn('Inscribirme ahora →', 'https://xpeak.es/concurso-dj-madrid#inscripcion')}`
        : v === 'falta_perfil'
        ? `<p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">Para inscribirte, tu perfil necesita ${falta}. Así el público y el jurado saben quién hay detrás de cada sesión. Son un par de minutos, y después vuelves al concurso a pegar tu enlace.</p>
           ${btn('Completar mi perfil y entrar →', 'https://xpeak.es/concurso-dj-madrid#inscripcion')}`
        : `<p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">El concurso es para DJs de la Comunidad de Madrid. Si vives allí, indica tu ciudad en tu perfil${d.falta ? ` y añade ${falta}` : ''}, y ya podrás inscribirte.</p>
           ${btn('Completar mi perfil y entrar →', 'https://xpeak.es/concurso-dj-madrid#inscripcion')}`}
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:20px 0 0">
        Este es el primer concurso de XPEAK. Vendrán más y te avisaremos por aquí.
      </p>
      <p style="color:#6B7280;font-size:12px;text-align:center;margin-top:18px"><a href="https://xpeak.es/concurso-dj-madrid#bases" style="color:#D4AF37">Leer las bases completas</a></p>`),
    };
  },

  // Recordatorio puntual (28 oct 2026) a quien se registró con email y contraseña
  // y no ha confirmado el correo: sin confirmar no puede entrar. Solo con clave de
  // servicio, uno a uno. No cita nada de lo que miró en la web.
  confirmar_email_recordatorio: (d) => ({
    subject: `${esc(d.name)}, un último paso para activar tu cuenta de XPEAK`,
    to: d.email,
    replyTo: 'info@xpeak.es',
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Falta confirmar tu email</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        Hola <strong style="color:#0a0908">${esc(d.name)}</strong>, te has registrado en XPEAK y solo falta un paso: confirmar tu email con el enlace que te hemos enviado a esta misma dirección. Si no lo ves, mira en spam o en promociones.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        <strong style="color:#0a0908">Sin confirmarlo no podrás entrar.</strong> Cuando lo hagas, podrás publicar tu solicitud y los profesionales de XPEAK te responderán.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        ¿No lo encuentras? Responde a este correo y te ayudamos.
      </p>
      ${btn('Entrar en XPEAK →', 'https://xpeak.es/auth')}`),
  }),

  // Particular (18 oct 2026): antes de repartir su solicitud tiene que pulsar
  // este botón, así no llegan pruebas ni emails falsos a los profesionales.
  // Solo con clave de servicio y solo con enlaces a xpeak.es.
  particular_confirmar: (d) => ({
    // neutro (31 dic 2026): a quien está de baja, sin nada de lo escrito en el formulario,
    // que puede haberlo rellenado otra persona con su correo.
    subject: d.neutro ? 'Confirma tu solicitud en XPEAK' : d.profesional
      ? `${esc(d.name)}, confirma tu solicitud a ${esc(d.profesional)}`
      : `${esc(d.name)}, confirma tu solicitud de ${esc(d.oficio ?? 'profesional')}`,
    to: d.email,
    replyTo: 'info@xpeak.es',
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Confirma y se la mandamos</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 10px">
        ${d.neutro ? `Alguien ha pedido un profesional en XPEAK con este correo para el <strong style="color:#0a0908">${esc(d.fecha ?? '')}</strong>.` : `Hola <strong style="color:#0a0908">${esc(d.name)}</strong>, has pedido <strong style="color:#0a0908">${esc(d.oficio ?? '')}</strong>${d.profesional ? ` a <strong style="color:#0a0908">${esc(d.profesional)}</strong>` : ''} para el <strong style="color:#0a0908">${esc(d.fecha ?? '')}</strong> en <strong style="color:#0a0908">${esc(d.ciudad ?? '')}</strong>.`}
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        ${d.profesional
          // Solicitud directa desde su perfil (10 dic 2026): solo le llega a esa persona.
          ? `Pulsa el botón y se la enviamos solo a ${esc(d.profesional)}. Te contestará por el chat de XPEAK y te avisamos por correo.`
          : 'Pulsa el botón y se la enviamos a los profesionales. Cuando uno diga que sí, te escribimos para que habléis por el chat de XPEAK.'}
      </p>
      ${String(d.url ?? '').startsWith('https://xpeak.es/') ? btn('Confirmar y enviar →', String(d.url)) : ''}
      <p style="color:#6B7280;font-size:13px;line-height:1.6;margin:20px 0 0;text-align:center">
        El botón vale 48 horas. Si no has sido tú, ignora este correo.
      </p>`, 'Pulsa el botón para enviar tu solicitud'),
  }),

  // Solicitud directa de un particular sin cuenta desde el perfil o el directorio
  // (10 dic 2026): le llega solo a este profesional, como primer mensaje del chat.
  // Solo la manda particular-solicitud con la clave de servicio.
  particular_directa: (d) => ({
    subject: `${esc(d.name)} te pide presupuesto desde tu perfil${d.fecha ? `: ${esc(d.fecha)}` : ''}`,
    to: d.email,
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">${esc(d.name)} te ha escrito</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 16px">
        Ha entrado en tu perfil de XPEAK y te pide presupuesto <strong style="color:#0a0908">solo a ti</strong>. Te espera en el chat.
      </p>
      <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.2);border-radius:10px;padding:16px;margin:0 0 20px">
        ${rows([
          ['Busca', d.oficio],
          ['Evento', d.evento],
          ['Fecha', d.fecha || 'Por confirmar'],
          ['Lugar', d.lugar || 'Por confirmar'],
          ...(d.personas ? [['Personas', d.personas] as [string, string]] : []),
          ...(d.horario ? [['Horario', d.horario] as [string, string]] : []),
          ...(d.musica ? [['Música', d.musica] as [string, string]] : []),
        ])}
      </div>
      ${btn('Contestar por el chat →', enlaceSeguro(d.action_url, 'https://xpeak.es/dashboard?view=messages'))}
      <p style="color:#6B7280;font-size:13px;line-height:1.6;text-align:center;margin:0">
        Aunque no puedas ese día, contéstale: le ayuda a buscar a otro.
      </p>`, `${String(d.name ?? '')} te pide presupuesto`),
  }),

  // Particular con solicitud sin datos (17 oct 2026, Kesia, food truck): le
  // pedimos fecha, zona, personas y tipo de comida para que los profesionales
  // puedan contestar. Solo con clave de servicio.
  // 20 oct 2026: un DJ se registró y usó el formulario de particular con su propio
  // correo (caso DJ DERRE). Se le explica cómo publicar su solicitud como organizador.
  organizador_publicar_solicitud: (d) => ({
    subject: `${esc(d.name)}, así publicas tu solicitud de ${esc(d.oficio ?? 'DJ')} en XPEAK`,
    to: d.email,
    replyTo: 'info@xpeak.es',
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Publica tu solicitud en 2 minutos</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 10px">
        Hola <strong style="color:#0a0908">${esc(d.name)}</strong>, hemos visto que entraste en XPEAK con una cuenta de ${esc(d.rol_actual ?? 'profesional')} y que pediste un ${esc(d.oficio ?? 'DJ')}${d.fecha ? ` para el ${esc(d.fecha)}` : ''}${d.ciudad ? ` en ${esc(d.ciudad)}` : ''}. Para que te lleguen respuestas, lo mejor es publicarlo desde un perfil de organizador:
      </p>
      <ol style="color:#4b5563;font-size:14px;line-height:1.9;margin:0 0 10px;padding-left:20px">
        <li>Entra en <strong>Ajustes</strong> y pulsa <strong>Añadir perfil</strong>.</li>
        <li>Elige <strong>Empresa / Sala</strong>. Puedes tener los dos perfiles, el tuyo y el de organizador.</li>
        <li>Publica tu oferta con <strong>Flash Booking</strong>: fecha, lugar, horario, estilo de música y presupuesto. La reciben los profesionales de la zona.</li>
      </ol>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Si prefieres, responde a este correo con esos datos y la publicamos nosotros.
      </p>
      ${btn('Añadir mi perfil de organizador →', 'https://xpeak.es/dashboard?view=settings')}`),
  }),

  particular_aclarar_solicitud: (d) => ({
    subject: `${esc(d.name)}, cuéntanos un poco más de tu ${esc(d.oficio ?? 'evento')}`,
    to: d.email,
    replyTo: 'info@xpeak.es',
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Un par de datos y listo</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 10px">
        Hola <strong style="color:#0a0908">${esc(d.name)}</strong>, ${d.n_profesionales ? `hemos pasado tu solicitud a ${esc(d.n_profesionales)} profesionales, pero les falta` : 'hemos recibido tu solicitud, pero nos falta'} información para poder contestarte con un precio. Con estos datos pueden hacerlo hoy mismo:
      </p>
      <ul style="color:#4b5563;font-size:14px;line-height:1.9;margin:0 0 10px;padding-left:20px">
        <li>Fecha del evento</li>
        <li>Ciudad o zona</li>
        <li>Número aproximado de personas</li>
        <li>${esc(d.ultimo_dato ?? 'Qué necesitas exactamente')}</li>
      </ul>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        Responde a este correo con eso, aunque sea en una línea, y se lo pasamos a los profesionales.
      </p>`),
  }),

  // 30 oct 2026: particular que eligió "Varios / no lo sé" (caso Patricia). Ya
  // dio fecha, lugar y personas: solo falta qué quiere, así que se le proponen
  // opciones según el tipo de evento. Solo con la clave de servicio.
  particular_que_necesitas: (d) => ({
    subject: `${esc(d.name)}, ¿qué te gustaría para tu ${esc(d.tipo_evento ?? 'evento')}?`,
    to: d.email,
    replyTo: 'info@xpeak.es',
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Te ayudamos a elegir</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 10px">
        Hola <strong style="color:#0a0908">${esc(d.name)}</strong>, hemos recibido tu solicitud: ${esc(d.resumen)}. Para pasársela a los profesionales adecuados solo nos falta saber qué te gustaría tener. Lo que más se pide para un ${esc(d.tipo_evento ?? 'evento')} así:
      </p>
      <ul style="color:#4b5563;font-size:14px;line-height:1.9;margin:0 0 10px;padding-left:20px">
        ${(d.opciones as string[]).map((o) => `<li>${esc(o)}</li>`).join('')}
      </ul>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        Responde a este correo con lo que te encaje, aunque sea en una línea, y hoy mismo se lo pasamos a profesionales de tu zona para que te den precio.
      </p>`),
  }),

  // 30 oct 2026: mensaje suelto de XPEAK a un particular (caso Patricia, que
  // contestó al correo de aclaración). Plantilla genérica para no crear una por
  // caso: asunto, título y párrafos vienen en `data`. Solo con la clave de
  // servicio (no está en PUBLIC/LOGGED/ADMIN_TYPES); siempre sale como XPEAK.
  particular_mensaje: (d) => ({
    subject: esc(d.asunto ?? 'Tu solicitud en XPEAK'),
    to: d.email,
    replyTo: 'info@xpeak.es',
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">${esc(d.titulo ?? 'Tu solicitud')}</h2>
      ${(Array.isArray(d.parrafos) ? d.parrafos as string[] : []).map((p) =>
        `<p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 10px">${esc(p)}</p>`).join('')}
      ${d.action_url ? btn(String(d.boton ?? 'Entrar a mis conversaciones →'), enlaceSeguro(d.action_url, 'https://xpeak.es')) : ''}
      ${(Array.isArray(d.botones) ? d.botones as { texto?: unknown; url?: unknown }[] : []).slice(0, 3).map((b) =>
        btn(String(b?.texto ?? 'Abrir →').slice(0, 80), enlaceSeguro(b?.url, 'https://xpeak.es'))).join('')}`),
  }),

  // 8 dic 2026: aviso único de la campaña del 15 dic a perfiles sin terminar. Dos variantes:
  // A = sin oficio elegido (texto neutro: puede venir a contratar o a ofrecerse),
  // B = con oficio pero sin foto o bio. La cifra (clientes de las últimas 10 semanas,
  // sin pruebas) llega en `data.clientes`: no se escribe a mano aquí. Solo con la clave
  // de servicio (no está en PUBLIC/LOGGED/ADMIN_TYPES); siempre sale como XPEAK, uno a uno.
  campana_15dic: (d) => {
    const esB = d.variante === 'B';
    const n = Number(d.clientes);
    const pasos = esB
      ? ['Sube una foto tuya, clara y de cerca', 'Confirma tu ciudad', 'Escribe una frase sobre ti: sube tu posición en el directorio']
      : ['Elige cómo quieres usar XPEAK: buscar profesionales u ofrecer tus servicios', 'Añade tu ciudad', 'Si ofreces servicios, sube una foto'];
    const paso = (i: number, t: string) => `
      <tr>
        <td width="44" valign="top" style="padding:0 0 14px">
          <div style="width:30px;height:30px;line-height:30px;text-align:center;border-radius:50%;background:linear-gradient(135deg,#E0BC4B,#B8941E);color:#0a0908;font-weight:800;font-size:14px;box-shadow:0 4px 10px rgba(184,148,30,0.35)">${i}</div>
        </td>
        <td valign="top" style="padding:4px 0 14px;color:#374151;font-size:15px;line-height:1.5">${esc(t)}</td>
      </tr>`;
    const saludo = esc(d.name ? `Hola ${d.name},` : 'Hola,');
    const titulo = esB ? 'Tu ficha, lista antes del 15' : 'Termina tu cuenta antes del 15';
    return {
      subject: esB ? 'Tu ficha de XPEAK, lista antes del 15' : 'Termina tu cuenta de XPEAK',
      to: d.email,
      replyTo: 'info@xpeak.es',
      html: base(`
        <div style="background:linear-gradient(135deg,#0a0908 0%,#2a2108 100%);border-radius:14px;padding:28px 24px;text-align:center;box-shadow:0 2px 4px rgba(10,9,8,0.12),0 14px 30px rgba(10,9,8,0.28)">
          <span style="display:inline-block;background:rgba(212,175,55,0.16);border:1px solid rgba(212,175,55,0.5);border-radius:99px;padding:4px 14px;font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#F3D77A">15 de diciembre</span>
          <h2 style="font-size:26px;line-height:1.2;font-weight:900;margin:14px 0 6px;color:#FFFFFF">${esc(titulo)}</h2>
          <p style="margin:0;font-size:14px;line-height:1.6;color:#E8DFC2">Ese día empezamos a anunciar XPEAK para que lleguen muchos más clientes.</p>
        </div>
        <p style="color:#4b5563;font-size:15px;line-height:1.7;margin:24px 0 16px">${saludo}</p>
        ${Number.isFinite(n) && n > 0 ? `
        <div style="background:#FBF3DD;border:1px solid rgba(212,175,55,0.45);border-radius:14px;padding:18px 20px;margin:0 0 22px;box-shadow:0 1px 2px rgba(122,98,22,0.1),0 10px 24px rgba(122,98,22,0.16)">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>
            <td width="74" valign="middle" style="font-size:50px;line-height:1;font-weight:900;color:#8B6A00">${esc(n)}</td>
            <td valign="middle" style="color:#3a2c06;font-size:14px;line-height:1.55">personas han pedido un profesional en XPEAK en las últimas 10 semanas. <strong>Todas recibieron respuesta de al menos uno.</strong></td>
          </tr></table>
        </div>` : ''}
        <p style="color:#4b5563;font-size:15px;line-height:1.7;margin:0 0 18px">${esB
          ? 'Para salir en el directorio hace falta una foto y tu ciudad. Está a tres pasos:'
          : 'Tu cuenta todavía no tiene el último paso. Te lleva dos minutos:'}</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 6px">
          ${pasos.map((t, i) => paso(i + 1, t)).join('')}
        </table>
        ${btn(esB ? 'Completar mi ficha' : 'Terminar mi cuenta', enlaceSeguro(d.action_url, 'https://xpeak.es/dashboard'))}`,
      esB ? 'Con foto y ciudad sales en el directorio. El 15 empezamos a anunciar XPEAK.' : 'Elige cómo quieres usar XPEAK. El 15 empezamos a anunciar XPEAK.'),
    };
  },

  // 25 oct 2026: particular que pidió profesional, le contestaron por el chat
  // y nunca abrió los mensajes; la fecha ya pasó (caso DJ DERRE: 2 DJs le
  // escribieron en menos de un día). Es para que vuelva la próxima vez. Solo
  // con la clave de servicio (no está en PUBLIC/LOGGED/ADMIN_TYPES).
  particular_respuestas_sin_leer: (d) => ({
    subject: `${esc(d.name)}, tu solicitud de ${esc(d.oficio ?? 'profesional')} tuvo respuesta`,
    to: d.email,
    replyTo: 'info@xpeak.es',
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Tu solicitud tuvo respuesta</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 10px">
        Hola <strong style="color:#0a0908">${esc(d.name)}</strong>, cuando pediste ${esc(d.detalle_solicitud ?? 'un profesional')}, <strong style="color:#0a0908">${esc(d.n_respuestas)} ${esc(d.plural ?? 'profesionales')} te contestaron</strong> por el chat de XPEAK, el primero en menos de un día.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        La próxima vez que necesites cubrir una fecha, pídelo desde XPEAK y revisa tus mensajes: las respuestas llegan rápido.
      </p>
      ${btn('Ver los mensajes →', 'https://xpeak.es/dashboard?view=messages')}`),
  }),

  // Concurso DJ XPEAK Madrid (17 oct 2026): al DJ cuya sesión de SoundCloud ya
  // no existe (borrada o privada). Solo se envía con la clave de servicio (no
  // está en PUBLIC/LOGGED/ADMIN_TYPES).
  concurso_sesion_no_disponible: (d) => ({
    subject: `${esc(d.name)}, tu sesión del Concurso DJ XPEAK Madrid`,
    to: d.email,
    replyTo: 'info@xpeak.es',
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Tu sesión del concurso</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 10px">
        Hola <strong style="color:#0a0908">${esc(d.name)}</strong>, tu sesión está inscrita en el <strong>Concurso DJ XPEAK Madrid</strong> y ya salía en el listado de aspirantes.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 10px">
        SoundCloud ya no encuentra el enlace que inscribiste: puede que la sesión esté en privado o que se haya movido de dirección, y por eso ahora no se puede escuchar.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Para seguir en el concurso, pon tu sesión en público o <strong style="color:#0a0908">cámbiala por otra</strong> desde el botón <em>"Cambiar mi sesión por otra"</em> de tu tarjeta. <strong style="color:#0a0908">Tus me gusta se mantienen.</strong> La revisamos y vuelve al listado.
      </p>
      ${btn('Cambiar mi sesión →', 'https://xpeak.es/concurso-dj-madrid/aspirantes')}
      <p style="color:#6B7280;font-size:13px;line-height:1.6;margin:20px 0 0;text-align:center">
        El concurso está abierto hasta el 2 de noviembre.
      </p>`),
  }),

  // Concurso DJ XPEAK Madrid (9 nov 2026): único correo a quien votó y a todos
  // los DJs de la web, el día que se anuncia al ganador. Una sola plantilla con
  // bloques según el destinatario: d.participante (se presentó), d.voto (votó), d.dj (tiene
  // perfil de DJ), d.falta (qué le falta al perfil: 'foto', 'bio' o 'foto y bio',
  // vacío si está completo). Los botones de "para qué has venido" son solo para
  // quien no es DJ y llevan utm_content distinto para medirlos en GA4. Con la
  // baja grande de base(). Solo con la clave de servicio, uno a uno.
  concurso_resultado_votantes: (d) => {
    const utm = (c: string) => `utm_source=email&utm_medium=email&utm_campaign=concurso_resultado&utm_content=${c}`;
    const otros = (d.finalistas as string[] | undefined)?.filter((f) => f && f !== d.ganador) ?? [];
    const p = (t: string, extra = '') => `<p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 10px${extra}">${t}</p>`;
    return {
      subject: `Ya hay ganador del Concurso DJ XPEAK Madrid`,
      to: d.email,
      replyTo: 'info@xpeak.es',
      html: base(`
        <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Ya tenemos ganador</h2>
        ${p(`Hola${d.name ? ` <strong style="color:#0a0908">${esc(d.name)}</strong>` : ''}, después de más de 350 personas votando y 10 DJs de Madrid presentando su sesión, el <strong>Concurso DJ XPEAK Madrid</strong> ya tiene ganador.`)}
        <p style="color:#0a0908;font-size:18px;line-height:1.6;margin:14px 0 4px;text-align:center;font-weight:800">
          Ganador: ${esc(d.ganador)}
        </p>
        ${otros.length ? p(`Finalistas: ${otros.map(esc).join(' y ')}`, ';text-align:center') : ''}
        ${btn('Ver su perfil y escuchar su sesión', String(d.ganador_url) + '?' + utm('ganador'))}
        <div style="height:14px"></div>
        ${p('Los me gusta eligieron a los 3 finalistas y el jurado decidió entre ellos.')}
        ${d.participante
          ? p('Ha estado muy ajustado, pero había que elegir a uno. Gracias por dar la cara con tu sesión.')
          : d.voto ? p('Gracias por tu voto: sin los votos no habría concurso.') : ''}
        <p style="margin:0"><a href="https://xpeak.es/concurso-dj-madrid/aspirantes?${utm('resultado')}" style="color:#7a6216;font-size:14px;font-weight:700">Ver el resultado y escuchar todas las sesiones</a></p>

        ${d.dj ? `
        <div style="margin:26px 0 0;padding:20px;border:1.5px solid #D4AF37;border-radius:12px;background:#FFFDF7">
          <p style="color:#0a0908;font-size:16px;font-weight:800;line-height:1.4;margin:0 0 8px">La próxima edición puede ser la tuya</p>
          ${d.falta
            ? p(`Para las próximas ediciones hace falta un perfil completo, y al tuyo todavía le falta: <strong style="color:#0a0908">${esc(d.falta)}</strong>. Son dos minutos y además te hace más visible a los organizadores que buscan DJ en XPEAK.`)
            : p('Tu perfil ya está completo, así que estás listo para entrar cuando abramos la siguiente. Y mientras tanto, cuanto más cuidado esté, más te ven los organizadores que buscan DJ en XPEAK.')}
          ${d.falta ? btn('Completar mi perfil', 'https://xpeak.es/dashboard?view=profile&' + utm('completar_perfil')) : ''}
        </div>` : d.sin_rol ? `
        <div style="margin:26px 0 0;padding:20px;border:1.5px solid #D4AF37;border-radius:12px;background:#FFFDF7">
          <p style="color:#0a0908;font-size:16px;font-weight:800;line-height:1.4;margin:0 0 8px">Tu cuenta está a medias</p>
          ${p(`Entraste para votar y no llegaste a decirnos qué eres. Tienes hasta el <strong style="color:#0a0908">${esc(d.fecha)}</strong> para elegirlo: si eres DJ, artista o trabajas en eventos, te creamos tu perfil para que te contraten; si buscas a alguien para un evento, te dejamos la cuenta lista para contratar.`)}
          ${p('Si no eliges nada, a partir de esa fecha tu cuenta quedará como cuenta para contratar, sin perfil público.')}
          ${btn('Elegir qué soy', 'https://xpeak.es/dashboard?completar=1&' + utm('elegir_rol'))}
        </div>` : `
        <p style="color:#0a0908;font-size:15px;font-weight:700;line-height:1.6;margin:28px 0 6px;text-align:center">
          Si quieres, cuéntanos para qué has venido a XPEAK
        </p>
        ${p('Es opcional y nos ayuda a mostrarte lo que te interesa. Si solo venías a votar, no hace falta que hagas nada.', ';text-align:center')}
        <a href="https://xpeak.es/contratar-dj?${utm('contratar')}" style="display:block;text-align:center;background:#ffffff;color:#0a0908;border:2px solid #D4AF37;border-radius:10px;padding:13px;font-size:15px;font-weight:700;text-decoration:none;margin:0 0 10px">Busco un DJ para un evento</a>
        <a href="https://xpeak.es/auth?${utm('soy_profesional')}" style="display:block;text-align:center;background:#ffffff;color:#0a0908;border:2px solid #D4AF37;border-radius:10px;padding:13px;font-size:15px;font-weight:700;text-decoration:none;margin:0">Soy DJ o artista</a>`}`,
        'Ya sabemos quién ha ganado el concurso.'),
    };
  },

  // Captación (24 oct 2026, ficha XDS aprobada): una sola pregunta a empresas
  // de eventos de Madrid, una a una. Aspecto de correo normal (sin tarjeta ni
  // logo) para que no parezca un boletín. Sin enlace de baja (decisión del
  // usuario): es un correo único, no una lista; el propio texto dice que si no
  // contestan no se les vuelve a escribir. Solo con la clave de servicio.
  captacion_pregunta: (d) => ({
    subject: 'Una cuenta para contratar y para que os contraten',
    to: d.email,
    replyTo: 'info@xpeak.es',
    html: `
<div style="font-family:${FONT};font-size:15px;line-height:1.6;color:#1f2937;max-width:560px;padding:8px 4px">
  <p style="margin:0 0 14px">Hola,</p>
  <p style="margin:0 0 14px">Somos XPEAK, una plataforma de Madrid para el mundo de los eventos. Con una sola cuenta podéis hacer las dos cosas: encontrar profesionales para vuestros eventos (DJs, música, animación...) y aparecer vosotros como ${esc(d.tipo)} para que os encuentren otros organizadores. Gratis y sin comisiones.</p>
  <p style="margin:0 0 14px">Solo os queremos hacer una pregunta: ¿cómo encontráis a vuestros proveedores?</p>
  <p style="margin:0 0 20px">Si no os interesa, no contestéis y no volveremos a escribiros.</p>
  <p style="margin:0">El equipo de XPEAK<br><a href="mailto:info@xpeak.es" style="color:#1f2937">info@xpeak.es</a> · <a href="https://xpeak.es" style="color:#1f2937">xpeak.es</a></p>
</div>`,
  }),

  // Concurso DJ XPEAK Madrid (13 oct 2026). Aviso al admin de cada
  // inscripción nueva: antes nadie se enteraba y quedaban "pendiente" para
  // siempre. Los datos los rellena la verificación de abajo desde la BD.
  // Invitaciones de pago (26 dic 2026). Las mandan las funciones invitacion-*, nunca el navegador.
  invitacion_lista: (d) => ({
    subject: `Tu invitación está lista: ${String(d.titulo)}`,
    to: d.email,
    replyTo: 'info@xpeak.es',
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Tu invitación está lista</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 10px"><strong style="color:#0a0908">${esc(d.titulo)}</strong>, ${esc(d.fecha)}.</p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 10px">Desde tu panel la mandas por WhatsApp, ves quién viene y cambias lo que haga falta.</p>
      ${btn('Abrir mi panel', String(d.panel))}
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:14px 0 10px">Guarda este correo: ese botón es tu llave, así que no lo reenvíes. A tus invitados mándales este enlace:<br><a href="${esc(d.enlace)}" style="color:#8B6A00;word-break:break-all">${esc(d.enlace)}</a></p>
      <p style="color:#4b5563;font-size:13px;line-height:1.7;margin:0">${d.importe ? `Has pagado ${esc(d.importe)}, IVA incluido, en un solo pago. Pediste que se activara al momento y aceptaste que así pierdes los 14 días de desistimiento.` : 'No has pagado nada: es gratis. Si no la has creado tú, ignora este correo.'} <a href="https://xpeak.es/condiciones-invitaciones" style="color:#8B6A00">Condiciones</a>.</p>`,
      'Mándala por WhatsApp y mira quién viene.'),
  }),

  invitacion_recuperar: (d) => ({
    subject: 'El enlace a tu invitación',
    to: d.email,
    replyTo: 'info@xpeak.es',
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Aquí tienes tu panel</h2>
      ${(d.lista as { titulo: string; fecha: string; panel: string }[]).map(i => `
        <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:16px 0 0"><strong style="color:#0a0908">${esc(i.titulo)}</strong>, ${esc(i.fecha)}</p>
        ${btn('Abrir mi panel', i.panel)}`).join('')}
      <p style="color:#4b5563;font-size:13px;line-height:1.7;margin:14px 0 0">Ese botón es tu llave: no lo reenvíes. Si no lo has pedido tú, no tienes que hacer nada.</p>`,
      'El botón para entrar a tu panel.'),
  }),

  invitacion_borrado: (d) => ({
    subject: `El ${String(d.dia)} se borra tu invitación`,
    to: d.email,
    replyTo: 'info@xpeak.es',
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Tu invitación se borra pronto</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 10px">El <strong style="color:#0a0908">${esc(d.dia)}</strong> borramos <strong style="color:#0a0908">${esc(d.titulo)}</strong> y la lista de invitados. No guardamos datos de una fiesta que ya ha pasado.</p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 10px">Si quieres conservar la lista, descárgala antes desde tu panel.</p>
      ${btn('Abrir mi panel', String(d.panel))}`,
      'Descarga tu lista de invitados antes.'),
  }),

  // Mes de prueba para DJs y discos móviles de Madrid, Barcelona y Andalucía (30 dic 2026). Dos
  // versiones: sin plan (Profesional) y fundador (ya tiene Profesional: se le ofrece Premium).
  // Solo con la clave de servicio, uno a uno, a quien aceptó recibir novedades.
  prueba_dj: (d) => {
    const f = d.fundador === true;
    const negro = 'color:#0a0908';
    const p = (t: string) => `<p style="color:#374151;font-size:16px;line-height:1.6;margin:0 0 16px">${t}</p>`;
    const numeros = `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;border-spacing:0;margin:4px 0 20px;border-radius:14px;overflow:hidden">
        <tr><td bgcolor="#17120A" style="background:#17120A;padding:0;font-size:0;line-height:0"><img src="https://xpeak.es/images/portada/mesa-dj.jpg" width="472" alt="Mesa de DJ en una fiesta" style="display:block;width:100%;height:150px;object-fit:cover;border:0"></td></tr>
        <tr><td bgcolor="#17120A" style="background:#17120A;padding:16px 20px 18px">
          <span style="display:block;color:#ffffff;font-size:16px;font-weight:700;line-height:1.4">Una noche pinchando</span>
          <span style="display:block;color:#ffffff;font-size:52px;font-weight:900;line-height:1.1;letter-spacing:-2px">390&nbsp;€</span>
        </td></tr>
        <tr><td bgcolor="#FFD84D" style="background:#FFD84D;padding:16px 20px 18px">
          <span style="display:block;color:#17120A;font-size:16px;font-weight:700;line-height:1.4">Un año entero de ${f ? 'Premium' : 'XPEAK'}</span>
          <span style="display:block;color:#17120A;font-size:40px;font-weight:900;line-height:1.1;letter-spacing:-1.5px">${f ? '149,90' : '69,90'}&nbsp;€</span>
        </td></tr>
      </table>`;
    const boton = btn(f ? 'Probar Premium un mes' : 'Empezar mi mes de prueba', `https://xpeak.es/dashboard?view=subscription&utm_source=correo&utm_medium=email&utm_campaign=${f ? 'prueba_fundador' : 'prueba_dj'}`);
    const letraPequena = `<p style="color:#4b5563;font-size:12px;line-height:1.6;margin:20px 0 0;padding-top:16px;border-top:1px solid #E5E7EB">Ejemplo de 390 €: 6 horas a 65 € la hora. ${f ? '149,90 € es el precio pagando el año de una vez; mes a mes son 179,88 €' : '69,90 € es el precio de Profesional pagando el año de una vez; mes a mes son 83,88 €'}. IVA incluido. El mes de prueba es para el pago mensual, uno por persona y por tarjeta.</p>`;
    const h = (t: string) => `<h1 style="font-size:28px;font-weight:900;line-height:1.15;letter-spacing:-0.5px;margin:0 0 16px;${negro}">${t}</h1>`;
    const hola = p(`Hola, <strong style="${negro}">${esc(d.name)}</strong>:`);
    return {
      subject: f ? 'Prueba Premium un mes: hoy pagas 0 €' : 'Con un solo evento pagas todo el año',
      to: d.email,
      replyTo: 'info@xpeak.es',
      html: f
        ? base(`
      ${h('Prueba Premium un mes. Hoy pagas 0&nbsp;€.')}
      ${hola}
      ${p(`Eres fundador de XPEAK y <strong style="${negro}">tu plan Profesional sigue como está</strong>. Esto es aparte: puedes probar <strong style="${negro}">Premium</strong> durante un mes y hoy pagas 0&nbsp;€.`)}
      <p style="${negro};font-size:16px;font-weight:700;margin:0 0 10px">Con Premium:</p>
      <ul style="color:#374151;font-size:16px;line-height:1.5;margin:0 0 20px;padding-left:20px">
        <li style="margin-bottom:8px">Sales el primero cuando te apuntas a una oferta de un organizador.</li>
        <li style="margin-bottom:8px">Tienes prioridad en las solicitudes de particulares de tu zona.</li>
        <li style="margin-bottom:8px">Te avisamos por WhatsApp de mensajes, solicitudes y ofertas.</li>
        <li>Tu ficha sale destacada en el directorio.</li>
      </ul>
      ${p('Y si te convence, echa cuentas:')}
      ${numeros}
      ${p(`<strong style="${negro}">Con un solo evento lo tienes pagado.</strong>`)}
      ${boton}
      <p style="color:#374151;font-size:14px;line-height:1.6;margin:16px 0 0">Pones tu tarjeta y a los 30 días empieza la cuota, 14,99 € al mes. Te avisamos por correo unos días antes. Si cancelas antes, no se cobra nada y sigues con tu plan de fundador.</p>
      ${letraPequena}`, 'Tu plan de fundador no se toca.')
        : base(`
      ${h('Con un solo evento pagas todo el año')}
      ${hola}
      ${p('Haz esta cuenta:')}
      ${numeros}
      ${p('Con un solo evento lo tienes pagado, y todavía te quedan más de 300&nbsp;€.')}
      ${p('Ahora mismo ves las ofertas de trabajo, pero no puedes apuntarte. <strong style="color:#0a0908">Con el plan Profesional sí</strong>: te apuntas a todas las que quieras, y en tu ficha salen tus redes y hasta 10 sesiones.')}
      <p style="${negro};font-size:20px;font-weight:900;line-height:1.3;margin:0">Pruébalo un mes. Hoy pagas 0&nbsp;€.</p>
      ${boton}
      <p style="color:#374151;font-size:14px;line-height:1.6;margin:16px 0 0">Pones tu tarjeta y a los 30 días empieza la cuota, 6,99 € al mes. Te avisamos por correo unos días antes. Si cancelas antes, no se cobra nada.</p>
      ${letraPequena}`, 'Y el primer mes lo pruebas pagando 0 € hoy.'),
    };
  },
  premium_primer_cobro: (d) => ({
    subject: `El ${String(d.fecha)} se cobra tu primera cuota de ${d.plan === 'starter' ? 'Profesional' : 'Premium'}`,
    to: d.email,
    replyTo: 'info@xpeak.es',
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Tu mes de prueba de ${d.plan === 'starter' ? 'Profesional' : 'Premium'} termina pronto</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 10px">El <strong style="color:#0a0908">${esc(d.fecha)}</strong> se cobrará en tu tarjeta la primera cuota de <strong style="color:#0a0908">${d.plan === 'starter' ? '6,99' : '14,99'} €</strong>, y después cada mes.</p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0">Si quieres seguir, no tienes que hacer nada. Si no, cancela antes de ese día desde Mi plan y no se te cobra.</p>
      ${btn('Ir a Mi plan', 'https://xpeak.es/dashboard?view=subscription')}`,
      'Si no quieres seguir, puedes cancelar antes.'),
  }),
  prueba_no_valida: (d) => ({
    subject: 'Tu mes de prueba no se ha activado',
    to: d.email,
    replyTo: 'info@xpeak.es',
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Tu mes de prueba no se ha activado</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 10px">La tarjeta que has puesto ya se usó en otra cuenta de XPEAK, y el mes de prueba es uno por persona. <strong style="color:#0a0908">No se te ha cobrado nada.</strong></p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0">Puedes activar un plan cuando quieras desde Mi plan. Si crees que es un error, responde a este correo y lo miramos.</p>
      ${btn('Ir a Mi plan', 'https://xpeak.es/dashboard?view=subscription')}`,
      'No se te ha cobrado nada.'),
  }),

  concurso_inscripcion: (d) => ({
    subject: `Concurso DJ: nueva inscripción de ${esc(d.dj_name)}`,
    to: ADMIN,
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Nueva inscripción en el concurso</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        <strong style="color:#0a0908">${esc(d.dj_name)}</strong>${d.zona ? ` · ${esc(d.zona)}` : ''}${d.region ? ` (${esc(d.region)})` : ''}
      </p>
      ${d.region !== 'Madrid' ? `<p style="color:#b91c1c;font-size:14px;font-weight:700;margin:0 0 6px">Ojo: su perfil no es de la Comunidad de Madrid.</p>` : ''}
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Sesión: <a href="${esc(d.soundcloud_url)}" style="color:#D4AF37">${esc(d.soundcloud_url)}</a><br>
        Comprueba que es suya, pública y de 30 a 80 minutos, y acéptala o recházala en el panel.
      </p>
      ${btn('Revisar en el panel →', 'https://xpeak.es/dashboard?view=admin')}`),
  }),

  // Al DJ cuando el admin acepta su sesión: ya sale en la página y empieza a
  // contar los me gusta. Solo lo puede lanzar un admin (ADMIN_TYPES).
  concurso_aceptada: (d) => ({
    subject: `${esc(d.name)}, tu sesión ya está en el Concurso DJ XPEAK Madrid`,
    to: d.email,
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Tu sesión ya está publicada</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        Hola <strong style="color:#0a0908">${esc(d.name)}</strong>, hemos revisado tu sesión y ya aparece en la página del concurso.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Las 3 sesiones con más me gusta hasta el 2 de noviembre pasan a la final, y el jurado elige al ganador de los Pioneer DJ HDJ-X5. Compártela con tu gente: para votar solo necesitan una cuenta gratis en XPEAK.
      </p>
      ${btn('Ver mi sesión en el concurso →', 'https://xpeak.es/concurso-dj-madrid/aspirantes')}`),
  }),

  // Invitación al Concurso DJ XPEAK Madrid (13 oct 2026) a los DJs de la
  // Comunidad de Madrid. Dos variantes: perfil completo (foto y bio) invita a
  // inscribirse; si falta algo, explica qué necesita para poder entrar.
  concurso_invitacion: (d) => ({
    subject: d.completo
      ? `${esc(d.name)}, Concurso DJ XPEAK Madrid: sube tu sesión y gana unos Pioneer DJ HDJ-X5`
      : `${esc(d.name)}, completa tu perfil y entra en el Concurso DJ XPEAK Madrid`,
    to: d.email,
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Concurso DJ XPEAK Madrid</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        Hola <strong style="color:#0a0908">${esc(d.name)}</strong>. Abrimos el primer concurso de DJs de XPEAK, para DJs de la Comunidad de Madrid, y el premio son unos <strong style="color:#0a0908">Pioneer DJ HDJ-X5</strong>.
      </p>
      <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.25);border-radius:8px;padding:16px 18px;margin:16px 0">
        <p style="margin:0 0 6px;font-size:14px;font-weight:900;color:#0a0908">Cómo funciona</p>
        <ul style="margin:0;padding-left:18px;font-size:13px;color:#4b5563;line-height:1.8">
          <li>Subes el enlace de una sesión tuya de SoundCloud, de 30 a 80 minutos.</li>
          <li>Del 13 de octubre al 2 de noviembre, cualquier usuario de XPEAK puede votar con un me gusta.</li>
          <li>Las 3 sesiones con más me gusta pasan a la final y un jurado elige al ganador el 9 de noviembre.</li>
          <li>Inscribirse es gratis.</li>
        </ul>
      </div>
      ${d.completo
        ? `<p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">Tu perfil ya está completo, así que solo te falta pegar el enlace de tu sesión.</p>
           ${btn('Inscribirme en el concurso →', 'https://xpeak.es/concurso-dj-madrid#inscripcion')}`
        : `<p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">Para entrar, tu perfil necesita ${esc(d.falta ?? 'foto y bio')}. Así el público y el jurado saben quién hay detrás de cada sesión, y los organizadores también te encuentran mejor en el directorio.</p>
           <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">Complétalo en un par de minutos y vuelve al concurso para inscribirte.</p>
           ${btn('Completar mi perfil y entrar →', 'https://xpeak.es/concurso-dj-madrid#inscripcion')}`}
      <p style="color:#6B7280;font-size:12px;text-align:center;margin-top:18px"><a href="https://xpeak.es/concurso-dj-madrid#bases" style="color:#D4AF37">Leer las bases completas</a></p>`),
  }),

  booking_received: (d) => ({
    subject: d.premium === true
      ? `Te llega primero por ser Premium: ${esc(d.event_date ?? 'Fecha por confirmar')}`
      : `Nueva solicitud Flash Booking: ${esc(d.event_date ?? 'Fecha por confirmar')}`,
    to: d.email ?? ADMIN,
    html: base(`
      <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.2);border-radius:8px;padding:16px;margin-bottom:20px;box-shadow:0 6px 16px rgba(212,175,55,0.16)">
        <p style="margin:0 0 4px">${badge('Flash Booking: Nueva solicitud')}</p>
        <p style="font-size:20px;font-weight:900;margin:6px 0 0">De: ${esc(d.requester_name ?? 'Empresario')}</p>
      </div>
      ${d.premium === true
        // Solicitudes de particulares (2 dic 2026): Premium va primero en el reparto.
        ? `<p style="background:#FBF3DD;border-radius:8px;padding:10px 14px;color:#8B6A00;font-size:13px;font-weight:700;line-height:1.6;margin:0 0 16px">Eres Premium: tienes prioridad en las solicitudes de tu zona, así que eres de los primeros profesionales a los que les llega.</p>`
        : ''}
      ${d.tras_premium === true
        // 11 dic 2026: que se vea lo que se gana con Premium. Sin decir cuánto antes.
        ? `<p style="background:#FBF3DD;border-radius:8px;padding:10px 14px;color:#8B6A00;font-size:13px;font-weight:700;line-height:1.6;margin:0 0 16px">Un profesional Premium ha recibido esta solicitud antes que tú. <a href="https://xpeak.es/dashboard?view=subscription" style="color:#8B6A00;text-decoration:underline">Con Premium te llegan primero</a>.</p>`
        : ''}
      ${rows([
        ['Solicitante', d.requester_name],
        ['Fecha', d.event_date],
        ['Lugar', d.event_location],
        ['Descripción', ocultarContacto(String(d.event_description ?? ''))],
        ['Caché acordado', d.agreed_price ? `${d.agreed_price}€` : '—'],
      ])}
      ${d.solo_con_plan === true
        // DJ base de Madrid (1 dic 2026): la ve, pero para contestar necesita un plan.
        ? `<p style="color:#0a0908;font-size:14px;line-height:1.6;text-align:center;background:#FBF3DD;border-radius:10px;padding:12px;margin:0 0 14px">Este cliente está buscando DJ ahora. <strong>Para contestarle necesitas un plan.</strong> Con Profesional contestas a todas las solicitudes que te lleguen.</p>
      ${btn('Ver la solicitud y contestar →', 'https://xpeak.es/dashboard?view=flashbooking&tab=solicitudes')}`
        : d.contestar_url
        // Sin contraseña (31 dic 2026): el botón abre solo esta solicitud.
        ? `${btn('Poner precio y contestar →', String(d.contestar_url))}
      <p style="color:#4b5563;font-size:13px;line-height:1.6;text-align:center">Sin contraseña: pon tu precio y pulsa Sí, puedo o No puedo. El botón es solo tuyo, no reenvíes este correo.</p>`
        : `${btn('Ver solicitud en XPEAK →', 'https://xpeak.es/dashboard?view=flashbooking&tab=solicitudes')}
      <p style="color:#4b5563;font-size:13px;line-height:1.6;text-align:center">Acepta o rechaza la solicitud desde tu panel de Flash Booking. Si os viene bien, podéis pasaros el contacto por el chat; cuando cerréis el trato, pulsad Acepto en XPEAK.</p>`}`),
  }),

  // Recordatorio al profesional de una solicitud Flash Booking sin responder
  // (17 oct 2026): stage 1 a los 15 minutos, stage 2 a la hora. Solo lo lanza el
  // servidor (remind_pending_flash_bookings); el email destino se resuelve desde
  // professional_user_id, como booking_received.
  booking_reminder: (d) => ({
    subject: d.stage === 2
      ? 'Sigue sin respuesta: contesta aunque sea para decir que no'
      : 'Tienes una solicitud esperando respuesta',
    to: d.email,
    html: base(`
      <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.2);border-radius:8px;padding:16px;margin-bottom:20px;box-shadow:0 6px 16px rgba(212,175,55,0.16)">
        <p style="margin:0 0 4px">${badge(d.stage === 2 ? 'Lleva 1 hora esperando' : 'Solicitud sin responder')}</p>
        <p style="font-size:20px;font-weight:900;margin:6px 0 0">De: ${esc(d.requester_name ?? 'Un cliente')}</p>
      </div>
      ${rows([
        ['Solicitante', d.requester_name],
        ['Fecha', d.event_date],
        ['Lugar', d.event_location],
        ['Qué pide', ocultarContacto(String(d.event_description ?? ''))],
      ])}
      ${btn('Contestar ahora →', d.contestar_url ? String(d.contestar_url) : 'https://xpeak.es/dashboard?view=flashbooking&tab=solicitudes')}
      <p style="color:#4b5563;font-size:13px;line-height:1.6;text-align:center">${d.contestar_url ? 'Sin contraseña. ' : ''}Pulsa Sí, puedo o No puedo. Quien responde rápido recibe más encargos, y el cliente no espera.</p>`),
  }),

  // Premium que va al final del reparto por dejar sin contestar sus 2 últimas
  // solicitudes (3 dic 2026). Solo lo manda particular-solicitud, como mucho uno al día.
  premium_sin_prioridad: (d) => ({
    subject: 'Estás perdiendo tu prioridad Premium',
    to: d.email,
    html: base(`
      <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.2);border-radius:8px;padding:16px;margin-bottom:20px;box-shadow:0 6px 16px rgba(212,175,55,0.16)">
        <p style="margin:0 0 4px">${badge('Tu prioridad Premium')}</p>
        <p style="font-size:20px;font-weight:900;margin:6px 0 0">Tienes 2 solicitudes sin contestar</p>
      </div>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 16px">
        ${d.recibida === true
          ? `Te ha llegado una solicitud de <strong style="color:#0a0908">${esc(String(d.servicio ?? '').toLowerCase())}</strong>${d.lugar ? ` en <strong style="color:#0a0908">${esc(d.lugar)}</strong>` : ''}, pero después que al resto de profesionales.`
          : `Hoy se te ha escapado una solicitud de <strong style="color:#0a0908">${esc(String(d.servicio ?? '').toLowerCase())}</strong>${d.lugar ? ` en <strong style="color:#0a0908">${esc(d.lugar)}</strong>` : ''}.`}
        Como Premium, las solicitudes de tu zona te llegan antes que a nadie, pero mientras tengas las 2 últimas sin contestar, las nuevas van primero a otros.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">Contéstalas, aunque sea para decir que no puedes, y vuelves a ir por delante.</p>
      ${btn('Contestar mis solicitudes →', 'https://xpeak.es/dashboard?view=flashbooking&tab=solicitudes')}`),
  }),

  // Aviso de "Me apunto" (prototipo XDS, 3 dic 2026): una solicitud de su oficio y su
  // zona se ha abierto a Premium. Solo lo manda avisar_me_apunto() desde la BD. Sin
  // datos del cliente: servicio, evento, lugar y mes con la privacidad de Movimiento.
  me_apunto_abierta: (d) => ({
    subject: `Solicitud abierta a Premium: ${esc(d.servicio ?? 'una solicitud')}${d.lugar ? ` en ${esc(d.lugar)}` : ''}`,
    to: d.email,
    html: base(`
      <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.2);border-radius:8px;padding:16px;margin-bottom:20px;box-shadow:0 6px 16px rgba(212,175,55,0.16)">
        <p style="margin:0 0 4px">${badge('Abierta a Premium')}</p>
        <p style="font-size:20px;font-weight:900;margin:6px 0 0">Puedes apuntarte</p>
      </div>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 16px">
        Una solicitud de <strong style="color:#0a0908">${esc(d.servicio ?? '')}</strong>${d.evento ? ` para ${esc(String(d.evento).toLowerCase())}` : ''}${d.lugar ? ` en <strong style="color:#0a0908">${esc(d.lugar)}</strong>` : ''}${d.mes ? ` (${esc(d.mes)})` : ''} tiene pocas respuestas.
        ${Number(d.si) > 0 ? `Solo ${Number(d.si) === 1 ? 'un profesional ha dicho que puede' : `${Number(d.si)} profesionales han dicho que pueden`}.` : 'Nadie ha dicho que puede todavía.'}
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">Como eres Premium y estás en su zona, puedes apuntarte desde Movimiento reciente${Number(d.plazas) > 0 ? ` (${Number(d.plazas) === 1 ? 'queda 1 plaza' : `quedan ${Number(d.plazas)} plazas`})` : ''}. Te llega a Solicitudes y, cuando digas que puedes con tu precio, el cliente lo recibe junto a los demás.</p>
      ${btn('Ver la solicitud y apuntarme →', 'https://xpeak.es/dashboard?view=movimiento')}`),
  }),

  // 13b. Contrato generado — avisa al profesional de que existe un contrato con su nombre
  contract_generated: (d) => ({
    subject: `Se ha generado un contrato contigo: ${esc(d.event_type ?? 'evento')}`,
    to: d.email,
    html: base(`
      <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.2);border-radius:8px;padding:16px;margin-bottom:20px;box-shadow:0 6px 16px rgba(212,175,55,0.16)">
        <p style="margin:0 0 4px">${badge('Contrato generado')}</p>
        <p style="font-size:20px;font-weight:900;margin:6px 0 0">Ref. ${esc(d.ref ?? '—')}</p>
      </div>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Hola <strong style="color:#0a0908">${esc(d.professional_name)}</strong>, <strong style="color:#D4AF37">${esc(d.contratante_nombre ?? 'un contratante')}</strong> ha generado un contrato contigo en XPEAK para el evento del <strong style="color:#0a0908">${esc(d.event_date ?? 'fecha por confirmar')}</strong>.
      </p>
      ${rows([
        ['Contratante', d.contratante_nombre],
        ['Fecha del evento', d.event_date],
        ['Tipo de evento', d.event_type],
        ['Importe', d.amount ? `${d.amount}€` : '—'],
      ])}
      <p style="color:#6B7280;font-size:12px;text-align:center;margin-top:16px">
        Revisa el documento con calma antes de firmar. XPEAK no gestiona el envío del PDF: pídeselo directamente al contratante si no lo has recibido.
      </p>`),
  }),

  // 14. Aniversario 6 meses
  six_months_anniversary: (d) => ({
    subject: `Llevas 6 meses en XPEAK, ${esc(d.name)}`,
    to: d.email,
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 6px;color:#0a0908">¡6 meses ya!</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        Hola <strong style="color:#0a0908">${esc(d.name)}</strong>, hace exactamente 6 meses creaste tu perfil en XPEAK como <strong style="color:#D4AF37">${esc(rolLegible(d.role))}</strong>.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        ${d.views > 0 ? `Tu ficha ha recibido <strong style="color:#D4AF37">${esc(String(d.views))} visitas</strong> hasta hoy.` : 'Tu perfil está activo y listo para que lo encuentren.'}
      </p>
      <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.15);border-radius:10px;padding:16px;margin-bottom:20px;text-align:center;box-shadow:0 6px 16px rgba(212,175,55,0.16)">
        <p style="color:#6B7280;font-size:11px;margin:0 0 6px;text-transform:uppercase;letter-spacing:1px">Consejo del momento</p>
        <p style="font-size:14px;font-weight:600;margin:0;line-height:1.6">Actualiza tu foto y bio: los perfiles actualizados reciben hasta 3× más contactos.</p>
      </div>
      ${btn('Ver mi perfil y actualizarlo →', 'https://xpeak.es/dashboard')}
`),
  }),

  // 15. Lead blog — email automático tras capturar email en artículo
  lead_welcome: (d) => {
    const isProf = d.intent === 'ser-profesional';
    const isPresupuesto = d.variant === 'presupuestos' || !d.variant;
    const isPlantilla = d.variant === 'plantilla';
    const isGuia = d.variant === 'guia';

    const headline = isProf
      ? '¿Quieres conseguir más contratos como profesional?'
      : isPlantilla
      ? 'Tu plantilla de contrato DJ está lista'
      : isGuia
      ? 'Tu guía de precios DJ 2027 está lista'
      : 'Conectamos con los mejores profesionales para tu evento';

    const body = isProf
      ? `Crear tu perfil en XPEAK te permite aparecer en el directorio, recibir ofertas de Flash Booking y firmar contratos digitales directamente con los clientes.`
      : isPlantilla
      ? `Adjuntamos el enlace a la plantilla de contrato para DJ con todas las cláusulas legales. Puedes editarla directamente o usarla para contratar tu DJ en XPEAK sin coste extra.`
      : isGuia
      ? `En XPEAK puedes comparar precios reales de DJs verificados en toda España: por ciudad, tipo de evento y horas. Todo transparente, sin llamadas ni intermediarios.`
      : `En XPEAK encuentras DJs, fotógrafos, camareros y staff verificados en toda España. Tarifas públicas, contratos automáticos y Flash Booking en menos de 1h. Completamente gratis para organizadores.`;

    const ctaText = isProf ? 'Crear mi perfil →' : 'Ver profesionales disponibles →';
    const ctaUrl = isProf
      ? 'https://xpeak.es/auth?mode=register&role=profesional'
      : 'https://xpeak.es/auth?mode=register&role=empresario';

    const articleNote = d.article_path
      ? `<p style="color:#6B7280;font-size:11px;text-align:center;margin-top:8px">Este email se generó desde el artículo <a href="https://xpeak.es${esc(d.article_path)}" style="color:rgba(212,175,55,0.5)">${esc(d.article_path)}</a></p>`
      : '';

    return {
      subject: isProf
        ? 'Crea tu perfil en XPEAK y empieza a conseguir contratos'
        : isPlantilla
        ? 'Tu plantilla de contrato DJ | XPEAK'
        : isGuia
        ? 'Guía de precios DJ 2027 | XPEAK'
        : 'Tu consulta sobre profesionales para eventos | XPEAK',
      to: d.email,
      html: base(`
        <h2 style="font-size:20px;font-weight:900;margin:0 0 12px;line-height:1.3">${esc(headline)}</h2>
        <p style="color:#4b5563;font-size:14px;line-height:1.75;margin:0 0 20px">${esc(body)}</p>
        ${isPlantilla ? `
        <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.2);border-radius:10px;padding:16px;margin-bottom:20px;text-align:center;box-shadow:0 6px 16px rgba(212,175,55,0.16)">
          <p style="color:#D4AF37;font-size:13px;font-weight:700;margin:0 0 8px">Plantilla de contrato DJ</p>
          <a href="https://xpeak.es/plantilla-contrato-dj" style="color:#4b5563;font-size:13px">xpeak.es/plantilla-contrato-dj</a>
        </div>` : ''}
        ${btn(ctaText, ctaUrl)}
        <div style="background:rgba(10,9,8,0.03);border:1px solid rgba(10,9,8,0.05);border-radius:8px;padding:14px;margin-top:4px">
          <p style="color:#6B7280;font-size:11px;margin:0 0 6px;text-transform:uppercase;letter-spacing:1px">Por qué XPEAK</p>
          <p style="font-size:12px;color:#6B7280;margin:0;line-height:1.6">✓ Directorio verificado · ✓ Contratos automáticos · ✓ Flash Booking en 1h</p>
        </div>
        ${articleNote}
      `),
    };
  },

  // Lead de un formulario de TikTok Ads (nombre, correo y ciudad, nada más).
  // Solo uso interno (no está en PUBLIC_TYPES): se manda a mano a cada lead.
  lead_tiktok: (d) => {
    // Los formularios de TikTok traen erratas (gmsil.com existe como dominio y
    // cobra por recibir esos correos): se corta antes de enviar.
    const ERRATAS: Record<string, string> = { 'gmsil.com': 'gmail.com', 'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gnail.com': 'gmail.com', 'gmail.es': 'gmail.com', 'gmail.con': 'gmail.com', 'hotmial.com': 'hotmail.com', 'hotmal.com': 'hotmail.com', 'hotmail.con': 'hotmail.com', 'outlok.com': 'outlook.com', 'yahho.com': 'yahoo.com', 'yaho.es': 'yahoo.es' };
    const dominio = String(d.email ?? '').split('@')[1]?.trim().toLowerCase() ?? '';
    if (ERRATAS[dominio]) throw new Error(`Correo con errata (${dominio}): ¿quisiste decir ${ERRATAS[dominio]}? No se ha enviado.`);
    const nombre = String(d.name ?? '').trim().split(/\s+/)[0];
    const saludo = nombre ? `Hola ${esc(nombre)},` : 'Hola,';
    const url = 'https://xpeak.es/pedir?utm_source=tiktok&utm_medium=lead_form&utm_campaign=email_lead';
    return {
      subject: 'Tu DJ para la fiesta: cuéntanos qué necesitas | XPEAK',
      to: d.email,
      html: base(`
        <h2 style="font-size:20px;font-weight:900;margin:0 0 12px;line-height:1.3">${saludo} ya casi tienes DJ</h2>
        <p style="color:#4b5563;font-size:14px;line-height:1.75;margin:0 0 16px">Nos pediste un DJ para tu fiesta${d.city ? ` en ${esc(d.city)}` : ''}. Para buscarte opciones y precios necesitamos tres datos: qué fiesta es, qué día y cuántas personas sois.</p>
        <p style="color:#4b5563;font-size:14px;line-height:1.75;margin:0 0 20px">Son un par de minutos, es gratis y no tienes que crear cuenta.</p>
        ${btn('Pedir mi DJ →', url)}
        <p style="color:#6B7280;font-size:12px;line-height:1.6;margin:8px 0 0">Si prefieres, responde a este correo con la fecha y el tipo de fiesta y lo hacemos nosotros.</p>
      `),
    };
  },

  // Aviso a un lead (email capturado en una búsqueda del panel sin
  // resultados, DirectoryView) cuando se completa un perfil que encaja con lo
  // que buscaba. No se expone el perfil ni contacto directo: el CTA fuerza
  // crear cuenta de organizador, mismo embudo que lead_welcome — nunca se
  // saca el contacto de un profesional fuera de la app.
  // Aviso puntual (13 sep 2026): el sistema de reseñas estuvo bloqueado por
  // un bug de RLS todo el día — se envía a los dos usuarios reales afectados
  // (Burguer Gourmet Festival I y Gonzalo DJ) para que sepan que ya pueden
  // valorar con normalidad. No es una plantilla recurrente/automatizada.
  // Cuando el admin aprueba una reseña, se avisa a quien la recibió y se le
  // invita a dejar la suya también — cierra el ciclo de reciprocidad en vez
  // de que cada parte solo se entere entrando por su cuenta al panel.
  //
  // Gancho deliberado (13 sep 2026): no se muestra el rating ni el
  // comentario en el email — solo dentro del panel, tras entrar. Enseñarlo
  // aquí mataría la razón de hacer clic; el objetivo es tráfico real al
  // dashboard, no informar por email.
  te_han_dejado_una_resena: (d) => ({
    subject: `${esc(d.reviewer_name)} te ha dejado una reseña en XPEAK`,
    to: d.email,
    html: base(`
      <h2 style="font-size:20px;font-weight:900;margin:0 0 12px;line-height:1.3">Te han dejado una reseña</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.75;margin:0 0 20px">
        Hola ${esc(d.name || '')}, <strong>${esc(d.reviewer_name)}</strong> acaba de valorar tu colaboración en XPEAK.${d.valorar_url
          ? ' Para ver lo que ha escrito, deja primero tu valoración: son 3 toques y no tienes que entrar en ninguna cuenta.'
          : ' Entra a tu panel para verla.'}
      </p>
      ${d.valorar_url
        ? btn('Valorar y ver mi reseña →', enlaceSeguro(d.valorar_url, 'https://xpeak.es'))
        : btn('Ver mi reseña →', 'https://xpeak.es/dashboard')}
      ${d.reviewer_user_id ? `<p style="color:#4b5563;font-size:13px;line-height:1.75;margin:20px 0 0;text-align:center">
        ¿Por qué no dejas tú también la tuya? Ayudas a que la comunidad de XPEAK siga creciendo con confianza real entre organizadores y profesionales.
      </p>` : ''}
    `),
  }),

  resenas_ya_disponibles: (d) => ({
    subject: 'Las reseñas ya funcionan con normalidad | XPEAK',
    to: d.email,
    html: base(`
      <h2 style="font-size:20px;font-weight:900;margin:0 0 12px;line-height:1.3">Ya puedes dejar tu reseña</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.75;margin:0 0 20px">
        Hola ${esc(d.name || '')}, debido a unos problemas técnicos, el sistema de reseñas de XPEAK ha estado fuera de servicio durante el día de hoy. Ya está solucionado y puedes valorar tu contratación con total normalidad, igual que la otra parte implicada.
      </p>
      ${btn('Ir a mi panel →', 'https://xpeak.es/dashboard')}
    `),
  }),

  lead_match_found: (d) => {
    const rol = rolLegible(d.role);
    const zona = esc(d.zone || 'España');
    return {
      subject: `Ya hay un ${rol} en ${zona} | XPEAK`,
      to: d.email,
      html: base(`
        <h2 style="font-size:20px;font-weight:900;margin:0 0 12px;line-height:1.3">Buenas noticias: ya hay disponibilidad</h2>
        <p style="color:#4b5563;font-size:14px;line-height:1.75;margin:0 0 20px">
          Buscabas ${esc(rol)} en ${zona} y no había nadie en XPEAK. Ya se ha registrado un profesional que encaja: puedes verlo y contactarlo creando tu cuenta de organizador, gratis.
        </p>
        ${btn('Ver profesional disponible →', 'https://xpeak.es/auth?mode=register&role=empresario')}
        <div style="background:rgba(10,9,8,0.03);border:1px solid rgba(10,9,8,0.05);border-radius:8px;padding:14px;margin-top:4px">
          <p style="color:#6B7280;font-size:11px;margin:0 0 6px;text-transform:uppercase;letter-spacing:1px">Por qué XPEAK</p>
          <p style="font-size:12px;color:#6B7280;margin:0;line-height:1.6">✓ Directorio verificado · ✓ Contratos automáticos · ✓ Flash Booking en 1h</p>
        </div>
      `),
    };
  },

  // 13a-bis. El DJ que ademas organiza: perfil de Organizador con la misma cuenta.
  //
  // Muchos DJs no solo pinchan: montan la fiesta entera y contratan camareros,
  // fotografo o azafatas. Hasta ahora nadie les habia dicho que pueden tener
  // ese segundo perfil sin registrarse otra vez ni dar otro correo.
  //
  // Es la via mas directa a mas organizadores: gente que ya esta dentro, que
  // ya monta eventos y que ya sabe lo que cuesta encontrar personal.
  organizador_segundo_perfil: (d) => {
    // Copy por rol: que pregunta, a quien se parece, que suelen contratar
    // (nunca su propio oficio) y que datos de su ficha "no se tocan".
    const R: Record<string, { q: string; quienes: string; necesitan: string; perfil: string; ficha: string }> = {
      dj:              { q: 'además de pinchar', quienes: 'Muchos DJs no solo pinchan: montan la fiesta entera', necesitan: 'camareros, fotógrafo o azafatas', perfil: 'DJ', ficha: 'tus géneros, tu tarifa y tus sesiones' },
      'grupo-musical': { q: 'además de tocar', quienes: 'Muchos grupos no solo tocan: organizan el concierto o la fiesta entera', necesitan: 'técnico de sonido, DJ para después o camareros', perfil: 'grupo', ficha: 'tu repertorio, tu tarifa y tus vídeos' },
      staff:           { q: 'además de servir', quienes: 'Mucha gente de sala no solo sirve: coordina el equipo o monta sus propios eventos', necesitan: 'más camareros, DJ o catering', perfil: 'camarero', ficha: 'tu experiencia, tu tarifa y tus fotos' },
      camarero:        { q: 'además de servir', quienes: 'Mucha gente de sala no solo sirve: coordina el equipo o monta sus propios eventos', necesitan: 'más camareros, DJ o catering', perfil: 'camarero', ficha: 'tu experiencia, tu tarifa y tus fotos' },
      catering:        { q: 'además de cocinar', quienes: 'Muchos caterings no solo ponen la comida: se encargan del evento completo', necesitan: 'camareros, DJ o fotógrafo', perfil: 'catering', ficha: 'tu carta, tu tarifa y tus fotos' },
      makeup:          { q: 'además de maquillar', quienes: 'Muchas maquilladoras no solo maquillan: organizan sesiones, desfiles o eventos', necesitan: 'peluquería, fotógrafo o modelos', perfil: 'maquillaje', ficha: 'tus estilos, tu tarifa y tu portfolio' },
      peluqueria:      { q: 'además de peinar', quienes: 'Muchos peluqueros no solo peinan: organizan sesiones, desfiles o eventos', necesitan: 'maquillaje, fotógrafo o modelos', perfil: 'peluquería', ficha: 'tus estilos, tu tarifa y tu portfolio' },
      bailarin:        { q: 'además de bailar', quienes: 'Muchos bailarines no solo actúan: montan sus propios shows y eventos', necesitan: 'DJ, vestuario o fotógrafo', perfil: 'bailarín', ficha: 'tus estilos, tu tarifa y tus vídeos' },
      mago:            { q: 'además de actuar', quienes: 'Muchos magos no solo actúan: organizan el evento completo', necesitan: 'DJ, animador o camareros', perfil: 'mago', ficha: 'tu espectáculo, tu tarifa y tus vídeos' },
      humorista:       { q: 'además de actuar', quienes: 'Muchos humoristas no solo actúan: montan sus propias noches de comedia', necesitan: 'técnico de sonido, camareros o fotógrafo', perfil: 'humorista', ficha: 'tu espectáculo, tu tarifa y tus vídeos' },
      animador:        { q: 'además de animar', quienes: 'Muchos animadores no solo animan: organizan la fiesta entera', necesitan: 'DJ, catering o photo booth', perfil: 'animador', ficha: 'tus actividades, tu tarifa y tus fotos' },
      media:           { q: 'además de fotografiar', quienes: 'Muchos fotógrafos no solo hacen fotos: producen el evento o la sesión completa', necesitan: 'maquillaje, modelos o DJ', perfil: 'fotógrafo', ficha: 'tu estilo, tu tarifa y tu portfolio' },
      'food-truck':    { q: 'además del food truck', quienes: 'Muchos food trucks no solo ponen la comida: montan el evento completo', necesitan: 'DJ, camareros o photo booth', perfil: 'food truck', ficha: 'tu carta, tu precio por evento y tus fotos' },
      'disco-movil':   { q: 'además de la disco móvil', quienes: 'Muchas disco móviles no solo ponen el sonido: montan la fiesta entera', necesitan: 'animador, photo booth o camareros', perfil: 'disco móvil', ficha: 'tu equipo, tu tarifa y tus fotos' },
      'photo-booth':   { q: 'además del photo booth', quienes: 'Muchos photo booths no solo ponen el fotomatón: montan el evento completo', necesitan: 'DJ, camareros o animador', perfil: 'photo booth', ficha: 'tu servicio, tu tarifa y tus fotos' },
      vestuario:       { q: 'además del vestuario', quienes: 'Mucha gente de vestuario no solo viste: produce desfiles, rodajes o eventos', necesitan: 'maquillaje, peluquería o fotógrafo', perfil: 'vestuario', ficha: 'tu trabajo, tu tarifa y tu portfolio' },
      event_manager:   { q: 'y necesitas equipo', quienes: 'Si coordinas eventos, necesitas encontrar profesionales rápido', necesitan: 'DJ, camareros, catering o fotógrafo', perfil: 'event manager', ficha: 'tu experiencia, tu tarifa y tus fotos' },
      promotor:        { q: 'y necesitas equipo', quienes: 'Si promocionas fiestas, necesitas cerrar el cartel y el equipo rápido', necesitan: 'DJs, camareros o fotógrafo', perfil: 'promotor', ficha: 'tus eventos, tu tarifa y tus fotos' },
      local_eventos:   { q: 'en tu local', quienes: 'Si tienes un espacio para eventos, muchas veces te toca montar la fiesta completa', necesitan: 'DJ, camareros o catering', perfil: 'local', ficha: 'tu espacio, tu tarifa y tus fotos' },
    };
    const r = R[d.role] ?? { q: 'además de trabajar en ellos', quienes: 'Muchos profesionales no solo trabajan en eventos: los organizan', necesitan: 'DJ, camareros o fotógrafo', perfil: 'profesional', ficha: 'tus datos, tu tarifa y tu portfolio' };
    return {
    subject: `${esc(d.name)}, si montas eventos puedes contratar desde tu cuenta`,
    to: d.email,
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">¿Montas eventos ${r.q}?</h2>
      <p style="color:#0a0908;font-size:14px;line-height:1.7;margin:0 0 16px">
        Hola <strong>${esc(d.name)}</strong>. ${r.quienes} y necesitan
        ${r.necesitan}. Si es tu caso, puedes tener un perfil de
        <strong>Organizador</strong> en la misma cuenta que ya usas, sin registrarte otra vez y sin dar otro correo.
      </p>
      <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.25);border-radius:8px;padding:20px;margin:20px 0;box-shadow:0 8px 22px rgba(212,175,55,0.16)">
        <p style="color:#7a6216;font-weight:700;font-size:15px;margin:0 0 12px">Cómo se hace (30 segundos):</p>
        <p style="color:#0a0908;font-size:14px;line-height:1.9;margin:0">
          <strong>1.</strong> Entra en XPEAK y abre <strong>Ajustes</strong>.<br>
          <strong>2.</strong> Baja hasta <strong>Mis perfiles</strong> y pulsa <strong>Añadir perfil</strong>.<br>
          <strong>3.</strong> Ponle nombre, elige el rol <strong>Empresa / Sala</strong> (última de la lista) y tu ciudad.<br>
          <strong>4.</strong> Listo. Con el botón <strong>Cambiar</strong> pasas de uno a otro cuando quieras.
        </p>
      </div>
      <p style="color:#0a0908;font-size:14px;line-height:1.7;margin:0 0 16px">
        Tu perfil de ${r.perfil} <strong>no se toca</strong>: sigue igual en el directorio, con ${r.ficha}.
        El de Organizador es aparte, y es el que te deja buscar profesionales por ciudad, ver quién está disponible
        y mandar solicitudes.
      </p>
      ${btn('Crear mi perfil de Organizador →', 'https://xpeak.es/dashboard')}
      <p style="color:#6B7280;font-size:12px;text-align:center;margin-top:16px">¿Alguna duda? Responde a este email.</p>
    `),
    };
  },

  // 13b. Nuevo mensaje en chat
  new_message: (d) => d.respuesta_t ? mensajeAParticular(d) : ({
    subject: `${esc(d.sender_name)} te ha enviado un mensaje en XPEAK`,
    to: d.email,
    html: base(`
      <div style="text-align:center">
        ${avatarCircle(esc(d.sender_name).charAt(0).toUpperCase())}
        <h2 style="font-size:20px;font-weight:900;margin:0 0 8px;color:#0a0908">Mensaje nuevo de <span style="color:#D4AF37">${esc(d.sender_name)}</span></h2>
        <p style="color:#6B7280;font-size:14px;line-height:1.7;margin:0 0 6px">
          Tienes una conversación esperando respuesta en XPEAK.
        </p>
      </div>
      ${btn('Ver mensaje →', enlaceSeguro(d.action_url, 'https://xpeak.es/dashboard'))}
      ${d.particular ? `<p style="color:#6B7280;font-size:12px;line-height:1.6;text-align:center;margin:0 0 8px">
        Si el botón ya no funciona, entra en <a href="https://xpeak.es/auth?acceso=1&e=${encodeURIComponent(String(d.email ?? ''))}" style="color:#8B6A00">xpeak.es</a>
        y te mandamos otro enlace a tu correo. Tus conversaciones se quedan guardadas.
      </p>` : ''}
      <p style="color:#6B7280;font-size:11px;text-align:center;margin:0">
        Puedes desactivar estas notificaciones en Ajustes → Privacidad.
      </p>`),
  }),

  // 13b-propuesta. Propuesta de acuerdo en el chat (12 nov 2026). Antes iba como
  // "te ha enviado un mensaje" o ni salía (tope de 6 h y una ráfaga de mensajes
  // sin leer): de 3 propuestas reales a particulares, solo 1 se avisó y sin
  // fecha ni precio. Todo lo que sale aquí lo pone el servidor desde el mensaje.
  acuerdo_propuesto: (d) => ({
    subject: `${esc(d.sender_name)} te propone un acuerdo para el ${esc(d.fecha)}`,
    to: d.email,
    html: base(`
      <div style="text-align:center">
        ${avatarCircle(esc(d.sender_name).charAt(0).toUpperCase())}
        <h2 style="font-size:20px;font-weight:900;margin:0 0 8px;color:#0a0908"><span style="color:#D4AF37">${esc(d.sender_name)}</span> te propone un acuerdo</h2>
        <p style="color:#6B7280;font-size:14px;line-height:1.7;margin:0 0 16px">
          ${enlaceDeFiesta(d.fiesta_url) ? 'Estas son sus condiciones. Si te encajan, pulsa «Lo quiero» en tu página.' : 'Estas son sus condiciones. Si te encajan, abre el chat y pulsa ACEPTO.'}
        </p>
      </div>
      <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.2);border-radius:10px;padding:18px;margin:0 0 20px">
        ${rows([
          ['Fecha', esc(d.fecha)],
          ['Ciudad', esc(d.ciudad)],
          ['Precio', `${esc(d.precio)} €`],
          ...(d.evento ? [['Evento', esc(d.evento)] as [string, string]] : []),
        ])}
      </div>
      ${btn('Ver la propuesta →', enlaceDeFiesta(d.fiesta_url) ?? enlaceSeguro(d.action_url, 'https://xpeak.es/dashboard?view=messages'))}
      <p style="color:#6B7280;font-size:12px;line-height:1.6;text-align:center;margin:0 0 8px">
        Aceptar no es pagar: queda por escrito en el chat y se guarda en tu calendario.
        Si algo no te cuadra, contéstale o propón otras condiciones desde el mismo chat.
      </p>
      ${d.particular ? `<p style="color:#6B7280;font-size:12px;line-height:1.6;text-align:center;margin:0 0 8px">
        Si el botón ya no funciona, entra en <a href="https://xpeak.es/auth?acceso=1&e=${encodeURIComponent(String(d.email ?? ''))}" style="color:#8B6A00">xpeak.es</a>
        y te mandamos otro enlace a tu correo.
      </p>` : ''}`),
  }),

  // 13b-bis. Acuerdo del chat cancelado por la otra parte
  acuerdo_cancelado: (d) => ({
    subject: `${esc(d.sender_name ?? 'Tu contacto')} ha cancelado el acuerdo en XPEAK`,
    to: d.email,
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 8px;text-align:center;color:#0a0908">Acuerdo cancelado</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px;text-align:center">
        <strong style="color:#D4AF37">${esc(d.sender_name ?? 'Tu contacto')}</strong> ha cancelado vuestro acuerdo. El evento se ha quitado de tu calendario.
      </p>
      <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.2);border-radius:10px;padding:18px;margin:0 0 20px">
        ${rows([
          ['Fecha del evento', d.event_date ?? '—'],
          ['Motivo', d.motivo ?? 'Sin indicar'],
        ])}
      </div>
      ${btn('Abrir el chat →', enlaceSeguro(d.action_url, 'https://xpeak.es/dashboard?view=messages'))}
      <p style="color:#6B7280;font-size:12px;margin-top:20px;text-align:center">
        Puedes escribirle por el chat de XPEAK o buscar otro profesional en el directorio.
      </p>`),
  }),

  // 13c. Mensaje sin responder pasadas ~24h — segundo aviso, más directo
  // 31 oct 2026: la clienta (particular) tiene profesionales que le han dicho que
  // sí y lleva más de 1 h sin abrir nada (Cristina, Patricia: 0 respuestas, 0
  // entradas). Lo manda la función SQL avisar_clientas_sin_entrar cada 15 min,
  // con el secreto interno; el botón lleva el enlace de acceso firmado.
  particular_te_esperan: (d) => {
    const pros = (Array.isArray(d.profesionales) ? d.profesionales as string[] : []).slice(0, 3);
    const n = Number(d.n ?? pros.length) || pros.length || 1;
    return {
      subject: `${esc(d.name ?? 'Hola')}, ${n === 1 ? 'un profesional te espera' : `${n} profesionales te esperan`} en XPEAK`,
      to: d.email,
      replyTo: 'info@xpeak.es',
      html: base(`
        <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">${n === 1 ? 'Ya te han dicho que sí' : `Ya te han dicho que sí ${n} profesionales`}</h2>
        <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 10px">
          Hola <strong style="color:#0a0908">${esc(d.name ?? '')}</strong>, ${pros.length ? `<strong style="color:#0a0908">${esc(pros.join(', '))}</strong> ${pros.length === 1 ? 'puede' : 'pueden'} ir a tu evento` : 'hay profesionales disponibles para tu evento'} y quieren concretar contigo precio y detalles.
        </p>
        <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
          Entra con un toque y habla con ellos. No necesitas contraseña.
        </p>
        ${btn('Entrar a mis conversaciones →', enlaceSeguro(d.action_url, 'https://xpeak.es/auth?acceso=1'))}`),
    };
  },

  // 18 dic 2026: particular que probablemente intentó entrar con otro Google y la
  // pantalla "Este Google no tenía cuenta" le borró la cuenta vacía (caso Maria).
  // Explica cuál es su correo y lleva el enlace de acceso firmado, sin contraseña.
  // Solo con la clave de servicio; el enlace lo pone el servidor.
  particular_acceso_ayuda: (d) => ({
    subject: `${esc(d.name ?? 'Hola')}, así entras a tu solicitud en XPEAK`,
    to: d.email,
    replyTo: 'info@xpeak.es',
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">Tu acceso a XPEAK</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 10px">
        Hola <strong style="color:#0a0908">${esc(d.name ?? '')}</strong>, si hace un rato has intentado entrar a XPEAK con Google y te ha dicho que ese correo no tenía cuenta, es normal: tu solicitud de ${esc(d.oficio ?? 'evento')} está a nombre de <strong style="color:#0a0908">${esc(d.email ?? '')}</strong>.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        No necesitas contraseña ni Google: con este botón entras directamente y ves tu solicitud y los mensajes.
      </p>
      ${btn('Entrar a mi solicitud →', enlaceSeguro(d.action_url, 'https://xpeak.es/auth?acceso=1'))}
      <p style="color:#6B7280;font-size:12px;line-height:1.6;text-align:center;margin:16px 0 0">Si ya has entrado o lo tienes resuelto, ignora este correo.</p>`),
  }),

  // Comparativa al particular (30 nov 2026, ficha XDS 81,7): un solo correo con
  // todos los que pueden ir, su precio "desde", qué incluye, lo que le han
  // escrito y "Me interesa" de un toque. Lo manda particular-comparativa con la
  // clave de servicio; aquí solo se pinta (todo escapado, enlaces comprobados).
  particular_comparativa: (d) => {
    const UUIDP = /^https:\/\/xpeak\.es\/p\/[0-9a-f-]{36}$/;
    const tarjetas = (Array.isArray(d.tarjetas) ? d.tarjetas : []).slice(0, 10) as Array<Record<string, unknown>>;
    const n = tarjetas.length;
    const fecha = /^\d{4}-\d{2}-\d{2}$/.test(String(d.fecha ?? ''))
      ? new Date(`${d.fecha}T12:00:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' })
      : '';
    const evento = d.evento ? `tu ${String(d.evento).toLowerCase()}` : 'tu evento';
    const que = [evento, fecha && `del ${fecha}`].filter(Boolean).join(' ');
    const quien = n === 1 ? 'profesional disponible' : 'profesionales disponibles';
    const modo = String(d.modo ?? 'primera');
    const fiesta = enlaceDeFiesta(d.fiesta_url);
    const nombres = tarjetas.map(c => String(c.nombre ?? '')).filter(Boolean);
    // 'premium' (4 dic 2026, ficha XDS 77,0): el precio del Premium en cuanto lo
    // da, en un correo solo para él; los demás llegan después en la comparativa.
    // Segundo recordatorio (1 ene 2027): dice qué día se cierra la solicitud.
    const cierra = modo === 'recordatorio' && d.cierra ? esc(d.cierra) : '';
    const subject = modo === 'premium'
      ? `${esc(d.name)}, ${esc(nombres[0] ?? 'un profesional')} ya te ha dado precio para ${que}`
      : cierra
      ? `${esc(d.name)}, ¿sigues buscando para ${que}?`
      : modo === 'recordatorio'
      ? `${esc(nombres.slice(0, 2).join(' y '))}${n > 2 ? ' y más' : ''} ${n === 1 ? 'sigue' : 'siguen'} esperando tu respuesta`
      : modo === 'actualizacion'
        ? `${esc(d.name)}, ya son ${n} ${quien} para ${que}`
        : `${esc(d.name)}, tienes ${n} ${quien} para ${que}`;
    const titulo = modo === 'premium'
      ? `${esc(nombres[0] ?? 'Un profesional')} puede ir a ${esc(que)}`
      : modo === 'recordatorio'
      ? (n === 1 ? 'Sigue esperando tu respuesta' : 'Siguen esperando tu respuesta')
      : `${n} ${quien} para ${esc(que)}`;
    const intro = fiesta ? (modo === 'premium'
      ? `Hola <strong style="color:#0a0908">${esc(d.name)}</strong>, es el primero en contestarte. En tu página tienes sus fotos y su precio, y puedes decirle que sí o preguntarle con un toque. Si prefieres comparar, te avisamos en cuanto conteste alguien más.`
      : modo === 'recordatorio'
      ? `Hola <strong style="color:#0a0908">${esc(d.name)}</strong>, ${n === 1 ? 'espera' : 'esperan'} saber si ${n === 1 ? 'te interesa' : 'te interesa alguno'} para ${esc(que)}. En tu página eliges con un toque y, si no te convence, buscamos a más gente.`
      : `Hola <strong style="color:#0a0908">${esc(d.name)}</strong>, ${n === 1 ? 'este profesional puede ir' : 'estos profesionales pueden ir'}${d.ciudad ? ` a ${esc(d.ciudad)}` : ''}. En tu página ves sus fotos, comparas precios y eliges con un toque.`)
      : modo === 'premium'
      ? `Hola <strong style="color:#0a0908">${esc(d.name)}</strong>, es el primero en contestarte. Si te encaja, pulsa <strong style="color:#0a0908">Me interesa</strong> y te escribe con los detalles. Si prefieres comparar, en cuanto haya más propuestas (como mucho en una hora) te las mandamos en un solo correo.`
      : modo === 'recordatorio'
      ? `Hola <strong style="color:#0a0908">${esc(d.name)}</strong>, ${n === 1 ? 'este profesional puede ir' : 'estos profesionales pueden ir'} a ${esc(que)} y ${n === 1 ? 'espera' : 'esperan'} saber si te interesa. Dile que sí con un toque y te escribe con los detalles.`
      : `Hola <strong style="color:#0a0908">${esc(d.name)}</strong>, ${n === 1 ? 'este profesional puede ir' : 'estos profesionales pueden ir'}${d.ciudad ? ` a ${esc(d.ciudad)}` : ''}. Compara y pulsa <strong style="color:#0a0908">Me interesa</strong> en el que te guste: le avisamos y te escribe con los detalles. No tienes que escribir nada.`;
    const tarjeta = (c: Record<string, unknown>) => {
      const t = encodeURIComponent(String(c.t ?? ''));
      const foto = typeof c.foto === 'string' && /^https:\/\/(ddrqhwravupjzysriblq\.supabase\.co|auth\.xpeak\.es)\/storage\/v1\/object\/public\//.test(c.foto)
        ? `<img src="${esc(c.foto)}" width="56" height="56" alt="" style="width:56px;height:56px;border-radius:50%;object-fit:cover;display:block;border:1px solid rgba(212,175,55,0.35)">`
        : `<div style="width:56px;height:56px;border-radius:50%;background:#FBF3DD;color:#8B6A00;font-weight:900;font-size:22px;line-height:56px;text-align:center">${esc(String(c.nombre ?? '?').charAt(0).toUpperCase())}</div>`;
      const precio = Number(c.precio);
      const precioHtml = Number.isFinite(precio) && precio > 0
        ? `${c.precio_total === true ? '' : '<span style="font-size:12px;color:#6B7280">Desde&nbsp;</span>'}<strong style="font-size:20px;color:#0a0908">${esc(Math.round(precio).toLocaleString('es-ES'))} €</strong>${c.precio_total === true ? `<br><span style="font-size:12px;color:#6B7280">${Number(c.precio_horas) > 0 ? `por ${esc(Number(c.precio_horas).toLocaleString('es-ES'))} h` : 'en total'}</span>` : ''}`
        : `<span style="font-size:13px;color:#6B7280">Precio a consultar</span>`;
      const trae = [...(Array.isArray(c.incluye) ? c.incluye as unknown[] : []).filter(x => x === 'sonido' || x === 'luces').map(x => (x === 'sonido' ? 'Sonido' : 'Luces')), c.nota].filter(Boolean).map(esc).join(' · ');
      const generos = Array.isArray(c.generos) && c.generos.length
        ? `<p style="margin:6px 0 0;font-size:12px;color:#8B6A00">${(c.generos as unknown[]).slice(0, 4).map(esc).join(' · ')}</p>` : '';
      const sub = [c.zona, c.verificado ? 'Verificado' : null].filter(Boolean).map(esc).join(' · ');
      const destacado = c.premium === true
        ? `<span style="display:inline-block;margin:0 0 4px;padding:2px 8px;border-radius:999px;background:#FBF3DD;color:#8B6A00;font-size:11px;font-weight:800">Destacado</span>` : '';
      const perfil = typeof c.perfil === 'string' && UUIDP.test(c.perfil) ? c.perfil : null;
      return `
      <div style="border:1px solid rgba(212,175,55,0.35);border-radius:14px;padding:16px;margin:0 0 14px;background:#FFFFFF">
        <table role="presentation" style="width:100%;border-collapse:collapse"><tr>
          <td style="width:64px;vertical-align:top">${foto}</td>
          <td style="vertical-align:top">
            ${destacado}
            <p style="margin:0;font-size:16px;font-weight:900;color:#0a0908">${esc(c.nombre)}</p>
            ${sub ? `<p style="margin:2px 0 0;font-size:12px;color:#6B7280">${sub}</p>` : ''}
            ${generos}
          </td>
          <td style="vertical-align:top;text-align:right;white-space:nowrap">${precioHtml}</td>
        </tr></table>
        ${trae ? `<p style="margin:12px 0 0;font-size:13px;color:#374151;line-height:1.5"><strong>Incluye:</strong> ${trae}</p>` : ''}
        ${c.mensaje ? `<div style="background:#FBF3DD;border-radius:10px;padding:10px 12px;margin:10px 0 0;color:#1F2937;font-size:13px;line-height:1.5;white-space:pre-line">${esc(c.mensaje)}</div>` : ''}
        ${fiesta ? '' : `<a href="https://xpeak.es/responder?r=si&t=${t}" style="display:block;text-align:center;background:linear-gradient(135deg,#E0BC4B,#B8941E);color:#0a0908;font-weight:800;font-size:14px;padding:13px;border-radius:10px;text-decoration:none;margin:14px 0 0">Me interesa</a>
        <p style="text-align:center;margin:10px 0 0;font-size:12px">
          ${perfil ? `<a href="${esc(perfil)}" style="color:#8B6A00">Ver perfil</a> · ` : ''}<a href="https://xpeak.es/responder?r=no&t=${t}" style="color:#6B7280">No, gracias</a>
        </p>`}
      </div>`;
    };
    const pendientes = Number(d.pendientes) || 0;
    const resuelto = d.resuelto_t ? `https://xpeak.es/responder?r=resuelto&t=${encodeURIComponent(String(d.resuelto_t))}` : null;
    return {
      subject,
      to: d.email,
      replyTo: 'info@xpeak.es',
      html: base(`
        <h2 style="font-size:21px;font-weight:900;margin:0 0 10px;color:#0a0908">${titulo}</h2>
        <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">${intro}</p>
        ${cierra ? `<p style="background:#FBF3DD;border-radius:10px;padding:12px 14px;margin:0 0 20px;color:#1F2937;font-size:14px;line-height:1.6">Si no contestas antes del <strong>${cierra}</strong>, cerramos la solicitud y ${n === 1 ? 'le decimos que no guarde' : 'les decimos que no guarden'} la fecha.</p>` : ''}
        ${fiesta ? `<div style="margin:0 0 20px">${btn(n === 1 ? 'Ver su propuesta' : 'Ver las propuestas y elegir', fiesta)}</div>` : ''}
        ${tarjetas.map(tarjeta).join('')}
        ${pendientes && modo !== 'recordatorio' && modo !== 'premium' ? `<p style="color:#6B7280;font-size:13px;line-height:1.6;margin:4px 0 0">${pendientes === 1 ? 'Otro profesional aún no ha contestado' : `Otros ${pendientes} profesionales aún no han contestado`}. Si dicen que sí, te los mandamos en un solo correo.</p>` : ''}
        ${fiesta ? '' : `<p style="text-align:center;margin:22px 0 6px;font-size:13px"><a href="${esc(enlaceSeguro(d.action_url, 'https://xpeak.es/auth?acceso=1'))}" style="color:#8B6A00">Ver mis conversaciones</a></p>`}
        ${resuelto ? `<p style="text-align:center;margin:18px 0 6px"><a href="${esc(resuelto)}" style="display:inline-block;border:1px solid #d1d5db;border-radius:8px;padding:9px 18px;font-size:13px;font-weight:700;color:#4b5563;text-decoration:none">Cancelar mi solicitud</a></p>` : ''}`,
        modo === 'premium' ? `Ya tienes precio para ${que}` : `${n} ${quien} para ${que}`),
    };
  },

  // El cliente eligió en «Tu fiesta» y el profesional no confirma (30 dic 2026).
  fiesta_sin_confirmar: (d) => ({
    subject: `${esc(d.profesional)} aún no ha confirmado`,
    to: d.email,
    replyTo: 'info@xpeak.es',
    html: base(`
      <h2 style="font-size:21px;font-weight:900;margin:0 0 10px;color:#0a0908">${esc(d.profesional)} aún no ha confirmado</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Hola <strong style="color:#0a0908">${esc(d.name)}</strong>, se lo hemos vuelto a recordar. ${Number(d.otros) > 0
          ? 'Si no quieres esperar, puedes elegir a otro: tu propuesta a este queda anulada sola.'
          : 'Si no quieres esperar, dínoslo en tu página y buscamos a más gente.'}
      </p>
      ${btn(Number(d.otros) > 0 ? 'Ver a los demás' : 'Ver mi fiesta', enlaceDeFiesta(d.fiesta_url) ?? 'https://xpeak.es/auth?acceso=1')}`,
      'Puedes esperar o elegir a otro'),
  }),

  // El cliente no contestó a los precios en el plazo (1 ene 2027): al profesional que dijo que sí.
  solicitud_cerrada: (d) => {
    const fecha = /^\d{4}-\d{2}-\d{2}$/.test(String(d.fecha ?? ''))
      ? new Date(`${d.fecha}T12:00:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' }) : '';
    return {
      subject: `${esc(d.cliente)} no ha contestado: solicitud cerrada`,
      to: d.email,
      replyTo: 'info@xpeak.es',
      html: base(`
      <h2 style="font-size:21px;font-weight:900;margin:0 0 10px;color:#0a0908">Solicitud cerrada</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 14px">
        Hola <strong style="color:#0a0908">${esc(d.name)}</strong>, le mandamos tu precio a <strong style="color:#0a0908">${esc(d.cliente)}</strong> y se lo recordamos, pero no ha contestado. La cerramos${fecha ? ` para que no tengas que guardar el ${esc(fecha)}` : ''}.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">Si más adelante te elige, te avisamos y decides tú. No tienes que hacer nada.</p>
      ${btn('Ver mis solicitudes', 'https://xpeak.es/dashboard?view=flashbooking&tab=solicitudes')}`,
        fecha ? `Ya no hace falta que guardes el ${fecha}` : 'Ya no hace falta que guardes la fecha'),
    };
  },

  // Al profesional que dijo que puede a un particular sin poner precio (antes
  // del 30 nov 2026 era opcional): que lo añada para salir con precio en la
  // comparativa. Solo envíos internos o con clave de servicio.
  precio_pendiente: (d) => ({
    subject: `${esc(d.name)}, añade tu precio para ${esc(d.cliente ?? 'tu cliente')}`,
    to: d.email,
    replyTo: 'info@xpeak.es',
    html: base(`
      <h2 style="font-size:21px;font-weight:900;margin:0 0 10px;color:#0a0908">Añade tu precio</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 10px">
        Hola <strong style="color:#0a0908">${esc(d.name)}</strong>, dijiste que puedes ir ${d.evento ? `al ${esc(String(d.evento).toLowerCase())} ` : ''}de <strong style="color:#0a0908">${esc(d.cliente ?? 'tu cliente')}</strong>${d.fecha ? ` el ${esc(d.fecha)}` : ''}. Le hemos enviado un correo con todos los que pueden, para que compare y elija con un toque.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Ahora mismo sales con <strong style="color:#0a0908">"Precio a consultar"</strong>. Pon tu precio "desde" y una línea de qué incluye: lo verá en el próximo correo.
      </p>
      ${btn('Añadir mi precio →', 'https://xpeak.es/dashboard?view=flashbooking&tab=solicitudes')}`,
      'Sin precio, el cliente no puede comparar'),
  }),

  unread_message_reminder: (d) => ({
    subject: `Aún no has respondido a ${esc(d.sender_name)} en XPEAK`,
    to: d.email,
    html: base(`
      <div style="text-align:center">
        ${avatarCircle(esc(d.sender_name).charAt(0).toUpperCase())}
        <h2 style="font-size:20px;font-weight:900;margin:0 0 8px;color:#0a0908"><span style="color:#D4AF37">${esc(d.sender_name)}</span> sigue esperando respuesta</h2>
        <p style="color:#6B7280;font-size:14px;line-height:1.7;margin:0 0 6px">
          Te escribió ayer y aún no has entrado a verlo. Una respuesta rápida marca la diferencia.
        </p>
      </div>
      ${btn('Responder ahora →', enlaceSeguro(d.action_url, 'https://xpeak.es/dashboard'))}
      <p style="color:#6B7280;font-size:11px;text-align:center;margin:0">
        Puedes desactivar estas notificaciones en Ajustes → Privacidad.
      </p>`),
  }),

  // 13d. Digest semanal al admin: perfiles sin foto 7+ días después del
  // aviso automático. No se manda al usuario — decide el admin cuándo
  // disparar photo_last_call a mano (amenaza con ocultar el perfil, no se
  // automatiza sin criterio humano).
  photo_missing_digest: (d) => ({
    subject: `${esc(String(d.count))} perfiles sin foto llevan 7+ días sin subirla`,
    to: ADMIN,
    html: base(`
      <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.2);border-radius:8px;padding:16px;margin-bottom:20px">
        <p style="margin:0 0 4px">${badge('Digest semanal')}</p>
        <p style="font-size:20px;font-weight:900;margin:6px 0 0;color:#0a0908">${esc(String(d.count))} perfiles sin foto</p>
      </div>
      <table style="width:100%;border-collapse:collapse">
        ${(d.profiles as Array<{ name: string; role: string; zone: string; days: number }>).map((p) => `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid rgba(10,9,8,0.06);font-size:13px;color:#0a0908;font-weight:600">${esc(p.name)}</td>
          <td style="padding:10px 0;border-bottom:1px solid rgba(10,9,8,0.06);font-size:13px;color:#6B7280">${esc(rolLegible(p.role))} · ${esc(p.zone)}</td>
          <td style="padding:10px 0;border-bottom:1px solid rgba(10,9,8,0.06);font-size:12px;color:#6B7280;text-align:right;white-space:nowrap">${esc(String(p.days))}d</td>
        </tr>`).join('')}
      </table>
      <p style="color:#6B7280;font-size:12px;line-height:1.6;margin:16px 0 0">
        Ya recibieron el aviso automático de perfil incompleto hace más de una semana. Si quieres mandarles el último aviso (photo_last_call), dispáralo a mano desde el panel: no se envía solo.
      </p>
      ${btn('Ver en panel admin →', 'https://xpeak.es/dashboard?view=admin')}`),
  }),

  // 14. Badge Respuesta Rápida — notificación al profesional
  fast_responder_badge: (d) => ({
    subject: 'Tienes el distintivo Respuesta Rápida en XPEAK',
    to: d.email,
    html: base(`
      <h2 style="font-size:22px;font-weight:900;margin:0 0 10px;color:#0a0908">¡Badge desbloqueado!</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 6px">
        Has respondido a una solicitud Flash Booking en <strong style="color:#D4AF37">menos de 1 hora</strong>.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Como recompensa, durante los próximos <strong style="color:#0a0908">30 días</strong> disfrutas de:
      </p>
      <table style="width:100%;border-collapse:collapse;margin-bottom:20px">
        ${[
          ['Badge visible', 'El badge "Respuesta rápida" aparece en tu ficha del directorio.'],
          ['Posición destacada', 'Subes posiciones en los resultados del directorio frente a profesionales sin badge.'],
          ['Más visibilidad', 'Los organizadores ven tu badge antes de contactar: genera más confianza y más bookings.'],
        ].map(([k, v]) => `
        <tr>
          <td style="padding:10px 14px;background:rgba(212,175,55,0.07);border-radius:8px;vertical-align:top;width:40%">
            <span style="font-size:13px;font-weight:700;color:#D4AF37">${k}</span>
          </td>
          <td style="padding:10px 14px;font-size:13px;color:#4b5563;line-height:1.5">${v}</td>
        </tr>`).join('')}
      </table>
      <p style="color:#6B7280;font-size:12px;margin:0 0 20px">
        Cada vez que respondas rápido, el contador sube. Los organizadores podrán ver cuántas veces has respondido en tiempo récord.
        ${d.fast_responder_count > 1 ? `<br>Llevas ya <strong style="color:#D4AF37">${d.fast_responder_count} respuestas rápidas</strong>.` : ''}
      </p>
      ${btn('Ver mi ficha →', 'https://xpeak.es/dashboard')}
      <p style="color:#6B7280;font-size:12px;text-align:center;margin-top:16px">
        El badge se renueva automáticamente cada vez que vuelvas a responder en menos de 1h.
      </p>`),
  }),

  // 13. Flash Booking — respuesta del profesional al solicitante
  booking_status_update: (d) => ({
    // 'disponible' (19 oct 2026): el profesional dice que puede. No es un bolo
    // cerrado: sin sello de confirmado, y se le pide al cliente que hable.
    subject: d.status === 'disponible'
      ? `${esc(d.professional_name ?? 'El profesional')} está disponible para tu evento`
      : d.status === 'confirmed'
      ? `${esc(d.professional_name ?? 'El profesional')} ha aceptado tu solicitud`
      : `Tu solicitud Flash Booking: actualización`,
    to: d.email,
    html: base(d.status === 'disponible' ? `
      <h2 style="font-size:22px;font-weight:900;margin:0 0 8px;text-align:center;color:#0a0908">Puede ir a tu evento</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 24px;text-align:center">
        <strong style="color:#8B6A00">${esc(d.professional_name ?? 'El profesional')}</strong> te ha dicho que puede. Todavía no hay nada cerrado: escríbele por el chat de XPEAK y acordad fecha, sitio y precio.
      </p>
      <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.2);border-radius:10px;padding:18px;margin:0 0 20px">
        ${rows([
          ['Profesional', d.professional_name],
          ['Fecha del evento', d.event_date],
          ['Lugar', d.event_location ?? '—'],
          ...(Number(d.precio_orientativo) > 0 ? [['Precio orientativo', `desde ${Number(d.precio_orientativo)} € (sin compromiso hasta que lo cerréis en el chat)`] as [string, string]] : []),
        ])}
      </div>
      ${btn('Escribir por el chat →', enlaceSeguro(d.action_url, 'https://xpeak.es/dashboard?view=messages'))}
      <p style="color:#6B7280;font-size:12px;margin-top:20px;text-align:center">
        ¿Necesitas ayuda? <a href="mailto:info@xpeak.es" style="color:#8B6A00">info@xpeak.es</a>
      </p>` : d.status === 'confirmed' ? `
      ${confirmSeal()}
      <h2 style="font-size:22px;font-weight:900;margin:0 0 8px;text-align:center;color:#0a0908">Solicitud aceptada</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 24px;text-align:center">
        <strong style="color:#D4AF37">${esc(d.professional_name ?? 'El profesional')}</strong> ha aceptado tu solicitud de Flash Booking. Escríbele por el chat de XPEAK para cerrar los detalles.
      </p>
      <div style="background:rgba(212,175,55,0.06);border:1px solid rgba(212,175,55,0.2);border-radius:10px;padding:18px;margin:0 0 20px;box-shadow:0 6px 16px rgba(212,175,55,0.14)">
        ${rows([
          ['Profesional', d.professional_name],
          ['Fecha del evento', d.event_date],
          ['Lugar', d.event_location ?? '—'],
        ])}
      </div>
      ${btn('Abrir el chat →', 'https://xpeak.es/dashboard?view=messages')}
      <p style="color:#6B7280;font-size:12px;margin-top:20px;text-align:center">
        ¿Necesitas ayuda? <a href="mailto:info@xpeak.es" style="color:#D4AF37">info@xpeak.es</a>
      </p>` : `
      <h2 style="font-size:20px;font-weight:900;margin:0 0 10px;color:#0a0908">Solicitud no disponible</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Lamentablemente <strong style="color:#0a0908">${esc(d.professional_name ?? 'el profesional')}</strong> no está disponible para tu evento del <strong>${esc(d.event_date ?? '—')}</strong>.
      </p>
      <p style="color:#4b5563;font-size:14px;line-height:1.7;margin:0 0 20px">
        Puedes buscar otros profesionales disponibles en el directorio de XPEAK.
      </p>
      ${btn('Buscar otros profesionales →', 'https://xpeak.es/dashboard')}
      <p style="color:#6B7280;font-size:12px;text-align:center">
        ¿Ayuda? <a href="mailto:info@xpeak.es" style="color:#D4AF37">info@xpeak.es</a>
      </p>`),
  }),

  // Aviso puntual a un local externo (no usuario de XPEAK) de que aparece en
  // la guía de locales del blog. Usa el mismo layout base() que el resto de
  // plantillas: un email nuevo sin la identidad visual de marca ya asentada
  // del dominio (logo, footer, estructura reconocible) cae en spam mucho más
  // fácil, aunque DKIM/SPF/DMARC estén correctos — lo comprobamos en vivo el
  // 21 sep con la primera versión en texto plano. Sí lleva List-Unsubscribe
  // aunque el destinatario no tenga perfil en el sistema: ayuda a la
  // entregabilidad y es la práctica esperada por los proveedores de correo.
  outreach_local: (d: any) => ({
    to: d.email,
    subject: 'Os hemos incluido en nuestra guía de locales para eventos en Madrid',
    replyTo: ADMIN,
    html: base(`
      <p style="color:#1a1a1a;font-size:15px;line-height:1.7;margin:0 0 16px">Hola,</p>
      <p style="color:#1a1a1a;font-size:15px;line-height:1.7;margin:0 0 16px">Somos XPEAK, un directorio de profesionales para eventos como DJs, camareros y fotógrafos en España.</p>
      <p style="color:#1a1a1a;font-size:15px;line-height:1.7;margin:0 0 16px">Acabamos de publicar una guía de locales para fiestas y eventos en Madrid, y os hemos incluido porque nos parece un espacio que encaja muy bien.</p>
      <p style="color:#1a1a1a;font-size:15px;line-height:1.7;margin:0 0 16px">Enlace al post: <a href="https://xpeak.es/blog/locales-para-eventos-madrid" style="color:#0D9488">xpeak.es/blog/locales-para-eventos-madrid</a></p>
      <p style="color:#1a1a1a;font-size:15px;line-height:1.7;margin:0 0 16px">No es un directorio de pago ni os pedimos nada a cambio.</p>
      <p style="color:#1a1a1a;font-size:15px;line-height:1.7;margin:0 0 16px">Un detalle de transparencia. Como no queríamos usar ninguna foto vuestra sin permiso, de momento tenéis puesta una foto genérica del tipo de local. Si nos mandáis una foto real vuestra, la cambiamos encantados.</p>
      <p style="color:#1a1a1a;font-size:15px;line-height:1.7;margin:0 0 16px">Si tenéis curiosidad, también podéis echar un vistazo a nuestro <a href="https://xpeak.es/descubrir" style="color:#0D9488">directorio de profesionales</a>, por si os sirve de referencia para vuestros propios eventos o para recomendarlo a quien organice algo en vuestro local.</p>
      <p style="color:#1a1a1a;font-size:15px;line-height:1.7;margin:0">Un saludo<br>Daniel, XPEAK</p>
    `, 'Os hemos incluido en nuestra guía de locales para eventos en Madrid'),
  }),
};

// denomailer codifica el body en quoted-printable y convierte todo "espacio +
// salto de línea" en "=20\r\n" (comportamiento correcto del estándar). Nuestros
// templates HTML son template literals indentados con muchos saltos de línea
// arrastrando espacios — algunos clientes de correo no decodifican bien esa
// secuencia y muestran "=20" literal. Colapsar los saltos/espacios entre tags
// antes de enviar elimina las líneas problemáticas sin tocar el contenido.
function minifyHtml(html: string): string {
  return html.replace(/>\s+</g, '><').replace(/[ \t]*\n[ \t]*/g, ' ').trim();
}

// RFC 2047 limita cada línea de cabecera codificada a 75 caracteres, y
// denomailer no la pliega: mete un salto de línea crudo en mitad del
// "=?utf-8?Q?...?=". El servidor lo lee como fin de cabeceras, así que el
// resto del asunto y TODAS las cabeceras siguientes (From, To, Content-Type)
// se derraman al cuerpo y el correo llega como texto plano con el MIME a la
// vista. Pasó el 4 sep 2026 con "Nuevo profesional — Aitana López Montealegre
// (Camarero y personal de sala, Madrid)" y de nuevo el 11 sep con "...David
// Anderson González Franco (DJ,…" — el límite anterior (60, contando 3 por
// carácter no-ASCII) subestimaba el Q-encoding real: éste codifica por BYTE
// UTF-8, no por carácter, así que un guion largo "—" (3 bytes) pesa 9
// caracteres codificados (=E2=80=94), no 3. Con el cálculo viejo, un asunto
// "válido" a 60 podía superar los 75 de línea real y denomailer lo partía
// a mitad de un carácter multi-byte, dejando bytes huérfanos ilegibles.
// Límite real: 75 (línea) − 12 (overhead fijo de "=?UTF-8?Q?" + "?=") = 63,
// medido sobre bytes UTF-8 codificados, no caracteres.
const SUBJECT_MAX_ENCODED = 63;
function qEncodedByteLen(s: string): number {
  const bytes = new TextEncoder().encode(s);
  let n = 0;
  for (const b of bytes) {
    // Imprimible ASCII no reservado por Q-encoding va literal (1 char);
    // todo lo demás (incluido el espacio, que se codifica "_" pero cuenta
    // igual) sale como "=XX" (3 chars).
    if (b >= 33 && b <= 126 && b !== 0x3D && b !== 0x3F && b !== 0x5F) n += 1;
    else n += b === 0x20 ? 1 : 3;
  }
  return n;
}
function clampSubject(subject: string): string {
  if (qEncodedByteLen(subject) <= SUBJECT_MAX_ENCODED) return subject;
  // El "…" final también pesa (3 bytes UTF-8 → 9 caracteres Q-encoded):
  // reservarle sitio de antemano, no añadirlo después del recorte.
  const ELLIPSIS_COST = qEncodedByteLen('…');
  const budget = SUBJECT_MAX_ENCODED - ELLIPSIS_COST;
  let out = '';
  for (const ch of subject) {
    if (qEncodedByteLen(out + ch) > budget) break;
    out += ch;
  }
  return out.trimEnd() + '…';
}

// SpamAssassin penaliza un correo que SOLO trae HTML (MIME_HTML_ONLY,
// HTML_MIME_NO_HTML_TAG, MPART_ALT_DIFF) — detectado el 21 sep vía
// mail-tester en la plantilla `welcome`, la más enviada del sistema. Un
// texto plano fiel, aunque tosco, basta para que el cliente lo reconozca
// como multipart/alternative real en vez de "HTML disfrazado de texto".
// No hace falta preservar el layout, solo dar una alternativa legible.
function htmlToPlainText(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h[1-6]|li|tr)>/gi, '\n')
    .replace(/<a\s+[^>]*href=["']([^"']+)["'][^>]*>(.*?)<\/a>/gi, (_m, href, text) => {
      const label = text.replace(/<[^>]+>/g, '').trim();
      return label && label !== href ? `${label} (${href})` : href;
    })
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function sendMail(to: string, subject: string, html: string, replyTo?: string, unsubUrl?: string) {
  html = minifyHtml(html);
  const content = htmlToPlainText(html);
  subject = clampSubject(subject);
  const smtpPass = Deno.env.get(USA_XPEAK_ES ? 'SMTP_ES_PASS' : 'SMTP_PASS');
  if (!smtpPass) throw new Error('SMTP_PASS not configured');
  // Hostinger tarda a veces más de 10 s en aceptar la conexión (1-2 fallos al
  // día frente a 50-200 envíos, desde el 13 oct). Un solo reintento con más
  // margen recupera casi todos. Solo se reintenta si fue timeout.
  const intentar = async (ms: number) => {
  const client = new SMTPClient({
    connection: {
      hostname: 'smtp.hostinger.com',
      port: 465,
      tls: true,
      auth: {
        username: (USA_XPEAK_ES ? Deno.env.get('SMTP_ES_USER') : Deno.env.get('SMTP_USER')) ?? 'info@xpeak.site',
        password: smtpPass,
      },
    },
  });
  let timer: number | undefined;
  const timeout = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('SMTP timeout')), ms); });
  try {
  await Promise.race([
    client.send({
      from: FROM,
      to,
      replyTo: replyTo ?? ADMIN,
      subject,
      html,
      content,
      // Gmail/Yahoo exigen List-Unsubscribe + one-click desde feb 2024 en envíos
      // automatizados; sin estas cabeceras penalizan la entrega aunque el enlace
      // de baja esté en el HTML. Reutiliza el mismo token HMAC firmado.
      ...(unsubUrl
        ? {
            headers: {
              'List-Unsubscribe': `<${unsubUrl}>`,
              'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
            },
          }
        : {}),
    }).then(() => client.close()),
    timeout,
  ]);
  } catch (e) {
    try { await client.close(); } catch (_) { /* conexión ya caída */ }
    throw e;
  } finally {
    clearTimeout(timer);
  }
  };
  try {
    await intentar(12000);
  } catch (e) {
    if (e instanceof Error && e.message === 'SMTP timeout') await intentar(20000);
    else throw e;
  }
}

// Registro de fallos para "Salud del sistema" (panel admin). Solo cuenta lo
// que de verdad es un fallo: envíos de confianza (crons, triggers, servicio)
// que no salen, o errores del servidor (SMTP caído) venga de quien venga. Los
// 403/429 a visitantes anónimos son la protección funcionando, no fallos.
serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  let tipo: string | null = null;
  try { tipo = (JSON.parse(await req.clone().text()) as { type?: string })?.type ?? null; } catch { /* cuerpo no JSON */ }
  const res = await atender(req);
  if (res.status >= 400) {
    const internal = Deno.env.get('INTERNAL_SECRET') ?? '';
    const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const deConfianza = (!!internal && req.headers.get('x-internal-secret') === internal)
      || (!!service && req.headers.get('authorization') === `Bearer ${service}`);
    if (deConfianza || res.status >= 500) {
      let motivo: string | null = null;
      try { const j = await res.clone().json() as { motivo?: string; error?: string }; motivo = (j.motivo ?? j.error ?? '').slice(0, 200) || null; } catch { /* sin JSON */ }
      try {
        await createClient(Deno.env.get('SUPABASE_URL') ?? '', service)
          .from('email_fallos' as any).insert({ type: tipo, status: res.status, motivo });
      } catch (err) { console.warn('[send-email] no se pudo registrar el fallo:', err); }
    }
  }
  return res;
});

async function atender(req: Request): Promise<Response> {

  // Verify request comes from our app (JWT or internal secret)
  const authHeader = req.headers.get('authorization') ?? '';
  const internalSecret = Deno.env.get('INTERNAL_SECRET') ?? '';
  const isInternal = internalSecret && req.headers.get('x-internal-secret') === internalSecret;
  const hasAuth = authHeader.startsWith('Bearer ') || isInternal;
  if (!hasAuth) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: corsHeaders });
  }

  // Crons y otras edge functions llaman con la clave de servicio. Se reconoce
  // comparándola tal cual con la del entorno: leer el claim `role` del JWT
  // fallaba (atob sin relleno base64 / claves sb_secret_ que no son JWT) y,
  // desde el cierre del 29 sep, TODOS los recordatorios de los crons recibían
  // 403 y luego 429 (verificado en logs: 29 sep 11:00 UTC, 0 enviados).
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const isService = !!serviceKey && authHeader === `Bearer ${serviceKey}`;

  // Rate-limit por IP. El check de arriba NO es una barrera real contra
  // spam — el anon key de Supabase es público por diseño (visible en
  // cualquier bundle JS) y hay flujos legítimos sin sesión (formularios
  // públicos como PublicContactModal), así que validar el JWT no serviría:
  // cualquiera puede mandar el anon key real y sería indistinguible de un
  // visitante genuino. La mitigación real contra "cualquiera puede invocar
  // esto y mandar spam a terceros" es limitar volumen, no autenticar.
  const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    ?? req.headers.get('x-real-ip')
    ?? 'unknown';
  // El límite por IP es contra spam de visitantes: los envíos internos y de
  // servicio (un cron manda decenas seguidas) no cuentan.
  if (!isInternal && !isService) {
    const adminClient = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
    const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { count } = await adminClient
      .from('edge_function_rate_limit_log' as any)
      .select('id', { count: 'exact', head: true })
      .eq('endpoint', 'send-email')
      .eq('client_ip', clientIp)
      .gte('created_at', since);
    if (typeof count === 'number' && count >= 20) {
      return new Response(JSON.stringify({ error: 'rate_limit_exceeded' }), { status: 429, headers: corsHeaders });
    }
    try {
      await adminClient.from('edge_function_rate_limit_log' as any).insert({ endpoint: 'send-email', client_ip: clientIp });
    } catch { /* non-critical */ }
  }

  try {
    const { type, data } = await req.json();
    // 29 nov 2026: el aviso al admin de cada alta salía uno por registro (hasta
    // 94 en un día al buzón). Ahora van juntos en admin_altas_resumen, que manda
    // cada mañana la función admin-altas-resumen. El trigger handle_new_user
    // sigue llamando con estos tipos: se descartan aquí sin enviar.
    if (type === 'profesional_registered' || type === 'empresario_registered') {
      return new Response(JSON.stringify({ skipped: 'resumen_diario' }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
    // action_url (enlace de entrada al chat) solo lo puede poner un envío de
    // confianza (clave de servicio o secreto interno, p. ej. reserva-enlace-chat).
    // Desde el navegador se descarta: si no, un usuario con sesión podría mandar
    // desde XPEAK un enlace de entrada a SU cuenta y dejar a otro dentro de ella.
    if (data && typeof data === 'object' && !isInternal && !isService) delete data.action_url;
    // reparto (a quién se mandó una solicitud de particular) solo lo pone
    // particular-solicitud con la clave de servicio: cambia el asunto del aviso al admin.
    if (data && typeof data === 'object' && !isInternal && !isService) { delete data.reparto; delete data.reparto_redes; delete data.lista; delete data.whatsapp; delete data.cancelar_t; }

    // Quien llama. El gateway ya verifica la firma del JWT (verify_jwt por
    // defecto), asi que el claim role es fiable: anon = visitante sin sesion
    // (el anon key es publico), authenticated = usuario logueado,
    // service_role = crons y otras edge functions.
    // Antes cualquiera con el anon key podia mandar CUALQUIER plantilla a
    // CUALQUIER direccion desde info@xpeak.site (verificado 29 sep con
    // organizador_segundo_perfil -> mail-tester). Si alguien lo usa para spam,
    // cae la reputacion del dominio y todos los correos acaban en spam.
    let callerRole = 'anon';
    let callerId: string | null = null;
    try {
      const b64 = authHeader.replace('Bearer ', '').split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4)));
      callerRole = payload.role ?? 'anon';
      callerId = payload.sub ?? null;
    } catch { /* token no JWT: se trata como anon */ }
    const isTrusted = isInternal || isService || callerRole === 'service_role';

    if (!isTrusted) {
      // Flujos publicos sin sesion (contacto, Flash Booking publico, blog, registro, reseñas).
      // 'early_adopter' fuera (30 sep 2026): el programa se eliminó el 27 sep y
      // la plantilla promete "Elite 6 meses gratis" a la dirección que mande el
      // navegador. Solo los envíos internos pueden seguir usándola.
      const PUBLIC_TYPES = ['contact_form', 'flash_booking', 'flash_booking_confirm', 'booking_received', 'lead_welcome', 'new_review_pending'];
      // Avisos lanzados desde el dashboard con sesion iniciada.
      const LOGGED_TYPES = ['concurso_inscripcion', 'booking_status_update', 'contract_generated', 'bolo_new_confirmation', 'fast_responder_badge', 'flash_job_nuevo', 'new_message', 'acuerdo_propuesto', 'acuerdo_cancelado', 'subscription_cancelled', 'verification_request'];
      const ADMIN_TYPES = ['admin_approved', 'admin_rejected', 'concurso_aceptada'];
      const allowed = PUBLIC_TYPES.includes(type)
        || (callerRole === 'authenticated' && LOGGED_TYPES.includes(type))
        || (callerRole === 'authenticated' && ADMIN_TYPES.includes(type));
      if (!allowed) {
        return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403, headers: corsHeaders });
      }
      // Aviso de mensaje desde el navegador (18 nov 2026, revisión de seguridad):
      // solo a alguien con quien ya tienes conversación, y el nombre del
      // remitente sale de tu perfil, no de lo que mande el navegador.
      if (type === 'new_message') {
        const sb = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
        const dest = typeof data?.user_id === 'string' ? data.user_id : '';
        if (!callerId || !/^[0-9a-f-]{36}$/.test(dest)) return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403, headers: corsHeaders });
        const { data: conv } = await sb.from('conversations').select('id')
          .or(`and(participant_a.eq.${callerId},participant_b.eq.${dest}),and(participant_a.eq.${dest},participant_b.eq.${callerId})`)
          .limit(1).maybeSingle();
        if (!conv) return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403, headers: corsHeaders });
        const { data: quien } = await sb.from('profiles').select('display_name')
          .eq('user_id', callerId).order('is_primary', { ascending: false }).limit(1).maybeSingle();
        data.sender_name = quien?.display_name?.trim().slice(0, 60) || 'Un usuario';
        delete data.professional_user_id;
      }
      if (ADMIN_TYPES.includes(type)) {
        const adminClient = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
        const { data: isAdmin } = await adminClient.from('user_roles').select('role').eq('user_id', callerId).eq('role', 'admin').maybeSingle();
        if (!isAdmin) return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403, headers: corsHeaders });
      }
      // ── Destinatario verificado (30 sep 2026) ─────────────────────────────
      // Antes varios tipos enviaban a la dirección que escribía el navegador
      // (d.email / d.requester_contact): cualquiera podía mandar correos con
      // nuestra marca desde info@xpeak.site a direcciones ajenas. Ahora el
      // destino sale de un user_id, de quien llama, o de un registro real y
      // reciente (reserva o lead) con esa misma dirección.
      const sb = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
      const hace15min = new Date(Date.now() - 15 * 60 * 1000).toISOString();
      const prohibido = (motivo: string) =>
        new Response(JSON.stringify({ error: 'Forbidden', motivo }), { status: 403, headers: corsHeaders });
      if (!data || typeof data !== 'object') return prohibido('sin datos');

      if (type === 'bolo_new_confirmation') {
        // Confirmación a quien crea el bolo: siempre a su propio email.
        if (!callerId) return prohibido('sin sesión');
        const { data: u } = await sb.auth.admin.getUserById(callerId);
        if (!u?.user?.email) return prohibido('sin email');
        data.email = u.user.email;
      } else if (type === 'concurso_inscripcion') {
        // Aviso al admin de una inscripción al concurso: solo si quien llama
        // se acaba de inscribir de verdad, y los datos salen de la BD (no del
        // navegador). Uno por inscripción: si ya se avisó, no se repite.
        if (!callerId) return prohibido('sin sesión');
        const { data: ins } = await sb.from('concurso_inscripciones').select('soundcloud_url')
          .eq('user_id', callerId).gte('created_at', hace15min).maybeSingle();
        if (!ins) return prohibido('sin inscripción reciente');
        const { data: pr } = await sb.from('profiles').select('display_name, zone, region')
          .eq('user_id', callerId).order('is_primary', { ascending: false, nullsFirst: false }).limit(1).maybeSingle();
        for (const k of Object.keys(data)) delete data[k];
        Object.assign(data, { dj_name: pr?.display_name ?? 'DJ', zona: pr?.zone ?? '', region: pr?.region ?? '', soundcloud_url: ins.soundcloud_url });
        const { count: yaAvisado } = await sb.from('email_send_log').select('id', { count: 'exact', head: true })
          .eq('type', 'concurso_inscripcion').eq('subject', `Concurso DJ: nueva inscripción de ${esc(data.dj_name)}`).gte('sent_at', hace15min);
        if (yaAvisado) return new Response(JSON.stringify({ ok: true, skipped: 'ya avisado' }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      } else if (type === 'booking_status_update') {
        // El profesional avisa a quien le pidió la reserva: tiene que existir
        // una reserva suya con ese contacto.
        // Desde el 7 dic 2026 el navegador manda booking_id y el correo sale de
        // la BD. data.email se sigue aceptando por las pestañas sin recargar.
        if (!data.email && data.booking_id) {
          const { data: r } = await sb.from('flash_bookings').select('requester_contact')
            .eq('id', String(data.booking_id)).eq('professional_user_id', callerId ?? '').maybeSingle();
          if (!r) return prohibido('sin reserva que lo respalde');
          if (!String(r.requester_contact ?? '').includes('@')) {
            return new Response(JSON.stringify({ ok: true, skipped: 'sin correo' }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
          }
          data.email = r.requester_contact;
        }
        const { count } = await sb.from('flash_bookings').select('id', { count: 'exact', head: true })
          .eq('professional_user_id', callerId ?? '').eq('requester_contact', String(data.email ?? ''));
        if (!count) return prohibido('sin reserva que lo respalde');
        // Solicitud de particular repartida a varios (18 oct 2026): si uno dice
        // que no y otros siguen pendientes o ya aceptaron, al particular no se le
        // dice nada. Antes recibía "no disponible" mientras otro ya le hablaba.
        if (data.status !== 'confirmed' && data.status !== 'disponible') {
          const { count: otros } = await sb.from('flash_bookings').select('id', { count: 'exact', head: true })
            .eq('requester_contact', String(data.email ?? '')).eq('source', 'particular')
            .in('status', ['pending', 'disponible', 'confirmed']).neq('professional_user_id', callerId ?? '')
            .gte('created_at', new Date(Date.now() - 7 * 86_400_000).toISOString());
          if (otros) return new Response(JSON.stringify({ ok: true, omitido: 'quedan otros profesionales' }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }
        // Reparto escalonado (4 dic 2026, ficha XDS 77,0): el "puede ir" de una
        // solicitud de particular ya le llega en el correo del Premium o en la
        // comparativa, con precio y botones. Este correo suelto sobraba.
        if (data.status === 'disponible') {
          const { data: sw } = await sb.from('interruptores').select('activo').eq('clave', 'reparto_premium_relevo').maybeSingle();
          const { count: deParticular } = sw?.activo === true
            ? await sb.from('flash_bookings').select('id', { count: 'exact', head: true })
              .eq('professional_user_id', callerId ?? '').eq('requester_contact', String(data.email ?? '')).eq('source', 'particular')
            : { count: 0 };
          if (deParticular) return new Response(JSON.stringify({ ok: true, omitido: 'va en la comparativa' }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }
      } else if (type === 'flash_booking_confirm') {
        const { count } = await sb.from('flash_bookings').select('id', { count: 'exact', head: true })
          .eq('requester_contact', String(data.requester_contact ?? '')).gte('created_at', hace15min);
        if (!count) return prohibido('sin reserva reciente');
      } else if (type === 'lead_welcome') {
        const email = String(data.email ?? '').trim().toLowerCase();
        let hay = 0;
        for (const tabla of ['leads', 'newsletter_leads']) {
          const { count } = await sb.from(tabla).select('id', { count: 'exact', head: true })
            .eq('email', email).gte('created_at', hace15min);
          hay += count ?? 0;
        }
        if (!hay) return prohibido('sin lead reciente');
      } else if (type === 'booking_received') {
        // Solo al profesional de una reserva real recién creada.
        if (!data.professional_user_id) return prohibido('sin profesional');
        const { count } = await sb.from('flash_bookings').select('id', { count: 'exact', head: true })
          .eq('professional_user_id', data.professional_user_id).gte('created_at', hace15min);
        if (!count) return prohibido('sin reserva reciente');
        delete data.email;
      } else if (type === 'acuerdo_propuesto') {
        // Solo quien escribió la propuesta, a la otra persona de esa
        // conversación, y con las condiciones leídas del mensaje guardado.
        const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        const msgId = String(data.message_id ?? '');
        if (!callerId || !UUID.test(msgId)) return prohibido('sin propuesta');
        const { data: msg } = await sb.from('messages').select('content, sender_id, conversation_id, deleted_at')
          .eq('id', msgId).maybeSingle();
        if (!msg || msg.sender_id !== callerId || msg.deleted_at) return prohibido('sin propuesta');
        const m = /^\[\[acuerdo:aceptado\|ACUERDO\|f=(\d{1,2}\/\d{1,2}\/\d{4});c=([^;=\]|]{2,60});p=(\d{1,7}(?:[.,]\d{1,2})?)(?:;e=([^;=\]|]{1,60}))?\]\]$/.exec(String(msg.content ?? '').trim());
        if (!m) return prohibido('sin condiciones');
        const { data: conv } = await sb.from('conversations').select('participant_a, participant_b')
          .eq('id', msg.conversation_id).maybeSingle();
        const otro = conv ? (conv.participant_a === callerId ? conv.participant_b : conv.participant_b === callerId ? conv.participant_a : null) : null;
        if (!otro) return prohibido('sin destinatario');
        const { data: quien } = await sb.from('profiles').select('display_name').eq('user_id', callerId)
          .order('is_primary', { ascending: false }).limit(1).maybeSingle();
        for (const k of Object.keys(data)) delete data[k];
        Object.assign(data, {
          user_id: otro, message_id: msgId, sender_name: quien?.display_name?.trim() || 'Un profesional',
          fecha: m[1], ciudad: m[2].trim(), precio: m[3], evento: m[4]?.trim() || '',
        });
      } else if (type === 'acuerdo_cancelado') {
        // Solo a la otra parte de UN acuerdo del chat concreto que está cancelado,
        // y solo lo puede pedir una de las dos partes (16 oct 2026). Todo lo que
        // sale en el correo se toma de la reserva y del perfil, no del navegador:
        // fecha, nombre de quien cancela y motivo (solo los permitidos).
        const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        const otro = String(data.user_id ?? '');
        const bookingId = String(data.booking_id ?? '');
        if (!callerId || !UUID.test(otro) || !UUID.test(bookingId)) return prohibido('sin destinatario');
        const { data: reserva } = await sb.from('flash_bookings').select('id, event_date')
          .eq('id', bookingId).in('source', ['chat', 'particular']).eq('status', 'cancelled').not('chat_message_id', 'is', null)
          .or(`and(created_by.eq.${callerId},professional_user_id.eq.${otro}),and(created_by.eq.${otro},professional_user_id.eq.${callerId})`)
          .maybeSingle();
        if (!reserva) return prohibido('sin acuerdo cancelado que lo respalde');
        const iso = String(reserva.event_date ?? '');
        data.event_date = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso.split('-').reverse().join('/') : undefined;
        const MOTIVOS = ['No puedo en esa fecha', 'Ha cambiado el plan del evento', 'Hemos acordado otra cosa', 'Otro motivo'];
        data.motivo = MOTIVOS.includes(String(data.motivo ?? '')) ? data.motivo : undefined;
        const { data: quien } = await sb.from('profiles').select('display_name').eq('user_id', callerId)
          .order('is_primary', { ascending: false }).limit(1).maybeSingle();
        data.sender_name = quien?.display_name?.trim() || 'Tu contacto';
        delete data.email;
      } else if (data.professional_user_id || data.user_id) {
        // Avisos a un usuario concreto: el destino sale SIEMPRE de su user_id.
        delete data.email;
      } else if (!['contact_form', 'flash_booking', 'new_review_pending', 'subscription_cancelled', 'verification_request'].includes(type)) {
        // Resto de tipos que escriben a d.email: sin user_id no hay destino fiable.
        return prohibido('sin destinatario verificable');
      }
    }

    // Resolve email of the target user. IMPORTANTE: en avisos AL profesional
    // (booking_received), el email destino es el del PROFESIONAL, no el del
    // solicitante. El payload trae requester_contact (email de quien contacta),
    // que NO debe usarse como destino. Resolvemos data.email desde el user_id
    // del destinatario real (professional_user_id o user_id).
    // Los datos del correo al particular (botones, mensaje, ficha del profesional)
    // los pone SOLO el servidor más abajo. Si llegaran del navegador, cualquier
    // usuario con sesión podría mandar un correo con la marca de XPEAK y el texto
    // que quisiera (revisión de seguridad, 18 nov 2026).
    if (data && typeof data === 'object' && !isInternal && !isService) { delete data.fiesta_url; delete data.confirmado; }
    if (type === 'new_message' && data) {
      for (const k of ['fiesta_url', 'confirmado', 'respuesta_t', 'mensaje', 'pro_foto', 'pro_oficio', 'pro_zona', 'particular']) delete data[k];
    }
    if (data && typeof data === 'object') delete data.contestar_url;
    const targetUserId = data?.professional_user_id ?? data?.user_id;
    if (targetUserId && !data?.email) {
      const adminClient = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      );
      const { data: userData } = await adminClient.auth.admin.getUserById(targetUserId);
      if (userData?.user?.email) data.email = userData.user.email;

      // El profesional contesta sin entrar (31 dic 2026). El enlace solo lo pide el servidor y
      // solo va al correo de la cuenta del profesional de esa solicitud.
      if ((type === 'booking_received' || type === 'booking_reminder') && (isInternal || isService) && userData?.user?.email && data.solo_con_plan !== true) {
        const contestar = await enlaceContestar(adminClient, targetUserId, data.booking_id);
        if (contestar) data.contestar_url = contestar;
      }

      // Particular sin contraseña (30 oct 2026, caso Patricia): el enlace de
      // acceso del primer correo caduca y no tiene otra forma de volver a sus
      // conversaciones. Cada aviso de mensaje lleva un enlace NUEVO que la mete
      // directa en el chat, y debajo la entrada de respaldo. Solo para cuentas
      // creadas por el formulario del particular y con el remitente verificado
      // por el JWT (callerId), nunca por lo que mande el navegador.
      if ((type === 'new_message' || type === 'acuerdo_propuesto') && callerId && userData?.user?.email
          && userData.user.user_metadata?.particular === 'true') {
        const nombre = String(data.sender_name ?? 'Profesional').replace(/[&#?=+%]/g, '').slice(0, 60);
        const destino = `https://xpeak.es/dashboard?view=messages&con=${callerId}&nombre=${encodeURIComponent(nombre)}`;
        // Enlace firmado y duradero (ver _shared/accesoParticular.ts): los
        // enlaces mágicos se anulaban entre sí y caducaban.
        const url = await firmarAcceso(targetUserId, destino.replace('https://xpeak.es', ''));
        if (url) data.action_url = url;
        data.particular = true;
        const fiesta = await enlaceFiesta(adminClient, targetUserId, { con: callerId });
        if (fiesta) data.fiesta_url = fiesta;
        // Ficha XDS 78,7 (18 nov 2026): el correo enseña quién contesta y lo que
        // ha escrito, con botones para responder sin entrar. Todo lo pone el
        // servidor (perfil y último mensaje del remitente verificado por JWT).
        // Si este profesional le dijo que puede a una solicitud suya, lo que le
        // escriba sale en la comparativa (o en su recordatorio): no se manda un
        // correo suelto por cada mensaje (ficha XDS 81,7, 30 nov 2026).
        if (type === 'new_message') {
          const { count: enComparativa } = await adminClient.from('flash_bookings').select('id', { count: 'exact', head: true })
            .eq('created_by', targetUserId).eq('professional_user_id', callerId).eq('source', 'particular')
            .eq('status', 'disponible').is('comparativa_recordatorio_at', null)
            .gte('created_at', new Date(Date.now() - 30 * 86_400_000).toISOString());
          // Si ella ya le ha contestado (botón o chat), los mensajes le llegan como siempre.
          let yaHablan = false;
          if (enComparativa) {
            const { data: cv } = await adminClient.from('conversations').select('id')
              .or(`and(participant_a.eq.${callerId},participant_b.eq.${targetUserId}),and(participant_a.eq.${targetUserId},participant_b.eq.${callerId})`)
              .limit(1).maybeSingle();
            if (cv) {
              const { count: suyos } = await adminClient.from('messages').select('id', { count: 'exact', head: true })
                .eq('conversation_id', cv.id).eq('sender_id', targetUserId);
              yaHablan = (suyos ?? 0) > 0;
            }
          }
          if (enComparativa && !yaHablan) {
            return new Response(JSON.stringify({ ok: true, omitido: 'va en la comparativa' }),
              { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
          }
        }
        if (type === 'new_message') {
          const { data: pro } = await adminClient.from('profiles').select('photo_url, specialty, zone')
            .eq('user_id', callerId).order('is_primary', { ascending: false }).limit(1).maybeSingle();
          const { data: conv } = await adminClient.from('conversations').select('id')
            .or(`and(participant_a.eq.${callerId},participant_b.eq.${targetUserId}),and(participant_a.eq.${targetUserId},participant_b.eq.${callerId})`)
            .limit(1).maybeSingle();
          const { data: ult } = conv ? await adminClient.from('messages').select('content')
            .eq('conversation_id', conv.id).eq('sender_id', callerId).is('deleted_at', null)
            .order('created_at', { ascending: false }).limit(1).maybeSingle() : { data: null };
          const texto = String(ult?.content ?? '');
          if (conv && fiesta && texto.startsWith('[[acuerdo:aceptado|ACUERDO|')) {
            const { data: acuerdos } = await adminClient.from('messages').select('id, sender_id, content, created_at, deleted_at')
              .eq('conversation_id', conv.id).like('content', '[[acuerdo:aceptado|ACUERDO|%').order('created_at').order('id');
            // «Ha confirmado» solo con la reserva guardada, de esta fiesta y con estos mensajes: un
            // cierre antiguo o cancelado no vale. Si el navegador aún no la registró, se hace aquí.
            if (estadoAcuerdo((acuerdos ?? []) as Mensaje[], targetUserId).estado === 'cerrado') {
              const { data: abiertas } = await adminClient.from('flash_bookings').select('id').eq('created_by', targetUserId)
                .eq('professional_user_id', callerId).eq('source', 'particular').eq('status', 'disponible');
              for (const b of abiertas ?? []) await adminClient.rpc('tu_fiesta_cerrar', { p_cliente: targetUserId, p_booking: b.id });
              const nuevo = await enlaceFiesta(adminClient, targetUserId, { con: callerId });
              const l = nuevo ? await leerFiesta(new URL(nuevo).searchParams.get('t') ?? '') : null;
              const { data: hecha } = l?.ok ? await adminClient.from('flash_bookings').select('id').eq('created_by', targetUserId)
                .eq('professional_user_id', callerId).eq('event_date', l.d.f).eq('status', 'confirmed')
                .in('chat_message_id', ((acuerdos ?? []) as Mensaje[]).slice(-2).map(m => m.id)).limit(1) : { data: null };
              if (hecha?.length) { data.confirmado = true; data.fiesta_url = nuevo; }
            }
          }
          if (texto && !texto.startsWith('[[')) data.mensaje = texto.length > 400 ? `${texto.slice(0, 400)}…` : texto;
          if (pro?.photo_url) data.pro_foto = pro.photo_url;
          if (pro?.specialty) data.pro_oficio = pro.specialty;
          if (pro?.zone) data.pro_zona = pro.zone;
          const t = await firmarRespuesta(targetUserId, callerId);
          if (t) data.respuesta_t = t;
        }
      }

      // La comparativa solo va a cuentas creadas por el formulario del particular.
      if ((type === 'precio_pendiente' || type === 'fiesta_sin_confirmar' || type === 'solicitud_cerrada') && !(isInternal || isService)) {
        return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403, headers: corsHeaders });
      }
      if (type === 'particular_comparativa' && (!(isInternal || isService) || userData?.user?.user_metadata?.particular !== 'true')) {
        return new Response(JSON.stringify({ error: 'Forbidden', motivo: 'no es particular' }), { status: 403, headers: corsHeaders });
      }

      // Aviso a la clienta sin contraseña que no abre sus conversaciones: solo con
      // el secreto interno (lo manda la función SQL avisar_clientas_sin_entrar).
      if ((type === 'particular_te_esperan' || type === 'particular_acceso_ayuda') && (isInternal || isService) && userData?.user?.email
          && userData.user.user_metadata?.particular === 'true') {
        const url = await firmarAcceso(targetUserId, '/dashboard?view=messages');
        if (url) data.action_url = url;
      }

      if (data?.professional_user_id && !data?.professional_name) {
        const { data: prof } = await adminClient
          .from('profiles').select('display_name').eq('user_id', data.professional_user_id).single();
        if (prof?.display_name) data.professional_name = prof.display_name;
      }
    }
    if (!type || typeof type !== 'string') {
      return new Response(JSON.stringify({ error: 'Missing type' }), { status: 400, headers: corsHeaders });
    }
    // «Te han dejado una reseña» a una clienta particular (20 dic 2026): sin contraseña, el
    // panel la deja en el login. Va su enlace firmado de /valorar: allí escribe la suya y,
    // al enviarla, ve lo que le han puesto. Solo con el secreto interno (lo manda el trigger
    // al aprobar la reseña) y solo si el profesional fue de verdad uno de sus contactos.
    if (type === 'te_han_dejado_una_resena' && (isInternal || isService)
        && typeof data?.reviewed_user_id === 'string' && typeof data?.reviewer_user_id === 'string') {
      const adm = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
      const { data: yaValoro } = await adm.from('reviews').select('id')
        .eq('reviewer_id', data.reviewed_user_id).eq('reviewed_user_id', data.reviewer_user_id).limit(1).maybeSingle();
      if (!yaValoro) {
        const { data: reserva } = await adm.from('flash_bookings').select('id')
          .eq('created_by', data.reviewed_user_id).eq('professional_user_id', data.reviewer_user_id)
          .eq('source', 'particular').limit(1).maybeSingle();
        if (reserva) {
          const url = await firmarValoracion(data.reviewed_user_id, data.reviewer_user_id);
          if (url) data.valorar_url = url;
        }
      }
    }
    // El aviso del primer cobro vale para el mes de prueba de los dos planes:
    // el plan y su importe se leen de la suscripción, no se suponen.
    if (type === 'premium_primer_cobro' && data?.user_id) {
      const { data: sus, error: eSus } = await createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '')
        .from('suscripciones').select('plan').eq('user_id', data.user_id).maybeSingle();
      if (eSus) throw eSus;
      data.plan = sus?.plan;
    }

    const tmpl = TEMPLATES[type];
    if (!tmpl) return new Response(JSON.stringify({ error: `Unknown type: ${type}` }), { status: 400, headers: corsHeaders });

    // Tal como está en la solicitud, antes de ponerla legible: la usa la comprobación de bajas.
    const fechaSolicitud = String(data?.fecha ?? data?.event_date ?? '') || null;

    // Fecha del evento legible (4 dic 2026): "2027-01-09" o "09/01/2027" salían
    // tal cual en el correo; ahora "sábado 9 de enero de 2027".
    if (data && typeof data.event_date === 'string') {
      const iso = data.event_date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      const es = data.event_date.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
      const ymd = iso ? [iso[1], iso[2], iso[3]] : es ? [es[3], es[2], es[1]] : null;
      if (ymd) {
        const [y, mo, d] = ymd;
        const f = new Date(`${y}-${mo}-${d}T12:00:00Z`);
        if (!isNaN(f.getTime())) {
          data.event_date = f.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid' }).replace(',', '');
        }
      }
    }

    const { subject, html: rawHtml, to, replyTo } = tmpl(data);

    // Validate destination email before sending
    if (!to || !to.includes('@')) {
      return new Response(JSON.stringify({ error: 'Invalid recipient email' }), { status: 400, headers: corsHeaders });
    }

    // Confirmación al organizador: uno por oferta (pg_net puede reintentar).
    if (type === 'oferta_publicada_confirm' && data?.request_id && data?.user_id) {
      const dedupeConf = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
      const { error: reservaConf } = await dedupeConf.from('email_logs' as any).insert({
        user_id: data.user_id,
        type: `oferta_publicada_${data.request_id}`,
        sent_at: new Date().toISOString(),
      });
      if (reservaConf) {
        return new Response(JSON.stringify({ ok: true, skipped: 'ya_avisado' }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
    }

    // Oferta nueva: un email por profesional y oferta. El trigger llama vía
    // net.http_post (pg_net), que puede reintentar; se reserva en email_logs
    // (UNIQUE user_id+type+día) antes de enviar. Además, tope de 5 al día por
    // dirección para que una racha de ofertas no sature la bandeja.
    if (type === 'oferta_nueva' && data?.request_id && data?.user_id) {
      const dedupeClient = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
      const hace24h = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { count: hoy } = await dedupeClient.from('email_send_log' as any).select('id', { count: 'exact', head: true })
        .eq('type', 'oferta_nueva').eq('to_email', to).gte('sent_at', hace24h);
      if ((hoy ?? 0) >= 5) {
        return new Response(JSON.stringify({ ok: true, skipped: 'tope_diario' }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
      const { error: reserveError } = await dedupeClient.from('email_logs' as any).insert({
        user_id: data.user_id,
        type: `oferta_nueva_${data.request_id}`,
        sent_at: new Date().toISOString(),
      });
      if (reserveError) {
        return new Response(JSON.stringify({ ok: true, skipped: 'ya_avisado' }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
    }

    // Respuesta a una oferta: un email por candidatura (pg_net puede reintentar)
    // y tope de 10 al día por dirección si una racha de gente se apunta a la vez.
    if (type === 'oferta_respuesta' && data?.response_id && data?.user_id) {
      const dedupeResp = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
      const hace24hResp = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { count: hoyResp } = await dedupeResp.from('email_send_log' as any).select('id', { count: 'exact', head: true })
        .eq('type', 'oferta_respuesta').eq('to_email', to).gte('sent_at', hace24hResp);
      if ((hoyResp ?? 0) >= 10) {
        return new Response(JSON.stringify({ ok: true, skipped: 'tope_diario' }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
      const { error: reservaResp } = await dedupeResp.from('email_logs' as any).insert({
        user_id: data.user_id,
        type: `oferta_respuesta_${data.response_id}`,
        sent_at: new Date().toISOString(),
      });
      if (reservaResp) {
        return new Response(JSON.stringify({ ok: true, skipped: 'ya_avisado' }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
    }

    // Propuesta de acuerdo: un email por mensaje (un doble clic no lo repite).
    if (type === 'acuerdo_propuesto' && data?.message_id && data?.user_id) {
      const dedupeProp = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
      const { error: reservaProp } = await dedupeProp.from('email_logs' as any).insert({
        user_id: data.user_id,
        type: `acuerdo_propuesto_${data.message_id}`,
        sent_at: new Date().toISOString(),
      });
      if (reservaProp) {
        return new Response(JSON.stringify({ ok: true, skipped: 'ya_avisado' }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
    }

    // Acuerdo cancelado: un email por acuerdo (un doble clic no lo repite).
    if (type === 'acuerdo_cancelado' && data?.booking_id && data?.user_id) {
      const dedupeCanc = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
      const { error: reservaCanc } = await dedupeCanc.from('email_logs' as any).insert({
        user_id: data.user_id,
        type: `acuerdo_cancelado_${data.booking_id}`,
        sent_at: new Date().toISOString(),
      });
      if (reservaCanc) {
        return new Response(JSON.stringify({ ok: true, skipped: 'ya_avisado' }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
    }

    // Bolo cerrado: un email por candidatura confirmada (pg_net puede reintentar).
    if (type === 'oferta_aceptada' && data?.response_id && data?.user_id) {
      const dedupeAcep = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
      const { error: reservaAcep } = await dedupeAcep.from('email_logs' as any).insert({
        user_id: data.user_id,
        type: `oferta_aceptada_${data.response_id}`,
        sent_at: new Date().toISOString(),
      });
      if (reservaAcep) {
        return new Response(JSON.stringify({ ok: true, skipped: 'ya_avisado' }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
    }

    // Concurso: el aviso de "sesión aceptada" sale una vez por DJ. Un doble
    // clic en Aceptar del panel le mandó 4 emails iguales (13 oct 2026).
    if (type === 'concurso_aceptada') {
      const dedupe = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
      const hace24h = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { count: yaEnviado } = await dedupe.from('email_send_log' as any).select('id', { count: 'exact', head: true })
        .eq('type', 'concurso_aceptada').eq('to_email', to).gte('sent_at', hace24h);
      if (yaEnviado) {
        return new Response(JSON.stringify({ ok: true, skipped: 'ya avisado' }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
    }

    // Throttle de new_message: si el destinatario ya recibió un aviso de
    // mensaje nuevo en los últimos 2 minutos, no reenviar. Antes cada
    // mensaje de chat disparaba su propio email sin agrupar, así que una
    // ráfaga de varios mensajes seguidos del mismo remitente generaba un
    // email por cada uno (caso real: acedonu81@gmail.com, 2 emails en 72s,
    // 22 sep 2026). No afecta a mensajes reales espaciados en el tiempo.
    if (type === 'new_message' && !esBuzonXpeak(to)) {
      const throttleClient = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      );
      // 6 horas, no 2 minutos (19 oct 2026): en una conversación en directo
      // salía un email cada 2 minutos (12 en un día a la misma persona el 16
      // oct). Para lo inmediato ya están el push y el aviso dentro de la app.
      const twoMinAgo = new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString();
      // Particular (30 oct 2026): el tope era por destinatario, no por quien
      // escribe. Con 4 profesionales contestándole, solo avisaba el primero y
      // los otros 3 quedaban sin aviso (no tiene app ni push). Para ella el tope
      // es por profesional (el asunto lleva su nombre): como mucho 1 correo cada
      // 6 h por conversación, nunca uno por mensaje.
      let consultaRecent = throttleClient
        .from('email_send_log' as any)
        .select('id')
        .eq('to_email', to)
        .eq('type', 'new_message')
        .gte('sent_at', twoMinAgo);
      if (data?.particular) consultaRecent = consultaRecent.eq('subject', subject);
      const { data: recent } = await consultaRecent.limit(1).maybeSingle();
      if (recent) {
        return new Response(JSON.stringify({ ok: true, skipped: 'throttled' }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
    }

    // Dedupe de resena_pendiente por review_id: el trigger notify_admin_
    // review_pending llama a esta función vía net.http_post (pg_net), que
    // puede reintentar la petición HTTP. Caso real (13 sep 2026): 1 sola
    // fila insertada en reviews pero 2 emails "Nueva reseña pendiente"
    // enviados en 14 min — no fue doble-submit del formulario (solo 1 fila
    // en reviews), así que el duplicado vino del reintento de red del
    // trigger, no del cliente. Se reserva en email_logs (mismo mecanismo que
    // los crons de recordatorio) ANTES de enviar: si ya existe la fila para
    // este review_id, el insert falla por el UNIQUE y no se envía nada.
    // email_logs.user_id es NOT NULL y este email no tiene un destinatario
    // con cuenta (va a info@xpeak.es) — se usa reviewed_user_id (el
    // profesional reseñado, siempre presente en una reseña) solo como
    // clave, no como destinatario real del email.
    if (type === 'resena_pendiente' && data?.review_id && data?.reviewed_user_id) {
      const dedupeClient = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      );
      const { error: reserveError } = await dedupeClient.from('email_logs' as any).insert({
        user_id: data.reviewed_user_id,
        type: `resena_pendiente_${data.review_id}`,
        sent_at: new Date().toISOString(),
      });
      if (reserveError) {
        return new Response(JSON.stringify({ ok: true, skipped: 'duplicate_review' }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
    }

    // Check email opt-out (skip for admin-only emails sent to XPEAK)
    // Los que salen siempre, con el porqué, en _shared/saleAunqueEsteDeBaja.ts.
    if (!esBuzonXpeak(to) && !saleAunqueEsteDeBaja(type)) {
      const optOutClient = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      );
      // Por user_id si viene resuelto; si no, por email del destinatario (los
      // crons solo mandan el email). Antes solo se miraba con user_id y con
      // .single(), que falla con varios perfiles: el opt-out se ignoraba.
      const resolvedUserId = data?.user_id ?? data?.professional_user_id ?? null;
      const { data: optedOut } = await optOutClient
        .rpc('email_opted_out', { p_user_id: resolvedUserId, p_email: to });
      // De baja, pero es la respuesta a una solicitud que hizo después: esa sí le llega.
      // En un mensaje o una propuesta, el profesional es quien llama; nunca un dato del correo.
      const cual = optedOut ? queSolicitud(type, {
        fecha: fechaSolicitud, modo: data?.modo, servidor: isTrusted,
        profesional: callerId ?? (type === 'booking_status_update' ? data?.professional_user_id ?? null : null),
      }) : null;
      const { data: laEspera } = cual ? await optOutClient.rpc('correo_de_solicitud_permitida', { p_email: to, ...cual }) : { data: false };
      if (optedOut && laEspera !== true) {
        return new Response(JSON.stringify({ ok: true, skipped: 'opt_out' }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
    }

    // Replace unsubscribe URL with signed token (prevents email enumeration)
    const token = await signEmail(to);
    const unsubUrl = `https://xpeak.es/baja-emails?token=${token}&e=${encodeURIComponent(to)}`;
    const html = rawHtml.replaceAll(UNSUB_PLACEHOLDER, unsubUrl);

    // La cabecera List-Unsubscribe va a la función, no a la página: Gmail hace
    // un POST directo (one-click) y la web respondía 405, así que su botón
    // "Cancelar suscripción" no daba de baja a nadie (14 oct 2026).
    const unsubOneClick = `${Deno.env.get('SUPABASE_URL')}/functions/v1/email-unsubscribe?token=${token}&e=${encodeURIComponent(to)}`;
    await sendMail(to, subject, html, replyTo, esBuzonXpeak(to) ? undefined : unsubOneClick);

    // Log para el panel admin ("control absoluto" — 12 sep 2026): qué email
    // se le mandó a quién, con el HTML tal cual salió. No debe tumbar el
    // envío si falla — el correo ya salió, perder solo el registro es un mal
    // menor frente a decirle al usuario que su email no se envió.
    try {
      const logClient = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      );
      await logClient.from('email_send_log' as any).insert({
        user_id: data?.user_id ?? data?.professional_user_id ?? null,
        to_email: to,
        type,
        subject,
        // La llave del panel de una invitación no se guarda en el registro.
        html: String(type).startsWith('invitacion_') ? html.replace(/#t=[A-Za-z0-9_.-]+/g, '#t=oculta') : taparLlaves(html),
      });
    } catch (logErr) {
      console.warn('[send-email] log failed:', logErr);
    }

    return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (e) {
    console.error('[send-email]', e);
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
}
