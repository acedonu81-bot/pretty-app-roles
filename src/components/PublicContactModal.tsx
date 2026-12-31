import { useState, useEffect } from 'react';
import NotaDesplazamiento from '@/components/NotaDesplazamiento';
import { X, Send, CheckCircle, Zap } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { trackLead, logContactClick } from '@/lib/track';
import { faltanDatos, mensajeFaltan, hoyMadrid, detalleSolicitud } from '@/lib/solicitudCompleta';
import CamposPersonasHorario from '@/components/CamposPersonasHorario';
import { useAvisaSolicitud } from '@/hooks/useAvisaSolicitud';
import { useEsOrganizador } from '@/hooks/useEsOrganizador';
import AvisoNecesitaOrganizador from '@/components/AvisoNecesitaOrganizador';
import { llevaAtraccionConRiesgo } from '@/lib/constants';
import { metaLead } from '@/lib/metaPixel';

interface Props {
  professionalName: string;
  professionalUserId: string;
  // null for static/demo profiles — no activity event should be logged for those
  professionalRole: string | null;
  professionalZone: string | null;
  isFlashActive?: boolean;
  professionalTags?: string[] | null;
  onClose: () => void;
}

const EVENT_TYPES = [
  'Boda', 'Cumpleaños', 'Evento corporativo', 'Comunión', 'Fiesta privada',
  'Festival / Concierto', 'Inauguración',
];

export default function PublicContactModal({ professionalName, professionalUserId, professionalRole, professionalZone, isFlashActive, professionalTags, onClose }: Props) {
  const [form, setForm] = useState({ name: '', email: '', eventType: '', date: '', location: '', personas: '', horario: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [uid, setUid] = useState<string | undefined>();
  const { data: esOrganizador, isLoading: cargandoRol } = useEsOrganizador(uid);
  // Sin todos los datos no se manda nada (20 oct 2026): nombre, contacto, tipo, fecha futura y lugar.
  const faltan = faltanDatos({ name: form.name, contact: form.email, date: form.date, location: form.location, eventType: form.eventType, personas: form.personas, horario: form.horario }, { pideTipo: true, pideDetalle: true });

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));
  const avisaSolicitud = useAvisaSolicitud('ficha', professionalRole);

  // Con sesion abierta, nombre y email ya se conocen: se rellenan para que
  // quien esta registrado solo tenga que elegir tipo de evento y enviar.
  useEffect(() => {
    let vivo = true;
    supabase.auth.getUser().then(({ data }) => {
      const u = data?.user;
      if (!u || !vivo) return;
      setUid(u.id);
      const nombre = String(u.user_metadata?.full_name ?? u.user_metadata?.name ?? u.user_metadata?.display_name ?? '');
      setForm(f => ({ ...f, name: f.name || nombre, email: f.email || (u.email ?? '') }));
    }).catch(() => {});
    return () => { vivo = false; };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (faltan.length > 0) return;
    if (uid && esOrganizador === false) return;
    setStatus('sending');
    try {
      // Si resulta que hay sesión abierta, la solicitud se ata a esa cuenta.
      // Con created_by fijo a null, la RLS de lectura
      // (professional_user_id = auth.uid() OR created_by = auth.uid())
      // dejaba la fila ilegible para SIEMPRE del lado del organizador: ni su
      // Historial ni ninguna otra vista podían recuperarla. 34 de 36
      // solicitudes acabaron así, incluidas las 5 de Ramón del 22 ago.
      const { data: { user: sessionUser } } = await supabase.auth.getUser();
      const payload = {
        professional_user_id: professionalUserId,
        professional_name: professionalName,
        professional_role: professionalRole ?? 'profesional',
        requester_name: form.name,
        requester_contact: form.email,
        event_date: form.date,
        event_location: form.location.trim(),
        event_description: `${detalleSolicitud(form.personas, form.horario)} [${form.eventType}] ${form.message}`,
        status: 'pending',
        created_by: sessionUser?.id ?? null,
        source: 'public_contact_modal',
      };
      // Insert real en flash_bookings — antes este formulario SOLO mandaba
      // emails y nunca dejaba rastro en BD. El profesional no veía nada en
      // su panel "Solicitudes" (que lee de esta tabla), y si el email
      // fallaba silenciosamente, la solicitud se perdía sin que nadie se
      // enterara pese a que la UI mostraba "¡Solicitud enviada!" como éxito.
      const { error: insertError } = await supabase.from('flash_bookings' as any).insert(payload);
      if (insertError) throw insertError;

      trackLead('contact_modal', { role: professionalRole ?? 'unknown' });
      logContactClick(professionalRole ?? 'desconocido');
      metaLead('Contactar', professionalRole);

      // Aviso a admin (registro interno)
      supabase.functions.invoke('send-email', { body: { type: 'flash_booking', data: payload } })
        .catch((err: unknown) => console.warn('[PublicContactModal] admin email failed:', err));
      // Notificación al profesional — sin esto nunca se enteraba del contacto.
      if (professionalUserId) {
        supabase.functions.invoke('send-email', {
          body: { type: 'booking_received', data: payload },
        }).catch((err: unknown) => console.warn('[PublicContactModal] professional email failed:', err));
      }
      // Confirmación al solicitante (si dio email).
      if (form.email.includes('@')) {
        supabase.functions.invoke('send-email', {
          body: { type: 'flash_booking_confirm', data: payload },
        }).catch((err: unknown) => console.warn('[PublicContactModal] confirm email failed:', err));
      }
      setStatus('done');
      // Anonymous activity signal — must never block the contact flow if it fails.
      // Skip entirely for static/demo profiles (professionalRole is null): logging a
      // fabricated contact event would contradict the "zero simulated activity" rule.
      if (professionalRole) {
        try {
          const { error: contactEventError } = await supabase.from('contact_events').insert({
            professional_role: professionalRole,
            professional_zone: professionalZone,
          });
          if (contactEventError) {
            console.error('[PublicContactModal] contact_events insert error:', contactEventError);
          }
        } catch (err) {
          console.error('[PublicContactModal] contact_events insert threw:', err);
        }
      }
    } catch {
      setStatus('error');
    }
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center px-4 pb-4 sm:pb-0"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)' }}
      onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl p-6 relative"
        style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.1)', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}
        onClick={e => e.stopPropagation()}>

        <button onClick={onClose} aria-label="Cerrar"
          className="absolute top-2 right-2 w-11 h-11 flex items-center justify-center rounded-lg hover:bg-black/5">
          <X size={18} style={{ color: '#333' }} />
        </button>

        {uid && !cargandoRol && esOrganizador === false ? (
          <AvisoNecesitaOrganizador onClose={onClose} />
        ) : status === 'done' ? (
          <div className="text-center py-6">
            <CheckCircle size={40} className="mx-auto mb-4" style={{ color: '#22c55e' }} />
            <h3 className="text-lg font-black mb-2" style={{ color: '#111' }}>¡Solicitud enviada!</h3>
            {/* Sin prometer que le contactarán: eso no depende de XPEAK y el 22
                ago 2026 no ocurrió — un cliente escribió a 5 profesionales, no
                le respondió ninguno y se quedó esperando por esta misma
                pantalla. Se dice lo que sí es cierto (que le ha llegado). El
                CTA de "crea cuenta gratis" que había aquí se quitó (09 sep
                2026): el modal ya solo se abre con sesión iniciada, así que
                nunca podía verlo nadie. */}
            <p className="text-sm mb-5" style={{ color: '#333' }}>
              Le ha llegado a <strong>{professionalName}</strong>. Si te responde, será al contacto que nos has dejado.
            </p>

            <button onClick={onClose} className="px-6 py-2.5 rounded-xl text-sm font-bold"
              style={{ background: '#f5f4f0', border: '1px solid rgba(0,0,0,0.08)', color: '#222' }}>
              Cerrar
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} onChange={avisaSolicitud}>
            <div className="mb-5">
              <h3 className="text-lg font-black mb-0.5 pr-10 break-words" style={{ color: '#111' }}>Escribe a {professionalName}</h3>
            </div>

            {llevaAtraccionConRiesgo(professionalTags) && (
              <p className="mb-4 px-3 py-2.5 rounded-xl text-xs leading-snug"
                style={{ background: 'rgba(212,175,55,0.1)', border: '1px solid rgba(212,175,55,0.35)', color: '#333' }}>
                <strong>Antes de reservar:</strong> pide a la empresa su seguro de responsabilidad civil y la licencia de la atracción. XPEAK pone en contacto, no contrata ni verifica el servicio.
              </p>
            )}

            {isFlashActive && (
              <button type="button"
                onClick={() => {
                  set('message', form.message || '¡Hola! Me interesa reservarte con carácter urgente vía Flash Booking. ¿Estás disponible?');
                  document.getElementById('xpeak-contact-message')?.focus();
                }}
                className="w-full mb-4 flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm transition-all hover:scale-[1.02]"
                style={{ background: 'rgba(34,197,94,0.1)', border: '1.5px solid rgba(34,197,94,0.5)', color: '#16a34a' }}>
                <Zap size={15} /> Flash Booking: Reserva urgente
              </button>
            )}

            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold mb-1 block" style={{ color: '#333' }}>Tu nombre *</label>
                <input value={form.name} onChange={e => set('name', e.target.value)} required
                  placeholder="Nombre completo"
                  className="w-full px-3 py-3 rounded-xl text-sm outline-none"
                  style={{ background: '#f9f8f6', border: '1px solid rgba(0,0,0,0.1)', color: '#222' }} />
              </div>

              <div>
                <label className="text-xs font-bold mb-1 block" style={{ color: '#333' }}>Tu email *</label>
                <input type="email" value={form.email} onChange={e => set('email', e.target.value)} required
                  placeholder="tu@email.com"
                  className="w-full px-3 py-3 rounded-xl text-sm outline-none"
                  style={{ background: '#f9f8f6', border: '1px solid rgba(0,0,0,0.1)', color: '#222' }} />
              </div>

              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold mb-1 block" style={{ color: '#333' }}>Tipo de evento *</label>
                <select value={form.eventType} onChange={e => set('eventType', e.target.value)} required
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                  style={{ background: '#f9f8f6', border: '1px solid rgba(0,0,0,0.1)', color: form.eventType ? '#222' : '#333' }}>
                  <option value="" disabled>Selecciona el tipo de evento</option>
                  {EVENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold mb-1 block" style={{ color: '#333' }}>Fecha del evento *</label>
                <input type="date" min={hoyMadrid()} value={form.date} onChange={e => set('date', e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                  style={{ background: '#f9f8f6', border: '1px solid rgba(0,0,0,0.1)', color: '#222' }} />
              </div>

              </div>
              <div>
                <label className="text-xs font-bold mb-1 block" style={{ color: '#333' }}>Ciudad o lugar del evento *</label>
                <input value={form.location} onChange={e => set('location', e.target.value)} placeholder="Ciudad, sala o pueblo"
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                  style={{ background: '#f9f8f6', border: '1px solid rgba(0,0,0,0.1)', color: '#222' }} />
                {/dj|disco/i.test(professionalRole ?? '') && <NotaDesplazamiento nombre={professionalName} />}
              </div>
              <CamposPersonasHorario personas={form.personas} horario={form.horario}
                onPersonas={v => set('personas', v)} onHorario={v => set('horario', v)} />
              <div>
                <label className="text-xs font-bold mb-1 block" style={{ color: '#333' }}>Cuéntale algo más (opcional)</label>
                <textarea id="xpeak-contact-message" value={form.message} onChange={e => set('message', e.target.value)} rows={2}
                  placeholder="Número de invitados, lugar, lo que necesitas..."
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
                  style={{ background: '#f9f8f6', border: '1px solid rgba(0,0,0,0.1)', color: '#222' }} />
              </div>
            </div>

            {status === 'error' && (
              <p className="text-xs mt-3" style={{ color: '#dc2626' }}>Algo ha fallado. Intenta de nuevo o escríbenos a info@xpeak.es</p>
            )}

            {faltan.length > 0 && <p className="text-xs mt-3 text-center font-bold" style={{ color: '#B45309' }}>{mensajeFaltan(faltan)}</p>}
            <button type="submit" disabled={status === 'sending' || faltan.length > 0}
              className="w-full mt-4 py-3 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
              style={{ background: 'linear-gradient(135deg,#D4AF37,#B8941E)', color: '#000', opacity: status === 'sending' ? 0.7 : 1 }}>
              <Send size={15} />
              {status === 'sending' ? 'Enviando…' : 'Enviar solicitud'}
            </button>

            <p className="text-[0.75rem] text-center mt-3" style={{ color: '#333' }}>
              Respuesta directa del profesional
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
