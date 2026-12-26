import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Check, FileText, Headphones, MessageCircle, Phone, UserPlus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { fotoOptimizada } from '@/lib/imagen';
import { logEvent, track } from '@/lib/track';
import { subscriptionPlans, PRECIOS_ANUALES } from '@/lib/subscriptions';
import SessionAudioPlayer from '@/components/SessionAudioPlayer';
import { ficha3dDe } from '@/lib/ficha3d';
import { Ficha3dFoto } from '@/components/Ficha3d';
import { ajustarFotoCaptura } from '@/lib/fotoCaptura';
import OfertaPremium from '@/components/OfertaPremium';
import { restanteOferta } from '@/lib/ofertaPremium';

// Página de captación de DJs para los anuncios de Google (20 dic 2026, idea de
// Daniel): enseña fichas reales de DJs de Madrid y Barcelona con sus audios, para
// que quien llega vea cómo quedará la suya. Solo DJs, de cualquier estilo. En Madrid
// y Barcelona los DJs entran con un plan (22 dic 2026): aquí no se dice "gratis" en
// ningún sitio y el precio se ve desde la portada. Sin permanencia. Death line: con 45 € de anuncios sin ningún alta de DJ, se pausa.

interface DjReal {
  user_id: string;
  display_name: string;
  zone: string | null;
  city_ref: string | null;
  photo_url: string;
  genres: string[] | null;
  hourly_rate: number | null;
  audio_session_urls: string[];
  bio: string | null;
  subscription_tier: string | null;
  ficha3d_url: string | null;
  ficha3d_foto: string | null;
  ficha3d_off: boolean | null;
}

const euros = (n: number) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(n);
const plan = (id: 'starter' | 'business') => subscriptionPlans.find(p => p.id === id)!;

// Jonny, Alvany Music, Daniel Torrez, DJ Suburbia (Madrid) y Martí Calle (Barcelona).
// Zulo Creativo y DJ Vizard fuera a petición de Daniel (20 dic 2026).
const CURADOS = [
  'f6ca257b-237b-4ad9-91bd-11dae9e3283e', 'f131e147-b001-47d6-b2ca-7ad28badac20',
  '8570ba10-5e38-4a4a-a934-849bbe30924b', '704dbf4e-b376-4841-84b8-2fe62c9dd499', '3d2ee8e4-a000-45ab-80f2-e8f345441891',
];

async function fetchDjs(): Promise<DjReal[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('user_id, display_name, zone, city_ref, photo_url, genres, hourly_rate, audio_session_urls, bio, subscription_tier, ficha3d_url, ficha3d_foto, ficha3d_off, validation_status, is_seed, is_seed_profile')
    .eq('role', 'dj')
    .in('city_ref', ['Madrid', 'Barcelona'])
    .eq('validation_status', 'approved')
    .not('photo_url', 'is', null)
    .not('display_name', 'is', null)
    .or('is_public.is.null,is_public.eq.true')
    .limit(120);
  if (error) throw error;
  const vistos = new Set<string>();
  const lista = ((data ?? []) as unknown as (Omit<DjReal, 'audio_session_urls'> & { audio_session_urls: unknown; is_seed?: boolean | null; is_seed_profile?: boolean | null })[])
    .filter(p => !p.is_seed && !p.is_seed_profile && !vistos.has(p.user_id) && vistos.add(p.user_id))
    .map(p => ({
      ...p,
      audio_session_urls: Array.isArray(p.audio_session_urls) ? (p.audio_session_urls as unknown[]).filter((u): u is string => typeof u === 'string' && u.trim() !== '') : [],
    }))
    .filter(p => p.audio_session_urls.length > 0 && p.photo_url && p.display_name?.trim());
  // Selección a mano por la calidad de la foto (Daniel, 20 dic 2026). Si alguno
  // deja de cumplir (sin sesiones, oculto…) se cae solo de la lista; si quedan
  // menos de 3 se vuelve a elegir por número de sesiones.
  const hechos = CURADOS.map(id => lista.find(p => p.user_id === id)).filter((p): p is DjReal => !!p);
  if (hechos.length >= 3) return hechos;
  const orden = (a: DjReal, b: DjReal) => b.audio_session_urls.length - a.audio_session_urls.length || (b.genres?.length ?? 0) - (a.genres?.length ?? 0);
  return [...lista.filter(p => p.city_ref === 'Madrid').sort(orden).slice(0, 3), ...lista.filter(p => p.city_ref === 'Barcelona').sort(orden).slice(0, 1)];
}

// Misma tarjeta que en las páginas de contratar DJ (ProfGrid de CityLanding): foto
// cuadrada, ficha 3D si la tiene, nombre, zona, tarifa, estilos y bio. Aquí no
// sale de la página: al tocarla se abren sus sesiones debajo.
const TarjetaDj = ({ d, activa, onElige }: { d: DjReal; activa: boolean; onElige: () => void }) => {
  const f3d = ficha3dDe(d.user_id, d.subscription_tier, d.photo_url, undefined, { url: d.ficha3d_url, foto: d.ficha3d_foto, off: d.ficha3d_off });
  const foto = <img src={fotoOptimizada(d.photo_url, 500)} alt={d.display_name} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 15%' }} loading="lazy" ref={ajustarFotoCaptura} onLoad={e => ajustarFotoCaptura(e.currentTarget)} />;
  return (
    <a href={`/p/${d.user_id}`} onClick={e => { e.preventDefault(); onElige(); }} aria-pressed={activa} aria-label={`Escuchar a ${d.display_name}`}
      className={f3d ? 'f3d-carta' : undefined}
      style={{ textDecoration: 'none', display: 'block', background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)', borderRadius: 16, overflow: f3d ? 'visible' : 'hidden', boxShadow: activa ? '0 0 0 3px #D4AF37' : 'none', transition: 'box-shadow .2s' }}>
      {f3d ? (
        <div style={{ aspectRatio: '1/1', position: 'relative' }}><Ficha3dFoto r={f3d} nombre={d.display_name}>{foto}</Ficha3dFoto></div>
      ) : (
        <div style={{ aspectRatio: '1/1', overflow: 'hidden', background: '#FFFDF7', position: 'relative' }}>{foto}</div>
      )}
      <div style={{ padding: '12px 14px' }}>
        <p style={{ fontWeight: 900, fontSize: 14, color: '#111', margin: '0 0 4px' }}>{d.display_name}</p>
        <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 6px' }}>{d.zone || d.city_ref}</p>
        {!!d.hourly_rate && d.hourly_rate >= 50 && <p style={{ fontSize: 13, fontWeight: 900, color: '#8B6A00', margin: '0 0 6px' }}>{Math.round(d.hourly_rate)} €/hora</p>}
        {!!d.genres?.length && <p style={{ fontSize: 11, color: '#374151', margin: '0 0 6px' }}>{d.genres.slice(0, 3).join(' · ')}</p>}
        {d.bio && <p style={{ fontSize: 12, color: '#4b5563', margin: 0, lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{d.bio}</p>}
        <p style={{ marginTop: 8, fontSize: 12, fontWeight: 900, color: '#8B6A00', display: 'flex', alignItems: 'center', gap: 4 }}><Headphones size={14} /> Escuchar sesiones</p>
      </div>
    </a>
  );
};

const ESTILOS = ['House', 'Reggaetón', 'Techno', 'Latino', 'Comercial', 'Remember', 'Flamenco House', 'Open format', 'Trance', 'Dembow', 'Disco', 'Hip hop'];

const PASOS = [
  { icon: UserPlus, t: 'Crea tu ficha', d: 'Foto, estilos, tarifa y tus sesiones. Eliges plan y tu ficha se publica al activarlo.' },
  { icon: MessageCircle, t: 'Te llegan solicitudes', d: 'Cumpleaños, bodas y fiestas de tu ciudad. Tú decides a cuáles contestar.' },
  { icon: FileText, t: 'Cierras con el cliente', d: 'Hablas directamente con quien organiza y acordáis precio y detalles. Cobras del contratante.' },
];

const PREGUNTAS = [
  { q: '¿Hay permanencia?', a: 'No. Pagas mes a mes y te das de baja cuando quieras desde tu cuenta, sin llamadas ni penalizaciones.' },
  { q: '¿Qué estilos de música aceptáis?', a: 'Todos. House, reggaetón, techno, latino, comercial, remember, flamenco, open format… Lo que ponga el cliente en su solicitud es lo que pincharás tú.' },
  { q: '¿Cuánto cuesta?', a: `Para que tu ficha se vea y puedas contestar solicitudes hace falta un plan. ${plan('starter').name} cuesta ${euros(plan('starter').monthlyPrice)} al mes (IVA incluido) y ${plan('business').name} ${euros(plan('business').monthlyPrice)} al mes.` },
  { q: '¿Cuántas solicitudes recibiré?', a: 'Depende de tu ciudad, de tu tarifa y de la época del año. No prometemos un número: te enseñamos las solicitudes reales cuando llegan y tú eliges.' },
  { q: '¿Cómo cobro mis bolos?', a: 'Acuerdas el precio y las condiciones con quien organiza la fiesta y cobras directamente del contratante.' },
];

// Teléfono de contacto: 9 dígitos españoles, con o sin +34. Se guarda sin espacios.
const limpiaTelefono = (t: string) => t.replace(/[\s.\-()]/g, '');
const telefonoValido = (t: string) => /^(\+?34)?[6-9]\d{8}$/.test(limpiaTelefono(t));

const FormTelefono = ({ origen }: { origen: string }) => {
  const [nombre, setNombre] = useState('');
  const [tel, setTel] = useState('');
  const [ciudad, setCiudad] = useState<'Madrid' | 'Barcelona' | 'Andalucía' | 'Otra'>('Madrid');
  const [ok, setOk] = useState(false);
  const [acepta, setAcepta] = useState(false);
  const [estado, setEstado] = useState<'idle' | 'enviando' | 'error'>('idle');
  const puede = nombre.trim().length >= 2 && telefonoValido(tel) && acepta && estado !== 'enviando';

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!puede) return;
    setEstado('enviando');
    const { error } = await supabase.from('dj_contactos').insert({
      nombre: nombre.trim().slice(0, 80), telefono: limpiaTelefono(tel), ciudad, consentimiento: true, origen: origen.slice(0, 300),
    });
    if (error) { setEstado('error'); return; }
    track('para_djs_telefono', { ciudad });
    void logEvent('cta_click', '/para-djs', `telefono_enviado ciudad=${ciudad}`);
    setOk(true);
  };

  const campo = 'w-full rounded-xl px-4 py-3 text-base bg-white';
  const borde = { border: '1px solid rgba(139,106,0,0.35)', color: '#111' } as const;

  if (ok) {
    return (
      <p className="flex items-center gap-2 rounded-2xl p-5 text-base font-black" style={{ background: '#FFFDF7', border: '2px solid #059669', color: '#065f46' }}>
        <Check className="w-5 h-5 shrink-0" /> Recibido. Te escribiremos por WhatsApp o te llamaremos para ayudarte con el alta.
      </p>
    );
  }
  return (
    <form onSubmit={enviar} className="space-y-3 rounded-2xl p-5" style={{ background: '#FFFDF7', border: '1px solid rgba(212,175,55,0.5)' }}>
      <input value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Tu nombre o nombre artístico" autoComplete="name" maxLength={80}
        className={campo} style={borde} aria-label="Tu nombre o nombre artístico" />
      <input value={tel} onChange={e => setTel(e.target.value)} placeholder="Teléfono (WhatsApp)" type="tel" inputMode="tel" autoComplete="tel"
        className={campo} style={borde} aria-label="Teléfono" />
      <select value={ciudad} onChange={e => setCiudad(e.target.value as 'Madrid' | 'Barcelona' | 'Andalucía' | 'Otra')} className={campo} style={borde} aria-label="Ciudad">
        <option value="Madrid">Madrid</option>
        <option value="Barcelona">Barcelona</option>
        <option value="Andalucía">Andalucía</option>
        <option value="Otra">Otra ciudad</option>
      </select>
      <label className="flex items-start gap-2 text-xs" style={{ color: 'rgba(0,0,0,0.7)' }}>
        <input type="checkbox" checked={acepta} onChange={e => setAcepta(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0" />
        <span>Acepto que XPEAK me contacte por teléfono o WhatsApp para ayudarme con mi alta como DJ. Solo para eso. <Link to="/privacidad" className="underline">Privacidad</Link></span>
      </label>
      <button type="submit" disabled={!puede} className="w-full flex items-center justify-center gap-2 rounded-full py-3.5 text-base font-black disabled:opacity-50"
        style={{ background: '#D4AF37', color: '#111' }}>
        <Phone className="w-5 h-5" /> {estado === 'enviando' ? 'Enviando…' : 'Que me contacten'}
      </button>
      {estado === 'error' && <p className="text-xs" style={{ color: '#b91c1c' }}>No se ha podido guardar. Inténtalo en un momento.</p>}
    </form>
  );
};

const ParaDjs = () => {
  const { search, pathname } = useLocation();
  const navigate = useNavigate();
  const { data: djs } = useQuery({ queryKey: ['para-djs-fichas'], queryFn: fetchDjs, staleTime: 10 * 60_000 });
  const [sel, setSel] = useState(0);
  const [abierta, setAbierta] = useState<number | null>(0);
  const vistaRef = useRef<HTMLDivElement>(null);

  // Conserva gclid/utm al pasar al registro, para saber de qué anuncio viene cada alta.
  const href = useMemo(() => {
    const p = new URLSearchParams(search);
    p.delete('role'); p.delete('mode');
    const resto = p.toString();
    return `/auth?mode=register&role=dj${resto ? `&${resto}` : ''}`;
  }, [search]);

  const cta = (pos: string) => () => { void logEvent('cta_click', '/para-djs', `cta pos=${pos}`); };

  useEffect(() => { void logEvent('page_view_dj_landing', '/para-djs', 'para_djs'); }, []);
  useEffect(() => {
    const el = vistaRef.current;
    if (!el || !djs?.length || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { void logEvent('cta_click', '/para-djs', `fichas_vistas n=${djs.length}`); obs.disconnect(); }
    }, { threshold: 0.4 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [djs]);

  const dj = djs?.[Math.min(sel, (djs?.length ?? 1) - 1)];

  return (
    <div style={{ background: '#FFFDF7', color: '#111' }} className="min-h-screen pb-24 md:pb-0">
      <Helmet>
        <title>Recibe solicitudes de eventos como DJ en Madrid, Barcelona y Andalucía | XPEAK</title>
        <meta name="description" content="Crea tu ficha de DJ, enseña tus sesiones y recibe solicitudes de cumpleaños, bodas y fiestas en Madrid, Barcelona y Andalucía. Sin permanencia." />
        <meta name="robots" content="noindex,follow" />
      </Helmet>
      <style>{`
        @keyframes pdj-eq { 0%,100% { transform: scaleY(.25); } 50% { transform: scaleY(1); } }
        @keyframes pdj-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        @keyframes pdj-float { 0%,100% { transform: translateY(0) rotate(-2deg); } 50% { transform: translateY(-8px) rotate(2deg); } }
        .pdj-eq i { display:block; width:5px; height:100%; border-radius:3px; background:#8B6A00; transform-origin:bottom; animation: pdj-eq 1s ease-in-out infinite; }
        .pdj-eq i:nth-child(2){animation-delay:.15s}.pdj-eq i:nth-child(3){animation-delay:.3s}.pdj-eq i:nth-child(4){animation-delay:.45s}.pdj-eq i:nth-child(5){animation-delay:.6s}
        .pdj-marquee { animation: pdj-marquee 28s linear infinite; }
        .pdj-float { animation: pdj-float 6s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .pdj-eq i, .pdj-marquee, .pdj-float { animation: none !important; } }
      `}</style>

      {/* Portada */}
      <header className="relative overflow-hidden" style={{ background: 'linear-gradient(160deg,#FFE27A 0%,#FFF3C4 55%,#FFFDF7 100%)' }}>
        <div aria-hidden className="pdj-float absolute -right-16 -top-10 w-72 h-72 rounded-full" style={{ background: 'rgba(212,175,55,0.25)' }} />
        <div className="relative max-w-5xl mx-auto px-5 pt-6 pb-12 md:pt-10 md:pb-16">
          <Link to="/" className="inline-block text-xl font-black tracking-tight" style={{ color: '#8B6A00' }}>XPEAK</Link>
          <div className="mt-8 md:mt-12 max-w-2xl">
            <div className="pdj-eq flex gap-1 h-6 mb-4" aria-hidden><i /><i /><i /><i /><i /></div>
            <h1 className="text-[2rem] md:text-5xl font-black leading-[1.05]">
              Que te encuentren quienes buscan DJ en{' '}
              <span style={{ background: 'linear-gradient(transparent 62%, rgba(212,175,55,0.55) 62%)' }}>Madrid, Barcelona y Andalucía</span>
            </h1>
            <p className="mt-4 text-base md:text-lg" style={{ color: 'rgba(0,0,0,0.7)' }}>
              Crea tu ficha, enseña tus sesiones y recibe solicitudes de cumpleaños, bodas y fiestas. Seas del estilo que seas.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link to={href} onClick={cta('hero')} className="inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-base font-black shadow-md transition-transform active:scale-[0.98]" style={{ background: '#5C4500', color: '#FFF3C4' }}>
                Crear mi ficha <ArrowRight className="w-5 h-5" />
              </Link>
              <a href="#ficha" className="text-sm font-black underline underline-offset-4" style={{ color: '#8B6A00' }}>Ver cómo queda una ficha</a>
              <a href="#telefono" className="text-sm font-black underline underline-offset-4" style={{ color: '#8B6A00' }}>Prefiero que me llaméis</a>
            </div>
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 text-sm font-bold" style={{ color: 'rgba(0,0,0,0.75)' }}>
              {[`Desde ${euros(plan('starter').monthlyPrice)} al mes`, ...(restanteOferta() ? ['Premium 2 meses por 6,99 €'] : []), 'Sin permanencia', 'Cancelas cuando quieras', 'Cobras directo del cliente'].map(t => (
                <li key={t} className="flex items-center gap-1.5"><Check className="w-4 h-4" style={{ color: '#059669' }} />{t}</li>
              ))}
            </ul>
          </div>
        </div>
        {/* Estilos en movimiento */}
        <div className="relative overflow-hidden py-3" style={{ background: '#D4AF37' }} aria-label="Todos los estilos de música">
          <div className="pdj-marquee flex w-max gap-6 whitespace-nowrap text-sm font-black uppercase tracking-wider" style={{ color: '#3A2A00' }}>
            {[...ESTILOS, ...ESTILOS].map((e, i) => <span key={i}>{e}<span className="ml-6 opacity-50">·</span></span>)}
          </div>
        </div>
      </header>

      {/* Ficha real */}
      <section id="ficha" ref={vistaRef} className="max-w-5xl mx-auto px-5 py-12 md:py-16">
        <p className="text-xs font-black uppercase tracking-wider" style={{ color: '#8B6A00' }}>Así se ve una ficha</p>
        <h2 className="mt-1 text-2xl md:text-4xl font-black leading-tight">DJs reales de XPEAK, con sus sesiones a un toque</h2>
        <p className="mt-2 max-w-xl text-sm md:text-base" style={{ color: 'rgba(0,0,0,0.65)' }}>
          Quien busca DJ escucha antes de escribir. Toca una ficha, escucha sus sesiones y mira cómo quedaría la tuya.
        </p>

        {djs && djs.length > 0 && dj ? (
          <div className="mt-6">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: '20px 14px' }}>
              {djs.map((d, i) => (
                <TarjetaDj key={d.user_id} d={d} activa={i === sel} onElige={() => { setSel(i); void logEvent('cta_click', '/para-djs', `ficha_tab pos=${i + 1}`); }} />
              ))}
            </div>
            <div className="mt-5 rounded-3xl p-4 md:p-6" style={{ background: '#FBF3DD', border: '1px solid rgba(212,175,55,0.35)' }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-2 text-sm font-black uppercase tracking-wider" style={{ color: '#8B6A00' }}>
                  <Headphones className="w-4 h-4" /> Sesiones de {dj.display_name}
                </p>
                <Link to={`/p/${dj.user_id}`} onClick={() => { void logEvent('cta_click', '/para-djs', 'ver_ficha_completa'); }}
                  className="inline-flex items-center gap-1 text-sm font-black underline underline-offset-4" style={{ color: '#8B6A00' }}>
                  Ver su ficha completa <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="mt-3 grid md:grid-cols-3 gap-3">
                {dj.audio_session_urls.slice(0, 3).map((u, i) => (
                  <div key={`${dj.user_id}-${i}`} className="rounded-xl overflow-hidden" style={{ background: '#FFFDF7', border: '1px solid rgba(212,175,55,0.3)' }}>
                    <SessionAudioPlayer url={u} autor={dj.display_name} titulo={`Sesión ${i + 1}`} />
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs" style={{ color: 'rgba(0,0,0,0.5)' }}>
                Perfiles públicos de DJs de XPEAK. Tu ficha lleva tus fotos, tus estilos, tu tarifa y tus sesiones.
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-6 h-72 rounded-3xl" style={{ background: '#FBF3DD' }} />
        )}
        <div className="mt-6">
          <Link to={href} onClick={cta('ficha')} className="inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-base font-black" style={{ background: '#D4AF37', color: '#111' }}>
            Quiero mi ficha <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Pasos */}
      <section className="py-12 md:py-16" style={{ background: '#FBF3DD' }}>
        <div className="max-w-5xl mx-auto px-5">
          <p className="text-xs font-black uppercase tracking-wider" style={{ color: '#8B6A00' }}>Cómo funciona</p>
          <h2 className="mt-1 text-2xl md:text-4xl font-black leading-tight">De registrarte a cerrar un bolo, en tres pasos</h2>
          <div className="mt-6 grid md:grid-cols-3 gap-4">
            {PASOS.map((p, i) => (
              <div key={p.t} className="rounded-2xl p-5" style={{ background: '#FFFDF7', border: '1px solid rgba(212,175,55,0.35)' }}>
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full" style={{ background: '#D4AF37' }}><p.icon className="w-5 h-5" style={{ color: '#111' }} /></span>
                  <span className="text-3xl font-black" style={{ color: 'rgba(139,106,0,0.35)' }}>{i + 1}</span>
                </div>
                <p className="mt-3 text-lg font-black">{p.t}</p>
                <p className="mt-1 text-sm" style={{ color: 'rgba(0,0,0,0.65)' }}>{p.d}</p>
              </div>
            ))}
          </div>

          {/* Ejemplo de solicitud */}
          <div className="mt-8 max-w-md rounded-2xl p-5" style={{ background: '#FFFDF7', border: '1px dashed rgba(139,106,0,0.5)' }}>
            <p className="text-[0.7rem] font-black uppercase tracking-wider" style={{ color: '#8B6A00' }}>Ejemplo de solicitud (ilustrativo)</p>
            <p className="mt-1 text-base font-black">Cumpleaños · Madrid · sábado por la noche</p>
            <p className="mt-1 text-sm" style={{ color: 'rgba(0,0,0,0.65)' }}>Unas 40 personas, 4 horas, reggaetón y comercial. El cliente indica su presupuesto y tú decides si contestas.</p>
          </div>
        </div>
      </section>

      {/* Precio */}
      <section className="max-w-5xl mx-auto px-5 py-12 md:py-16">
        <p className="text-xs font-black uppercase tracking-wider" style={{ color: '#8B6A00' }}>Precio claro</p>
        <h2 className="mt-1 text-2xl md:text-4xl font-black leading-tight">Un plan al mes, sin permanencia</h2>
        <OfertaPremium className="mt-6 max-w-3xl" onElegir={() => { cta('oferta')(); navigate(href); }} />
        <div className="mt-6 grid md:grid-cols-2 gap-4 max-w-3xl">
          {(['starter', 'business'] as const).map(id => (
            <div key={id} className="rounded-2xl p-5" style={{ background: id === 'starter' ? '#FFF3C4' : '#FFFDF7', border: '2px solid rgba(212,175,55,0.6)' }}>
              <p className="text-sm font-black uppercase tracking-wider" style={{ color: '#8B6A00' }}>{plan(id).name}</p>
              <p className="mt-1 text-3xl font-black">{euros(plan(id).monthlyPrice)}<span className="text-base font-bold" style={{ color: 'rgba(0,0,0,0.55)' }}> /mes</span></p>
              <p className="text-xs" style={{ color: 'rgba(0,0,0,0.55)' }}>IVA incluido · o {euros(PRECIOS_ANUALES[id])} al año</p>
              <p className="mt-3 flex items-center gap-1.5 text-sm font-bold"><Check className="w-4 h-4" style={{ color: '#059669' }} />Sin permanencia, cancelas cuando quieras</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs" style={{ color: 'rgba(0,0,0,0.5)' }}>Detalle completo de cada plan en <Link to="/precios" className="underline">la página de precios</Link>.</p>
      </section>

      {/* Teléfono */}
      <section id="telefono" className="max-w-5xl mx-auto px-5 pb-12 md:pb-16 grid md:grid-cols-2 gap-6 items-start">
        <div>
          <p className="text-xs font-black uppercase tracking-wider" style={{ color: '#8B6A00' }}>¿Prefieres que te ayudemos?</p>
          <h2 className="mt-1 text-2xl md:text-4xl font-black leading-tight">Déjanos tu teléfono y te contactamos</h2>
          <p className="mt-2 text-sm md:text-base" style={{ color: 'rgba(0,0,0,0.65)' }}>
            Te escribimos por WhatsApp o te llamamos para ayudarte a montar tu ficha. Sin compromiso.
          </p>
        </div>
        <FormTelefono origen={`${pathname}${search}`} />
      </section>

      {/* Preguntas */}
      <section className="pb-12 md:pb-16 max-w-3xl mx-auto px-5">
        <h2 className="text-2xl md:text-3xl font-black">Preguntas frecuentes</h2>
        <div className="mt-4 divide-y" style={{ borderTop: '1px solid rgba(0,0,0,0.12)', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
          {PREGUNTAS.map((p, i) => (
            <div key={p.q}>
              <button className="w-full flex items-center justify-between gap-3 py-4 text-left font-black" aria-expanded={abierta === i}
                onClick={() => setAbierta(abierta === i ? null : i)}>
                {p.q}<span aria-hidden style={{ color: '#8B6A00' }}>{abierta === i ? '−' : '+'}</span>
              </button>
              {abierta === i && <p className="pb-4 text-sm" style={{ color: 'rgba(0,0,0,0.7)' }}>{p.a}</p>}
            </div>
          ))}
        </div>
      </section>

      {/* Cierre */}
      <section className="py-12 text-center px-5" style={{ background: 'linear-gradient(160deg,#FFE27A 0%,#FFF3C4 100%)' }}>
        <h2 className="text-2xl md:text-4xl font-black leading-tight max-w-xl mx-auto">Tu próxima fiesta puede estar buscando DJ ahora mismo</h2>
        <Link to={href} onClick={cta('cierre')} className="mt-6 inline-flex items-center gap-2 rounded-full px-7 py-4 text-base font-black shadow-md" style={{ background: '#5C4500', color: '#FFF3C4' }}>
          Crear mi ficha <ArrowRight className="w-5 h-5" />
        </Link>
        <p className="mt-3 text-xs" style={{ color: 'rgba(0,0,0,0.6)' }}>Madrid, Barcelona y Andalucía · todos los estilos · sin permanencia</p>
      </section>

      {/* Botón fijo en móvil */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 p-3" style={{ background: 'rgba(255,253,247,0.96)', borderTop: '1px solid rgba(212,175,55,0.4)', backdropFilter: 'blur(6px)' }}>
        <Link to={href} onClick={cta('fijo_movil')} className="flex items-center justify-center gap-2 rounded-full py-3.5 text-base font-black" style={{ background: '#D4AF37', color: '#111' }}>
          Crear mi ficha <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
    </div>
  );
};

export default ParaDjs;
