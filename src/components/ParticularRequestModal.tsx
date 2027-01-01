import { ESTILOS_MUSICA, PIDE_MUSICA, alternarEstilo } from '@/lib/musicaSolicitud';
import { lazy, Suspense, useEffect, useId, useRef, useState } from 'react';
import { marcaFormulario } from '@/lib/formularioEnPagina';
import { X, Send, CheckCircle, PartyPopper, Sparkles } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { faltanDatos, mensajeFaltan, detalleSolicitud, SERVICIO_ORGANIZA } from '@/lib/solicitudCompleta';
import CamposPersonasHorario from '@/components/CamposPersonasHorario';
import { normalizarTelefono } from '@/lib/telefonoSolicitud';
import { metaLead } from '@/lib/metaPixel';
import { logEvent } from '@/lib/track';
import NotaDesplazamiento from '@/components/NotaDesplazamiento';
import { esTraficoAds, origenAds } from '@/lib/traficoAds';
import { guardarBorrador } from '@/lib/borradorSolicitud';
import { alQuitarCopia, marcaEscrito, recogerEscrito } from '@/lib/escritoTemprano';
import { invitacionesAnunciadas } from '@/invitaciones/activo';
import { ofertaEscondida } from '@/invitaciones/oferta';
import AvisoInvitacion from '@/invitaciones/venta/AvisoInvitacion';
import { esEnMadrid } from '@/lib/localTrasSolicitud';
import KomvoBanner from '@/components/dashboard/views/KomvoBanner';

// Solo se descarga si las invitaciones están anunciadas.
const OfertaInvitacion = lazy(() => import('@/invitaciones/venta/OfertaInvitacion'));

/**
 * "Soy particular" de la landing (Ficha XDS 73,6, aprobada 11 oct 2026; reparto
 * automático y chat por enlace 17 oct 2026).
 *
 * El particular no se registra: elige qué necesita, pone su ciudad, su nombre y
 * su email. La función particular-solicitud le crea una cuenta sin contraseña,
 * manda la solicitud a los profesionales de ese oficio (con email a cada uno) y,
 * cuando uno acepta, el particular recibe un enlace que entra directo al chat.
 * Si la función falla, cae al INSERT anónimo de antes (lead genérico sin
 * profesional asignado, que se reparte a mano): es el único INSERT anónimo que
 * permite la RLS desde el 9 sep ("Anon can insert generic leads only").
 *
 * 18 oct 2026: fecha y ciudad obligatorias y nada se reparte hasta que el
 * particular pulsa "Confirmar y enviar" en su email (página /solicitud-confirmada).
 * Desde el 14 dic 2026 eso solo pasa si el correo ya tiene cuenta; si no, sale al momento.
 *
 * La marca [Particular] al inicio de event_description es lo que mide la
 * death line de la ficha (menos de 10 en 30 días = no se construye el cobro).
 */

// 9 dic 2026: a la vista solo lo que se pide para una fiesta, con el mago y el
// animador en 2º lugar; el resto detrás de "Más". El valor sigue siendo
// 'Animación' (lo usa particular-solicitud), pero se enseña "Mago o animador":
// antes nadie encontraba al mago.
const SERVICIOS_FIESTA = ['DJ', 'Animación', 'Fotógrafo / vídeo', 'Música en directo', 'Catering'];
const SERVICIOS_MAS = ['Disco móvil', 'Camareros', 'Food truck', 'Azafatas', 'Alquiler de equipo', 'Limpieza'];
const ETIQUETA_SERVICIO: Record<string, string> = { 'Animación': 'Mago o animador' };
const etiquetaServicio = (s: string) => ETIQUETA_SERVICIO[s] ?? s;
// "Varios / no lo sé" fuera (30 oct 2026): dejaba entrar solicitudes sin saber
// a quién mandarlas (caso Patricia). Quien no lo tiene claro tiene
// "organizadlo vosotros" (Madrid) o elige uno y lo explica en las notas.

// Cómo se nombra a quien recibe la solicitud en la frase "a dónde va".
const DESTINO: Record<string, string> = {
  'DJ': 'DJs', 'Disco móvil': 'discos móviles', 'Música en directo': 'grupos de música en directo',
  'Fotógrafo / vídeo': 'fotógrafos y videógrafos', 'Camareros': 'camareros', 'Catering': 'empresas de catering',
  'Food truck': 'food trucks', 'Animación': 'magos y animadores', 'Azafatas': 'azafatas', 'Alquiler de equipo': 'empresas de alquiler de equipo', 'Limpieza': 'empresas de limpieza',
};

const EVENT_TYPES = [
  // Primero lo que más se pide (cumpleaños y fiestas pequeñas).
  'Cumpleaños', 'Fiesta privada', 'Boda', 'Comunión', 'Bautizo',
  'Despedida', 'Aniversario', 'Navidad / Nochevieja', 'Cena de empresa',
];

// Sugerencias de ciudad: se puede escribir otra, pero así casi nadie pone basura.
const CIUDADES = [
  'Madrid', 'Barcelona', 'Valencia', 'Sevilla', 'Zaragoza', 'Málaga', 'Murcia', 'Palma',
  'Las Palmas de Gran Canaria', 'Bilbao', 'Alicante', 'Córdoba', 'Valladolid', 'Vigo', 'Gijón',
  'A Coruña', 'Granada', 'Vitoria', 'Elche', 'Santa Cruz de Tenerife', 'Oviedo', 'Pamplona',
  'Almería', 'San Sebastián', 'Santander', 'Burgos', 'Castellón', 'Albacete', 'Logroño',
  'Badajoz', 'Salamanca', 'Huelva', 'Marbella', 'Tarragona', 'León', 'Cádiz', 'Jaén',
  'Ourense', 'Girona', 'Lleida', 'Cáceres', 'Toledo', 'Guadalajara', 'Torrejón de Ardoz',
  'Alcalá de Henares', 'Móstoles', 'Fuenlabrada', 'Leganés', 'Getafe', 'Alcorcón',
];

const hoy = () => new Date().toISOString().slice(0, 10);

const BUDGETS = ['Menos de 300 €', '300 a 600 €', '600 a 1.000 €', 'Más de 1.000 €', 'No lo sé'];

// "Falta…" corto para la barra fija del botón: con 9 datos obligatorios la frase
// entera ocupaba media pantalla. Y si no falta ningún dato pero el email o el
// teléfono no valen, lo dice (antes el botón seguía gris sin explicar por qué).
export function avisoPendiente(faltan: string[], ok: { email: boolean; ciudad: boolean; telefono: boolean; casilla?: boolean }): string {
  if (faltan.length > 2) {
    const resto = faltan.length - 2;
    return `Falta ${faltan.slice(0, 2).join(', ')} y ${resto} ${resto === 1 ? 'dato' : 'datos'} más.`;
  }
  if (faltan.length) return mensajeFaltan(faltan);
  if (!ok.email) return 'Revisa tu email: falta algo (por ejemplo, @gmail.com).';
  if (!ok.ciudad) return 'Escribe la ciudad del evento.';
  if (!ok.telefono) return 'Revisa el WhatsApp (9 cifras) o déjalo en blanco.';
  if (ok.casilla === false) return 'Marca la casilla del WhatsApp o deja el número en blanco.';
  return '';
}

// Dónde se queda quien abre el formulario (7 dic 2026): solo se medía desde /auth. Va como
// cta_click porque log_analytics_event tiene una lista cerrada de nombres. Solo el nombre
// del campo, nunca lo que se escribe. Consulta: detalle like 'formulario %'.
function medir(detalle: string) {
  void logEvent('cta_click', location.pathname, `formulario ${detalle} ads=${esTraficoAds() ? 'si' : 'no'}`);
}

export interface ParticularRequestProps {
  /** Dibujado dentro de la página (cabecera de las landings de Ads), sin ventana ni pasos. */
  enLinea?: boolean;
  /** Dentro de la página pero con los dos pasos y la elección de oficio (/pedir). */
  incrustado?: boolean;
  /** Viene del panel de su invitación: ya la tiene, no se le ofrece otra. */
  desdeInvitacion?: boolean;
  onClose: () => void;
  // Para medir desde dónde llega la solicitud (p. ej. /auth) sin tocar la fila.
  onEnviado?: () => void;
  // Para abrirlo ya rellenado desde una página concreta (p. ej. /contratar-dj/madrid).
  inicial?: { service?: string; location?: string; eventType?: string; date?: string; horario?: string; mensaje?: string };
  // Solicitud directa (10 dic 2026): desde el perfil público o una tarjeta del
  // directorio, sin cuenta. Le llega solo a este profesional, por el chat.
  profesional?: { userId: string; nombre: string; servicio: string };
}

export default function ParticularRequestModal({ onClose, onEnviado, inicial, enLinea, incrustado, profesional, desdeInvitacion }: ParticularRequestProps) {
  // Cada etiqueta va unida a su campo: tocarla lleva a escribir y los lectores de pantalla la leen.
  const uid = useId();
  const idDe = (campo: string) => `${uid}-${campo}`;
  const [form, setForm] = useState({
    name: '', email: '', eventType: inicial?.eventType ?? '', service: profesional?.servicio ?? inicial?.service ?? '', date: inicial?.date ?? '', location: inicial?.location ?? '',
    personas: '', horario: inicial?.horario ?? '', budget: '', message: inicial?.mensaje ?? '', website: '', phone: '',
    // Dónde quiere los presupuestos (4 dic 2026, opción A elegida por Daniel).
    canal: 'whatsapp' as 'whatsapp' | 'email',
  });
  // Estilos de música que pide (obligatorio para el DJ: se reparte por estilo y ciudad).
  const [musica, setMusica] = useState<string[]>([]);
  // Casilla del WhatsApp (1 ene 2027): nunca viene marcada.
  const [aceptaWa, setAceptaWa] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [enviadas, setEnviadas] = useState<number | null>(null);
  // La función pide confirmar el email antes de repartir (18 oct 2026).
  const [avisaInvitacion] = useState(() => !enLinea && !desdeInvitacion && invitacionesAnunciadas() && !ofertaEscondida());
  const [verificar, setVerificar] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  // Abierto desde una página de un oficio (p. ej. un anuncio de DJ, 1 dic 2026): se
  // enseña solo ese oficio con "Cambiar"; la lista completa, solo si la pide.
  const [verOficios, setVerOficios] = useState(!inicial?.service && !profesional);
  const [verMas, setVerMas] = useState(!!inicial?.service && SERVICIOS_MAS.includes(inicial.service));
  // Dos pasos (5 dic 2026, auditoría de las páginas de Google Ads): primero la fiesta,
  // luego los detalles y el contacto. Con los 9 campos en una sola pantalla nadie de Ads
  // llegó a enviar. El tipo de evento que viene de la página (p. ej. cumpleaños) no se
  // vuelve a preguntar.
  // 9 dic 2026: si la página ya trae oficio, tipo, fecha y ciudad (anuncio de cumpleaños),
  // se salta el paso 1: antes pedía la fecha otra vez aunque ya la hubiera puesto arriba.
  const [paso, setPaso] = useState<1 | 2>(() => {
    if (enLinea) return 2;
    if (!inicial?.service || profesional) return 1;
    const f = faltanDatos({ name: '', contact: '', date: inicial.date ?? '', location: inicial.location ?? '', eventType: inicial.eventType ?? '', personas: '', horario: '' }, { pideTipo: true });
    return f.every(x => x === 'tu nombre' || x === 'un email o teléfono válido') ? 2 : 1;
  });
  // Sin tipo desde la página, se elige (14 dic 2026: "Otro" no vale para nada y se quitó).
  const tipoFijo = !!inicial?.eventType;
  // Dibujado en la página va todo en una pantalla: lo que la página no trae se pregunta aquí.
  // Antes el oficio y la ciudad solo salían en el paso 1 y sin ellos no se podía enviar (23 dic 2026).
  const pideOficio = paso === 1 || (!!enLinea && !inicial?.service && !profesional);
  const pideCiudad = !!enLinea && !inicial?.location;
  // El aviso de "Falta…" solo sale cuando la persona ya ha tocado algo: antes salía
  // nada más abrir, porque la ciudad viene rellena desde la página.
  const [tocado, setTocado] = useState(false);

  // Lo escrito queda guardado aunque no se envíe (14 dic 2026). Solo cuando la persona
  // ha tocado algo, no con lo que la página ya trae relleno.
  const borrador = useRef<Parameters<typeof guardarBorrador>[0] | null>(null);
  useEffect(() => {
    if (!tocado || status === 'done' || form.website) return;
    borrador.current = { ...form, musica: musica.join(', '), profesional: profesional?.nombre };
    const guardar = () => { if (borrador.current) { guardarBorrador(borrador.current, false); borrador.current = null; } };
    const espera = window.setTimeout(guardar, 700);
    window.addEventListener('pagehide', guardar);
    return () => { clearTimeout(espera); window.removeEventListener('pagehide', guardar); };
  }, [form, musica, tocado, status]); // eslint-disable-line react-hooks/exhaustive-deps

  const medidos = useRef(new Set<string>());
  const medirUna = (d: string) => { if (!medidos.current.has(d)) { medidos.current.add(d); medir(d); } };
  // 18 dic 2026: /pedir lleva el formulario dibujado en la página, así que «abre» era una visita,
  // no un clic. Va aparte (abre incrustado) para que el embudo no mezcle visitas con aperturas.
  useEffect(() => { if (!enLinea) medirUna(profesional ? `abre directa servicio=${profesional.servicio}` : incrustado ? `abre incrustado servicio=${inicial?.service ?? 'ninguno'}` : `abre servicio=${inicial?.service ?? 'ninguno'}`); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Al cambiar de paso, arriba del todo: si no, el 2 se abría por la mitad.
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => { if (panel.current) panel.current.scrollTop = 0; }, [paso]);
  const cerrar = () => { if (status !== 'done') medir(`cierra paso=${paso}`); onClose(); };

  const set = (k: string, v: string) => { if (k !== 'website') { medirUna(`campo=${k}`); if (k === 'service') medirUna(`servicio elegido=${v}`); } setTocado(true); setForm(f => ({ ...f, [k]: v })); };
  const elegirMusica = (e: string) => { medirUna('campo=musica'); setTocado(true); setMusica(m => alternarEstilo(m, e)); };
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
  const ciudadOk = /\p{L}{3}/u.test(form.location.trim());
  // El WhatsApp es opcional (9 dic 2026): vacío vale; si lo escribe, tiene que ser válido.
  const phoneOk = form.phone.trim() === '' || normalizarTelefono(form.phone) !== null;
  const casillaOk = form.phone.trim() === '' || aceptaWa;
  // Sin todos los datos no se manda nada a nadie (20 oct 2026): oficio, tipo de evento, fecha
  // futura, ciudad, nombre real y email válido.
  const faltan = [
    ...(form.service ? [] : ['qué profesional necesitas']),
    ...faltanDatos({ name: form.name, contact: form.email, date: form.date, location: form.location, eventType: form.eventType, personas: form.personas, horario: form.horario }, { pideTipo: true }),
  ];
  const organiza = form.service === SERVICIO_ORGANIZA;
  if (organiza && ciudadOk && !/madrid/i.test(form.location)) faltan.push('que el evento sea en Madrid (de momento)');
  const listo = faltan.length === 0 && ciudadOk && emailOk && phoneOk && casillaOk;
  // Paso 1 corto (7 dic 2026): oficio, fecha, tipo y ciudad. Música, personas y horario
  // siguen siendo obligatorios, pero se piden en el 2.
  const DEL_PASO_2 = ['tu nombre', 'un email o teléfono válido'];
  const faltan1 = faltan.filter(f => !DEL_PASO_2.includes(f));
  // En la página todo se ve a la vez: el aviso incluye también la fecha.
  const faltan2 = enLinea ? faltan : faltan.filter(f => DEL_PASO_2.includes(f));
  const paso1Listo = faltan1.length === 0 && ciudadOk;

  // El botón siempre se puede pulsar (14 dic 2026): apagado, pulsarlo no hacía nada.
  // Si falta algo, lleva al primer campo que falta.
  function irAlQueFalta(formEl: HTMLFormElement) {
    setTocado(true);
    const pendiente: [boolean, string][] = [
      [!form.service, 'service'], [!form.date || faltan.includes('la fecha del evento'), 'date'],
      [!ciudadOk, 'location'], [faltan.includes('el tipo de evento'), 'eventType'],
      [faltan.includes('tu nombre'), 'name'], [!emailOk, 'email'], [!phoneOk, 'phone'], [!casillaOk, 'acepta_whatsapp'],
    ];
    for (const [falta, campo] of pendiente) {
      const el = falta ? formEl.querySelector<HTMLElement>(`[data-campo="${campo}"]`) : null;
      if (!el) continue;
      el.closest('details')?.setAttribute('open', '');
      el.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
      el.focus({ preventScroll: true });
      medir(`falta ${campo}`);
      return;
    }
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); void enviar(e.currentTarget); };

  async function enviar(formEl: HTMLFormElement) {
    // Al pasar al 2 el aviso vuelve a esperar a que escriba: si no, salía "Falta tu nombre" nada más llegar.
    if (paso === 1) {
      if (paso1Listo) { medirUna('paso2'); setPaso(2); setTocado(false); } else irAlQueFalta(formEl);
      return;
    }
    if (!listo) { irAlQueFalta(formEl); return; }
    // Honeypot: campo oculto que un humano nunca rellena, pero un bot sí.
    if (form.website.trim()) { onClose(); return; }
    setStatus('sending');

    const tipo = form.eventType;
    const { data: res, error: fnError } = await supabase.functions.invoke('particular-solicitud', {
      body: { ...form, canal: form.phone.trim() ? 'whatsapp' : 'email', acepta_whatsapp: aceptaWa, eventType: tipo, musica: musica.join('|'), profesional_id: profesional?.userId, origen: origenAds() },
    });

    if (fnError || !res?.ok) {
      // La función puede rechazar con un motivo claro (email falso, demasiadas
      // solicitudes): se enseña. Un fallo técnico cae al lead genérico de antes.
      const motivo = await motivoDeError(fnError, res);
      if (motivo) { medir('error'); setStatus('error'); setErrorMsg(motivo); return; }
      const ok = await enviarComoLeadGenerico(tipo);
      if (!ok) { medir('error'); setStatus('error'); return; }
    } else {
      setVerificar(!!res.verificar);
      setEnviadas(typeof res.enviadas === 'number' ? res.enviadas : null);
    }

    setStatus('done');
    borrador.current = null;
    guardarBorrador({ ...form, musica: musica.join(', '), profesional: profesional?.nombre }, true);
    medir('enviado');
    // Paso "Envían la solicitud" del embudo del panel (11 dic 2026).
    void logEvent('flash_request', location.pathname, form.service);
    onEnviado?.();
    if (typeof window !== 'undefined') {
      metaLead('Solicitud particular', form.service);
      (window as any).gtag?.('event', 'generate_lead', { lead_type: profesional ? 'particular_directa' : 'particular', service: form.service });
      // Conversión de Google Ads (1 dic 2026): se cuenta al enviar, en la misma visita
      // del clic en el anuncio. La de /solicitud-confirmada llega desde el email, a
      // menudo en otro navegador, y Ads no la puede atribuir.
      (window as any).gtag?.('event', 'solicitud_particular_enviada', { service: form.service });
      // Conversión propia de Google Ads (5 dic 2026), la principal de la campaña.
      (window as any).gtag?.('event', 'conversion', { send_to: 'AW-18308337697/QIu_CKfawcUdEKGgjJpE', value: 20, currency: 'EUR' });
    }
  }

  // Lo que se escribió, eligió o pulsó en la copia ya pintada, antes de que cargara la app (31 dic 2026).
  const formRef = useRef<HTMLFormElement>(null);
  const enviarAhora = useRef(enviar);
  enviarAhora.current = enviar;
  const [pulsado, setPulsado] = useState(false);
  useEffect(() => {
    if (!enLinea) return;
    return recogerEscrito((campo, valor) => {
      if (campo === 'enviar') setPulsado(true);
      else if (campo === 'musica') elegirMusica(valor);
      else if (campo === 'mas') formRef.current?.querySelector('details')?.toggleAttribute('open', !!valor);
      else set(campo, campo === 'message' ? valor.slice(0, 600) : valor);
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Pulsó el botón antes de tiempo: es el mismo envío, en cuanto se ve este formulario.
  useEffect(() => {
    if (!pulsado) return;
    return alQuitarCopia(() => { setPulsado(false); if (formRef.current) void enviarAhora.current(formRef.current); });
  }, [pulsado]);

  // Mensaje de error que la función quiso enseñar al usuario (400/429), si lo hay.
  async function motivoDeError(fnError: unknown, res: { error?: string } | null): Promise<string | null> {
    if (res?.error) return res.error;
    const ctx = (fnError as { context?: Response } | null)?.context;
    if (ctx && ctx.status >= 400 && ctx.status < 500) {
      try { const j = await ctx.clone().json(); return typeof j?.error === 'string' ? j.error : null; } catch { return null; }
    }
    return null;
  }

  async function enviarComoLeadGenerico(tipo: string): Promise<boolean> {
    // Si falla la directa, el aviso al admin dice a quién iba para pasársela a mano.
    const extras = [profesional && `Directa a ${profesional.nombre}`, form.budget && `Presupuesto: ${form.budget}`, form.message.trim()].filter(Boolean).join(' · ');
    const payload = {
      professional_name: `Solicitud particular: ${form.service}`,
      professional_role: 'general',
      requester_name: form.name.trim(),
      requester_contact: form.email.trim(),
      event_date: form.date,
      event_location: form.location.trim(),
      event_description: `${detalleSolicitud(form.personas, form.horario)}${musica.length ? ` [Música: ${musica.join(', ')}]` : ''} [Particular] [${tipo}] [${form.service}] ${extras}`.trim(),
      agreed_price: null,
      status: 'pending',
      created_by: null,
    };
    const { error } = await supabase.from('flash_bookings' as any).insert(payload);
    if (error) { console.warn('[ParticularRequestModal] insert failed:', error); return false; }
    supabase.functions.invoke('send-email', { body: { type: 'flash_booking', data: payload } })
      .catch((err: unknown) => console.warn('[ParticularRequestModal] admin email failed:', err));
    supabase.functions.invoke('send-email', { body: { type: 'flash_booking_confirm', data: payload } })
      .catch((err: unknown) => console.warn('[ParticularRequestModal] confirm email failed:', err));
    return true;
  }

  const labelCls = 'text-xs font-bold uppercase tracking-wide mb-1 block';
  const inputCls = 'nightlife-input text-base !py-2.5 w-full';

  const destino = DESTINO[form.service];
  const ciudad = form.location.trim();

  const campoCiudad = (
                <div>
                  <label htmlFor={idDe('location')} className={labelCls} style={{ color: '#222' }}>Ciudad del evento *</label>
                  <input id={idDe('location')} data-campo="location" value={form.location} onChange={e => set('location', e.target.value)} list={idDe('ciudades')}
                    placeholder="Madrid, Valencia..." autoComplete="address-level2" className={inputCls} required minLength={3} />
                  <datalist id={idDe('ciudades')}>
                    {CIUDADES.map(c => <option key={c} value={c} />)}
                  </datalist>
                </div>
  );

  const campoWhatsApp = (
              <div>
                <label htmlFor={idDe('phone')} className={labelCls} style={{ color: '#222' }}>Tu WhatsApp <span className="normal-case font-medium" style={{ color: '#555' }}>(opcional, para recibir los presupuestos más rápido)</span></label>
                <input id={idDe('phone')} type="tel" data-campo="phone" value={form.phone} onChange={e => set('phone', e.target.value)}
                  placeholder="600 000 000" autoComplete="tel" inputMode="tel" className={inputCls} />
                {!phoneOk && <p className="text-[0.75rem] mt-1" style={{ color: '#B45309' }}>Escribe un número válido, por ejemplo 600 000 000, o déjalo en blanco.</p>}
                {form.phone.trim() !== '' && (
                  <label className="flex items-start gap-2.5 mt-2 py-1 cursor-pointer text-xs leading-snug" style={{ color: '#374151' }}>
                    <input type="checkbox" data-campo="acepta_whatsapp" checked={aceptaWa}
                      onChange={e => { medirUna('campo=acepta_whatsapp'); setTocado(true); setAceptaWa(e.target.checked); }}
                      className="mt-0.5 w-5 h-5 flex-shrink-0 accent-[#B8941E]" />
                    <span>Quiero recibir por WhatsApp los avisos de XPEAK sobre mi evento. Tu número no se compartirá con {form.service === 'DJ' ? 'ningún DJ' : 'ningún profesional'} sin tu permiso.</span>
                  </label>
                )}
              </div>
  );

  const avisos = (
    <>
            {(form.service === 'DJ' || form.service === 'Disco móvil') && (paso === 1 || enLinea) && (
              <NotaDesplazamiento nombre={profesional?.nombre} />
            )}

            {/* En todos los eventos y justo antes de enviar (1 ene 2027; antes, solo cumpleaños). En vez de
                una ventana de «¿seguro?»: dice qué trabajo empieza al enviar, sin añadir un paso. */}
            {form.service && !organiza && (paso === 2 || enLinea) && (
              <p className="text-xs mt-4 rounded-lg px-3 py-2 leading-relaxed" style={{ background: '#FBF3DD', color: '#5c4500' }}>
                <strong>{profesional
                  ? `${profesional.nombre} mirará su agenda y te preparará un precio.`
                  : 'Los profesionales que la reciban mirarán su agenda y te prepararán un precio.'}</strong>{' '}
                Si cambian los planes, {profesional ? 'avísale por el chat.' : 'puedes cancelarla desde el correo que te enviamos.'}
              </p>
            )}

            {/* A dónde va lo que se manda: cambia según lo que elige. */}
            <p className="text-xs mt-4 rounded-lg px-3 py-2" style={{ background: 'rgba(22,163,74,0.08)', color: '#14532d' }}>
              {profesional
                ? <>Solo le llega a <strong>{profesional.nombre}</strong> y te contesta por el chat de XPEAK.</>
                : organiza
                ? 'Lo recibe nuestro equipo y te escribimos para entender qué quieres y contarte el precio antes de empezar. No hay ningún cobro hasta que lo aceptes.'
                : destino
                ? <>Se lo enviamos directamente a <strong>{destino}</strong>{ciudad ? <> que trabajen en <strong>{ciudad}</strong> o se desplacen hasta allí</> : ''}. Cuando uno diga que sí, habláis por el chat de XPEAK.</>
                : 'Elige qué necesitas y se lo enviamos directamente a los profesionales de ese oficio. Te avisamos por email cuando uno diga que sí.'}
            </p>

            <p className="text-[0.65rem] leading-snug mt-3 text-center" style={{ color: '#6b7280' }}>
              Usamos tu email (y tu WhatsApp, si lo das) solo para esto y para que hables con el profesional.{' '}
              <a href="/privacidad" className="underline">Privacidad</a>
            </p>
    </>
  );

  const barraEnviar = (
            <div className={`${enLinea ? '' : 'sticky bottom-0 z-10 '}-mx-6 px-6 pt-3 pb-5 mt-3 rounded-b-2xl`}
              style={{ background: '#fff', boxShadow: enLinea ? 'none' : '0 -10px 14px -12px rgba(0,0,0,0.35)' }}>
              {status === 'error' && (
                <p className="text-xs mb-2" style={{ color: '#b91c1c' }}>
                  {errorMsg ?? 'No se ha podido enviar. Prueba otra vez en un momento.'}
                </p>
              )}
              {tocado && (paso === 1 ? !paso1Listo : !listo) && (
                <p className="text-xs mb-2 text-center font-bold" style={{ color: '#B45309' }}>
                  {paso === 1
                    ? avisoPendiente(faltan1, { email: true, ciudad: ciudadOk, telefono: true })
                    : avisoPendiente(faltan2, { email: emailOk, ciudad: ciudadOk, telefono: phoneOk, casilla: casillaOk })}
                </p>
              )}
              <button type="submit" disabled={status === 'sending'}
                className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-black text-base transition-all disabled:opacity-70`}
                style={{ background: 'linear-gradient(135deg,#D4AF37,#B8941E)', color: '#000' }}>
                {paso === 1
                  ? 'Continuar'
                  : <><Send size={16} /> {status === 'sending' ? 'Enviando...' : enLinea ? (form.service === 'DJ' ? 'Pedir mi DJ gratis' : 'Pedir presupuesto gratis') : 'Enviar'}</>}
              </button>
            </div>
  );

  const contenido = (
      <>
        {status === 'done' ? (
          <div className="text-center pt-6 pb-12">
            <CheckCircle size={44} className="mx-auto mb-4" style={{ color: '#22c55e' }} />
            {verificar ? (
              <>
                <h3 className="text-lg font-black mb-2" style={{ color: '#111' }}>Último paso, {form.name.trim().split(' ')[0]}</h3>
                <p className="text-sm mb-2" style={{ color: '#333' }}>
                  Te hemos mandado un email a <strong>{form.email.trim()}</strong>.
                </p>
                <p className="text-sm mb-6" style={{ color: '#333' }}>
                  Pulsa <strong>Confirmar y enviar</strong> en ese correo y {organiza ? 'se lo pasamos a nuestro equipo' : profesional ? <>se lo mandamos a <strong>{profesional.nombre}</strong></> : 'se lo mandamos a los profesionales'}. Si no lo ves, mira en spam.
                </p>
              </>
            ) : organiza ? (
              <>
                <h3 className="text-lg font-black mb-2" style={{ color: '#111' }}>Recibido, {form.name.trim().split(' ')[0]}</h3>
                <p className="text-sm mb-6" style={{ color: '#333' }}>
                  Te escribimos a <strong>{form.email.trim()}</strong> para entender qué necesitas y contarte el precio. No tienes que hacer nada más.
                </p>
              </>
            ) : (
              <>
                <h3 className="text-lg font-black mb-2" style={{ color: '#111' }}>Enviado, {form.name.trim().split(' ')[0]}</h3>
                <p className="text-sm mb-2" style={{ color: '#333' }}>
                  {profesional
                    ? <>Se lo hemos mandado a <strong>{profesional.nombre}</strong>.</>
                    : enviadas
                    ? `Se lo hemos mandado a ${enviadas} ${enviadas === 1 ? 'profesional' : 'profesionales'}${destino ? ` (${destino})` : ''}.`
                    : 'Estamos buscando a quién mandárselo.'}
                </p>
                <p className="text-sm mb-6" style={{ color: '#333' }}>
                  {profesional ? 'Cuando te conteste' : 'Cuando uno diga que sí'}, te escribimos a <strong>{form.email.trim()}</strong> con un botón para {profesional ? 'hablar por el chat' : 'hablar con él'}. No tienes que hacer nada más.
                </p>
              </>
            )}
            {/* Si falta confirmar el correo no sale: la solicitud aún no se ha enviado y no hay que distraer. */}
            {!organiza && !verificar && !desdeInvitacion && invitacionesAnunciadas() && (
              <Suspense fallback={null}>
                <OfertaInvitacion solicitud={{ evento: form.eventType, fecha: form.date, ciudad: form.location, hora: form.horario }} />
              </Suspense>
            )}
            {/* Debajo de la invitación (Daniel, 30 dic 2026). Tampoco sale si falta confirmar el correo. */}
            {!organiza && !verificar && esEnMadrid(form.location) && <KomvoBanner origen="solicitud" trasSolicitud className="mt-5 mb-6" />}
            {!enLinea && !incrustado && (
            <button onClick={onClose} className="mt-5 px-6 py-2.5 rounded-xl text-sm font-bold"
              style={{ background: '#f5f4f0', border: '1px solid rgba(0,0,0,0.08)', color: '#222' }}>
              Cerrar
            </button>
            )}
          </div>
        ) : (
          // noValidate: lo que falta lo dice el aviso de abajo («Falta…») y el botón no se
          // activa sin ello. La validación del navegador no puede señalar un campo que
          // está dentro del desplegable cerrado y bloqueaba el envío sin avisar (10 dic 2026).
          <form ref={formRef} onSubmit={handleSubmit} noValidate {...(enLinea ? marcaEscrito() : {})}>
            {/* Honeypot anti-bot: invisible para humanos, los bots lo rellenan */}
            <input type="text" name="website" data-campo="website" value={form.website} onChange={e => set('website', e.target.value)}
              tabIndex={-1} autoComplete="off" aria-hidden="true"
              style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }} />
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(212,175,55,0.12)', border: '1px solid rgba(212,175,55,0.25)', color: '#8A6D0F' }}>
                <PartyPopper size={15} />
              </div>
              <h3 className="text-lg font-black" style={{ color: '#111' }}>{enLinea ? (inicial?.service === 'DJ' ? 'Pide tu DJ gratis' : 'Pide presupuesto gratis') : profesional ? `Escríbele a ${profesional.nombre}` : paso === 2 ? 'Último paso: ¿dónde te escribimos?' : '¿Qué necesitas?'}</h3>
            </div>
            <p className="text-xs mb-4" style={{ color: '#333' }}>
              {enLinea ? `Te contestan ${inicial?.service === 'DJ' ? 'los DJs' : 'los profesionales'} que tienen la fecha libre.` : profesional ? `Paso ${paso} de 2 · Sin registrarte. Cuéntale tu fiesta y te contesta por el chat.` : `Paso ${paso} de 2 · Gratis, sin registro ni compromiso.`}
            </p>

            {avisaInvitacion && paso === 1 && <AvisoInvitacion trasEnviar={!organiza} />}

            {/* 1. Qué necesita: botones grandes, un toque. */}
            {paso === 1 && !verOficios && !profesional && (
              <div className="flex items-center justify-between gap-3 mb-4 px-3 py-3 rounded-xl"
                style={{ background: 'linear-gradient(135deg,#D4AF37,#B8941E)', border: '2px solid #8A6D0F' }}>
                <span className="text-sm font-bold" style={{ color: '#000' }}>Pides: {etiquetaServicio(form.service)}{tipoFijo && form.eventType ? ` · ${form.eventType}` : ''}</span>
                <button type="button" onClick={() => setVerOficios(true)}
                  className="text-xs font-bold underline" style={{ color: '#000' }}>
                  Cambiar
                </button>
              </div>
            )}
            {pideOficio && verOficios && (<>
            <div className="grid grid-cols-2 gap-2 mb-4">
              {(verMas ? [...SERVICIOS_FIESTA, ...SERVICIOS_MAS] : SERVICIOS_FIESTA).map(s => {
                const activo = form.service === s;
                return (
                  <button key={s} type="button" data-campo="service" onClick={() => set('service', s)} aria-pressed={activo}
                    className="px-3 py-3 rounded-xl text-sm font-bold text-left transition-all"
                    style={{
                      background: activo ? 'linear-gradient(135deg,#D4AF37,#B8941E)' : '#faf8f1',
                      color: activo ? '#000' : '#222',
                      border: activo ? '2px solid #8A6D0F' : '1px solid rgba(0,0,0,0.12)',
                    }}>
                    {etiquetaServicio(s)}
                  </button>
                );
              })}
              {!verMas && (
                <button type="button" onClick={() => setVerMas(true)}
                  className="px-3 py-3 rounded-xl text-sm font-bold text-left"
                  style={{ background: '#fff', color: '#6b5300', border: '1px solid rgba(0,0,0,0.12)' }}>
                  Más: camareros, disco móvil…
                </button>
              )}
            </div>

            {/* Prueba real: si no sabe qué necesita, lo organizamos nosotros (solo Madrid). */}
            <button type="button" onClick={() => set('service', SERVICIO_ORGANIZA)} aria-pressed={organiza}
              className="w-full mb-4 px-3 py-3 rounded-xl text-left transition-all flex items-start gap-3"
              style={{
                background: organiza ? 'linear-gradient(135deg,#D4AF37,#B8941E)' : '#fff',
                color: organiza ? '#000' : '#222',
                border: organiza ? '2px solid #8A6D0F' : '1px dashed rgba(138,109,15,0.6)',
              }}>
              <Sparkles size={18} className="flex-shrink-0 mt-0.5" />
              <span>
                <span className="block text-sm font-bold">No lo tengo claro: organizadlo vosotros</span>
                <span className="block text-xs mt-0.5">De momento solo en Madrid. Te contamos el precio antes de empezar.</span>
              </span>
            </button>
            </>)}

            {paso === 1 && (
            <div className="space-y-3">
              {/* Una columna en el móvil (3 dic 2026): a media anchura (148 px) no se
                  veía un email entero ni la fecha en Android. */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {campoCiudad}
                <div>
                  <label htmlFor={idDe('date')} className={labelCls} style={{ color: '#222' }}>Fecha *</label>
                  <input id={idDe('date')} type="date" data-campo="date" value={form.date} min={hoy()} onChange={e => set('date', e.target.value)}
                    className={inputCls} required />
                </div>
              </div>
              {!tipoFijo && (
              <div>
                <label htmlFor={idDe('eventType')} className={labelCls} style={{ color: '#222' }}>Tipo de evento *</label>
                <select id={idDe('eventType')} data-campo="eventType" value={form.eventType} onChange={e => set('eventType', e.target.value)}
                  className={`${inputCls} appearance-none`} required>
                  <option value="">Elige el tipo de evento</option>
                  {EVENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              )}
            </div>
            )}

            {paso === 2 && (
            <div className="space-y-3">
              {enLinea && !tipoFijo && (
                <div>
                  <label htmlFor={idDe('eventType')} className={labelCls} style={{ color: '#222' }}>¿Qué celebras? *</label>
                  <select id={idDe('eventType')} data-campo="eventType" value={form.eventType} onChange={e => set('eventType', e.target.value)}
                    className={`${inputCls} appearance-none`} required>
                    <option value="">Elige el tipo de evento</option>
                    {EVENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              )}
              {pideCiudad && campoCiudad}
              {enLinea ? (
                <div>
                  <label htmlFor={idDe('date')} className={labelCls} style={{ color: '#222' }}>¿Qué día es? *</label>
                  <input id={idDe('date')} type="date" data-campo="date" value={form.date} min={hoy()} onChange={e => set('date', e.target.value)}
                    className={inputCls} required />
                </div>
              ) : (
              <div className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5" style={{ background: 'rgba(212,175,55,0.12)', border: '1px solid rgba(212,175,55,0.35)' }}>
                <span className="text-xs font-bold" style={{ color: '#3b2f00' }}>
                  {[etiquetaServicio(form.service), form.eventType, form.date && form.date.split('-').reverse().join('/'), form.location.trim()].filter(Boolean).join(' · ')}
                </span>
                <button type="button" onClick={() => setPaso(1)} className="text-xs font-bold underline flex-shrink-0" style={{ color: '#8B6A00' }}>
                  Cambiar
                </button>
              </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor={idDe('name')} className={labelCls} style={{ color: '#222' }}>Tu nombre *</label>
                  <input id={idDe('name')} data-campo="name" value={form.name} onChange={e => set('name', e.target.value)}
                    placeholder="Nombre" autoComplete="given-name" className={inputCls} required />
                </div>
                <div>
                  <label htmlFor={idDe('email')} className={labelCls} style={{ color: '#222' }}>Tu email *</label>
                  <input id={idDe('email')} type="email" data-campo="email" value={form.email} onChange={e => set('email', e.target.value)}
                    placeholder="tu@email.com" autoComplete="email" inputMode="email" className={inputCls} required />
                </div>
              </div>
              {/* Obligatorio: nunca dentro de «Más detalles (opcional)». */}
              {campoWhatsApp}
              {/* Presupuesto y notas son opcionales: plegados para que no se vea largo. */}
              <details className="rounded-xl" style={{ border: '1px solid rgba(0,0,0,0.1)' }}>
                <summary className="px-3 py-2.5 text-xs font-bold cursor-pointer select-none" style={{ color: '#222' }}>
                  Más detalles: música, invitados, horario (opcional)
                </summary>
                <div className="px-3 pb-3 space-y-3">
              {PIDE_MUSICA(form.service) && (
                <div>
                  <label className={labelCls} style={{ color: '#222' }}>¿Qué música quieres? <span className="normal-case font-medium" style={{ color: '#555' }}>(hasta 3)</span></label>
                  <div className="flex flex-wrap gap-2">
                    {ESTILOS_MUSICA.map(e => {
                      const activo = musica.includes(e);
                      return (
                        <button key={e} type="button" aria-pressed={activo} data-musica={e} onClick={() => elegirMusica(e)}
                          className="px-3 py-2 rounded-full text-xs font-bold"
                          style={{ background: activo ? '#D4AF37' : '#FFFFFF', color: '#111', border: `1.5px solid ${activo ? '#8B6A00' : 'rgba(0,0,0,0.15)'}` }}>
                          {e}
                        </button>
                      );
                    })}
                  </div>
                  {!profesional && <p className="text-xs mt-1.5" style={{ color: '#555' }}>Se lo mandamos a los DJs de tu ciudad que ponen ese estilo.</p>}
                </div>
              )}
              <CamposPersonasHorario personas={form.personas} horario={form.horario} opcional
                onPersonas={v => set('personas', v)} onHorario={v => set('horario', v)} />
                  <div>
                    <label htmlFor={idDe('budget')} className={labelCls} style={{ color: '#222' }}>Presupuesto aproximado</label>
                    <select data-campo="budget" id={idDe('budget')} value={form.budget} onChange={e => set('budget', e.target.value)}
                      className={`${inputCls} appearance-none`}>
                      <option value="">Sin indicar</option>
                      {BUDGETS.map(b => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor={idDe('message')} className={labelCls} style={{ color: '#222' }}>Algo más</label>
                    <textarea data-campo="message" id={idDe('message')} value={form.message} onChange={e => set('message', e.target.value.slice(0, 600))}
                      rows={3} placeholder="Número de invitados, horario, estilo de música..."
                      className={`${inputCls} resize-none`} />
                  </div>
                </div>
              </details>
            </div>
            )}

            {/* En la página el botón va primero, para que se vea sin deslizar (11 dic 2026). */}
            {enLinea ? <>{barraEnviar}{avisos}</> : <>{avisos}{barraEnviar}</>}
          </form>
        )}
      </>
  );

  if (enLinea || incrustado) {
    return (
      <div {...(enLinea && status !== 'done' ? marcaFormulario : {})} className="w-full max-w-md rounded-2xl px-6 pt-5 relative text-left scroll-mt-4"
        style={{ background: '#fff', border: '1.5px solid #D4AF37', boxShadow: '0 12px 36px rgba(122,98,22,0.14)' }}>
        {contenido}
      </div>
    );
  }

  // z por encima del CookieBanner (z-[9999]): en la primera visita tapaba
  // "Enviar solicitud" en móvil.
  return (
    <div className="fixed inset-0 z-[10000] flex items-end sm:items-center justify-center px-4 pb-4 sm:pb-0"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)' }}
      onClick={cerrar}>
      <div ref={panel} className="w-full max-w-md rounded-2xl px-6 pt-6 pb-0 relative max-h-[92vh] overflow-y-auto"
        style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.1)', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}
        onClick={e => e.stopPropagation()}>

        {/* 44x44: con 24 px costaba acertar con el dedo (auditoría móvil, 3 dic 2026). */}
        <button onClick={cerrar} aria-label="Cerrar" className="absolute top-2 right-2 w-11 h-11 flex items-center justify-center rounded-full hover:bg-black/5 z-10">
          <X size={20} style={{ color: '#333' }} />
        </button>

        {contenido}
      </div>
    </div>
  );
}
