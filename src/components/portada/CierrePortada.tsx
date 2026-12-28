// Final de la portada: planes, preguntas y cierre (28 dic 2026, opción C elegida por Daniel).
// La columna va centrada y a los lados flotan ventajas reales de los planes y fotos, para que
// en escritorio no queden los laterales vacíos. Por debajo de 1280 px no caben y no se pintan.
import type { ReactNode } from 'react';
import { BadgeCheck, BarChart3, Building2, Crown, Headphones, MessageCircle, Star } from 'lucide-react';
import OfertaPremium from '@/components/OfertaPremium';
import { subscriptionPlans } from '@/lib/subscriptions';

export type Pregunta = { q: string; a: string; enlace?: { href: string; texto: string } };
type Ir = (ruta: string) => void;

const ALTA_PROFESIONAL = '/auth?mode=register&role=profesional';
const ALTA_ORGANIZADOR = '/auth?mode=register&role=empresario';

const precio = (id: 'starter' | 'business') =>
  subscriptionPlans.find(p => p.id === id)!.monthlyPrice.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';

const Antetitulo = ({ children }: { children: ReactNode }) => (
  <p className="uppercase tracking-[0.25em] text-xs font-bold mb-3" style={{ color: '#7A5800' }}>{children}</p>
);
const Titulo = ({ children }: { children: ReactNode }) => (
  <h2 className="text-2xl md:text-4xl font-black tracking-tight font-display" style={{ color: '#111', lineHeight: 1.15 }}>{children}</h2>
);

/* ── Laterales (solo adorno: aria-hidden, no se pueden pulsar) ── */
// El ancho del lateral es lo que deja libre la columna central, así nada se mete debajo de ella.
const Lateral = ({ lado, columna, children }: { lado: 'izq' | 'der'; columna: number; children: ReactNode }) => (
  <div aria-hidden="true" className={`pointer-events-none hidden xl:flex absolute inset-y-0 flex-col items-center justify-center gap-10 ${lado === 'izq' ? 'left-0' : 'right-0'}`}
    style={{ width: `calc(50% - ${columna / 2}px)` }}>
    {children}
  </div>
);

const Pieza = ({ giro, dx = 0, retraso = 0, premium = false, children }: { giro: number; dx?: number; retraso?: number; premium?: boolean; children: ReactNode }) => (
  <div className="w-[232px] 2xl:w-[260px]" style={{ transform: `translateX(${dx}%) rotate(${giro}deg)` }}>
    <div className="lateral-flota relative rounded-2xl p-4" style={{ background: '#fff', border: '1px solid rgba(212,175,55,0.45)', boxShadow: '0 22px 44px -20px rgba(90,65,0,0.45)', animationDelay: `${retraso}s` }}>
      {premium && (
        <span className="absolute -top-2.5 right-3 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider" style={{ background: '#FFF6D6', border: '1px solid #D4AF37', color: '#7a5c00' }}>Premium</span>
      )}
      {children}
    </div>
  </div>
);

const Ventaja = ({ Icono, color, titulo, texto }: { Icono: typeof Star; color: string; titulo: string; texto: string }) => (
  <div className="flex gap-3">
    <span className="shrink-0 w-10 h-10 rounded-xl grid place-items-center" style={{ background: `${color}1f`, color }}><Icono size={20} /></span>
    <div>
      <p className="text-sm font-black" style={{ color: '#111' }}>{titulo}</p>
      <p className="mt-0.5 text-xs leading-snug" style={{ color: '#4b5563' }}>{texto}</p>
    </div>
  </div>
);

const Foto = ({ src, ancho, alto, giro, retraso = 0 }: { src: string; ancho: number; alto: number; giro: number; retraso?: number }) => (
  <div style={{ width: ancho, height: alto, maxWidth: '82%', transform: `rotate(${giro}deg)` }}>
    <img src={src} alt="" width={ancho} height={alto} loading="lazy" decoding="async" className="lateral-flota w-full h-full object-cover rounded-3xl"
      style={{ border: '6px solid #fff', boxShadow: '0 24px 50px -20px rgba(60,40,0,0.5)', animationDelay: `${retraso}s` }} />
  </div>
);

/* ── Planes (la portada solo lo pinta con los cobros activos, igual que /precios) ── */
export const PlanesPortada = ({ ir }: { ir: Ir }) => (
  <section id="planes" className="relative overflow-hidden pt-4 pb-14 md:pb-20" style={{ scrollMarginTop: 80, background: 'radial-gradient(520px 420px at 4% 50%, #FFF1C2 0%, transparent 70%), radial-gradient(520px 420px at 96% 50%, #DCE9FF 0%, transparent 70%)' }}>
    <Lateral lado="izq" columna={680}>
      <Pieza giro={-5} dx={-6} premium><Ventaja Icono={MessageCircle} color="#059669" titulo="Aviso en tu WhatsApp" texto="Mensajes, solicitudes y ofertas, en cuanto entran" /></Pieza>
      <Pieza giro={4} dx={6} retraso={-1.5} premium><Ventaja Icono={BadgeCheck} color="#2563EB" titulo="Eventos confirmados" texto="Un sello en tu ficha que da confianza" /></Pieza>
      <Pieza giro={-3} dx={-5} retraso={-3}><Ventaja Icono={Star} color="#B8941E" titulo="Tus reseñas" texto="Solo de trabajos cerrados en XPEAK" /></Pieza>
    </Lateral>
    <Lateral lado="der" columna={680}>
      <Pieza giro={4} dx={5} retraso={-2} premium>
        <img src="/images/portada/mesa-dj.jpg" alt="" width={228} height={128} loading="lazy" decoding="async" className="w-full h-32 object-cover rounded-xl" style={{ border: '2px solid #D4AF37' }} />
        <p className="mt-2.5 text-sm font-black flex items-center gap-1.5" style={{ color: '#7a5c00' }}><Star size={14} fill="#D4AF37" color="#D4AF37" /> Posición destacada</p>
        <p className="text-xs" style={{ color: '#4b5563' }}>Por delante en el directorio</p>
      </Pieza>
      <Pieza giro={-4} dx={-6} retraso={-0.8} premium>
        <Ventaja Icono={BarChart3} color="#2563EB" titulo="Estadísticas" texto="Tus visitas día a día y de dónde llegan" />
        <div className="mt-3 flex items-end gap-1.5 h-12">
          {[30, 45, 38, 60, 52, 78, 96].map((h, i) => <span key={h} className="flex-1 rounded-t" style={{ height: `${h}%`, background: i === 6 ? '#D4AF37' : '#C9DBFB' }} />)}
        </div>
      </Pieza>
    </Lateral>

    <div className="relative max-w-[688px] mx-auto px-6">
      <div className="text-center mb-8">
        <Antetitulo>Para DJs, fotógrafos, camareros y staff</Antetitulo>
        <Titulo>Planes para profesionales</Titulo>
        <p className="mt-3 text-sm leading-relaxed" style={{ color: 'rgba(0,0,0,0.65)' }}>
          Sin permanencia. Y si traes a otros profesionales, tu cuota baja un 10 % con un amigo y hasta un 20 % con dos.
        </p>
      </div>
      {/* La misma oferta que en /precios y /para-djs; desaparece sola al acabar el plazo. */}
      <OfertaPremium className="mb-6 [&_h3]:text-xl md:[&_h3]:text-3xl" onElegir={() => ir(ALTA_PROFESIONAL)} />
      <div className="grid sm:grid-cols-2 gap-4">
        {([['starter', 'Profesional'], ['business', 'Premium']] as const).map(([id, nombre]) => {
          const oro = id === 'business';
          return (
            <div key={id} className="rounded-3xl p-6 text-center"
              style={{ background: oro ? 'linear-gradient(160deg,#FFF8DC 0%,#F8E9B4 100%)' : '#fff', border: oro ? '1.5px solid #D4AF37' : '1px solid rgba(212,175,55,0.4)', boxShadow: '0 2px 12px rgba(0,0,0,0.05)' }}>
              <p className="text-sm font-black uppercase tracking-widest flex items-center justify-center gap-1.5" style={{ color: '#7a5c00' }}>{oro && <Crown size={15} aria-hidden="true" />}{nombre}</p>
              <p className="mt-2 text-3xl font-black font-display whitespace-nowrap" style={{ color: '#111' }}>{precio(id)}</p>
              <p className="mt-1 text-xs" style={{ color: 'rgba(0,0,0,0.65)' }}>al mes, IVA incluido</p>
            </div>
          );
        })}
      </div>
      <p className="text-center mt-4">
        <a href="/precios" className="inline-block py-3 px-2 text-sm font-bold underline decoration-dotted underline-offset-4" style={{ color: '#333' }}>Ver qué incluye cada plan →</a>
      </p>
    </div>
  </section>
);

/* ── Preguntas frecuentes ── */
export const PreguntasPortada = ({ preguntas }: { preguntas: readonly Pregunta[] }) => (
  <section id="faq" className="relative overflow-hidden pt-4 pb-16 md:pb-24" style={{ scrollMarginTop: 80 }}>
    <Lateral lado="izq" columna={740}><Foto src="/images/portada/fiesta-escenario.jpg" ancho={230} alto={290} giro={-6} /></Lateral>
    <Lateral lado="der" columna={740}><Foto src="/images/portada/fiesta-fuegos.jpg" ancho={230} alto={290} giro={5} retraso={-2} /></Lateral>
    <div className="relative max-w-[748px] mx-auto px-6">
      <div className="text-center mb-10">
        <Antetitulo>Preguntas frecuentes</Antetitulo>
        <Titulo>Todo lo que necesitas <span className="text-gradient">saber</span></Titulo>
      </div>
      <div className="flex flex-col gap-2">
        {preguntas.map(p => (
          <details key={p.q} className="group rounded-2xl overflow-hidden" style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.08)', boxShadow: '0 1px 6px rgba(0,0,0,0.05)' }}>
            <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 gap-3 [&::-webkit-details-marker]:hidden">
              <span className="text-sm font-bold leading-snug text-[#333] group-open:text-[#8B6A00]">{p.q}</span>
              <span className="shrink-0 text-lg font-light leading-none text-[#444] transition-transform group-open:rotate-45" aria-hidden="true">+</span>
            </summary>
            <p className="px-5 pb-5 text-sm leading-relaxed text-[#444]">
              {p.a}
              {p.enlace && <>{' '}<a href={p.enlace.href} className="font-bold underline decoration-dotted underline-offset-4" style={{ color: '#8B6A00' }}>{p.enlace.texto}</a></>}
            </p>
          </details>
        ))}
      </div>
    </div>
  </section>
);

/* ── Cierre ── */
const BOTON = 'inline-flex items-center justify-center gap-2 text-sm font-black px-8 py-4 rounded-xl transition-transform hover:scale-[1.03] active:scale-[0.98]';
export const CierrePortada = ({ ir }: { ir: Ir }) => (
  <section className="relative overflow-hidden py-16 md:py-24 text-center" style={{ background: 'linear-gradient(180deg,#fff,#FBF3DD)' }}>
    <Lateral lado="izq" columna={520}><Foto src="/images/portada/mesa-dj.jpg" ancho={270} alto={190} giro={5} retraso={-1} /></Lateral>
    <Lateral lado="der" columna={520}><Foto src="/images/portada/fiesta-publico.jpg" ancho={270} alto={190} giro={-5} retraso={-2.5} /></Lateral>
    <div className="relative px-6">
      <Titulo>Publica tu tarifa.<br />Recibe bookings.</Titulo>
      <p className="mt-4 mb-8 text-sm max-w-sm mx-auto" style={{ color: '#333' }}>Los organizadores ven tu perfil, tu tarifa y te contactan directamente.</p>
      <div className="flex flex-col sm:flex-row justify-center gap-3">
        <button type="button" onClick={() => ir(ALTA_PROFESIONAL)} className={BOTON} style={{ background: 'linear-gradient(135deg,#D4AF37,#B8941E)', color: '#000', boxShadow: '0 8px 30px rgba(212,175,55,0.25)' }}><Headphones size={16} aria-hidden="true" /> Soy Profesional</button>
        <button type="button" onClick={() => ir(ALTA_ORGANIZADOR)} className={BOTON} style={{ background: '#fff', border: '1px solid rgba(22,20,18,0.15)', color: '#222' }}><Building2 size={16} aria-hidden="true" /> Organizo un Evento</button>
      </div>
    </div>
  </section>
);
