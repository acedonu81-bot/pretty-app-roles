import { useEffect, useRef, useState } from 'react';
import { CloudFog, Lightbulb, Music, PartyPopper, type LucideIcon } from 'lucide-react';
import { logEvent } from '@/lib/track';

/**
 * Mesa de la fiesta (30 dic 2026): sobre un salón real a oscuras, el padre o la
 * madre enciende música, luces, humo y confeti. Así ve qué trae una disco móvil.
 * - Salón: Pexels 12688989.
 * - Sonidos, Freesound CC0: bassimat (música), Moulaythami (interruptor),
 *   Annesy (humo), Breviceps (confeti).
 */
type Mando = 'musica' | 'luces' | 'humo' | 'confeti';
const MANDOS: { id: Mando; nombre: string; Icon: LucideIcon }[] = [
  { id: 'musica', nombre: 'Música', Icon: Music },
  { id: 'luces', nombre: 'Luces', Icon: Lightbulb },
  { id: 'humo', nombre: 'Humo', Icon: CloudFog },
  { id: 'confeti', nombre: 'Confeti', Icon: PartyPopper },
];
const PAPELES = Array.from({ length: 70 }, (_, i) => ({
  left: (i * 37) % 100, retraso: (i % 14) * 0.09, dura: 2.2 + (i % 5) * 0.35,
  color: ['#FFD84D', '#F4511E', '#2563EB', '#DB2777', '#10B981'][i % 5],
}));
const HAZ = [
  { left: '18%', color: '#38BDF8', retraso: '0s' }, { left: '38%', color: '#F472B6', retraso: '-1.3s' },
  { left: '62%', color: '#FDE047', retraso: '-0.6s' }, { left: '82%', color: '#A78BFA', retraso: '-2s' },
];

export default function MesaFiesta({ articulo }: { articulo: string }) {
  const [on, setOn] = useState<Record<Mando, boolean>>({ musica: false, luces: false, humo: false, confeti: false });
  const [tirada, setTirada] = useState(0);
  const sonidos = useRef<Record<string, HTMLAudioElement>>({});
  const medido = useRef(false);

  useEffect(() => {
    const s = sonidos.current;
    ['musica', 'clic', 'humo', 'confeti'].forEach(n => { const a = new Audio(`/sounds/discomovil/${n}.mp3`); a.preload = 'auto'; s[n] = a; });
    s.musica.loop = true;
    return () => Object.values(s).forEach(a => a.pause());
  }, []);

  const sonar = (n: string) => {
    const a = sonidos.current[n];
    if (!a) return;
    a.currentTime = 0;
    void a.play().catch(() => { /* sin sonido la mesa funciona igual */ });
  };

  const pulsar = (id: Mando) => {
    // En iPhone, sin esto el interruptor de silencio apaga el sonido.
    const sesion = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (sesion) sesion.type = 'playback';
    if (!medido.current) { medido.current = true; void logEvent('cta_click', articulo, 'blog_discomovil mesa'); }
    // El confeti es un disparo, no un interruptor: cada toque lanza otro.
    const activo = id === 'confeti' ? true : !on[id];
    setOn(o => ({ ...o, [id]: activo }));
    sonar('clic');
    if (id === 'musica') { if (activo) sonar('musica'); else sonidos.current.musica?.pause(); }
    if (id === 'humo' && activo) sonar('humo');
    if (id === 'confeti') { setTirada(t => t + 1); sonar('confeti'); }
  };

  const faltan = MANDOS.filter(m => !on[m.id]).length;
  const mensaje = faltan === 4 ? 'El salón está listo y en silencio. Empieza por la música.'
    : faltan === 0 ? '¡Ya tienes la fiesta! El humo y el confeti, pregunta si van en el precio.'
    : `Vas bien. Te ${faltan === 1 ? 'falta uno' : `faltan ${faltan}`}.`;

  return (
    <section id="mesa" className="scroll-mt-4" style={{ background: '#3B0764', color: '#fff' }}>
      <style>{`@keyframes haz{0%,100%{transform:rotate(-24deg)}50%{transform:rotate(24deg)}}@keyframes cae{from{transform:translateY(-10%) rotate(0)}to{transform:translateY(130%) rotate(720deg)}}@keyframes niebla{0%{transform:translateX(-8%)}100%{transform:translateX(8%)}}@media (prefers-reduced-motion:reduce){.haz,.papel,.niebla{animation:none!important}}`}</style>
      <div className="relative overflow-hidden h-[18rem] sm:h-[28rem] lg:h-[34rem]">
        <img src="/images/blog/discomovil/salon.jpg" alt="Salón de celebraciones con pista de baile y focos" loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-[filter] duration-700" style={{ filter: on.luces ? 'brightness(1.05) saturate(1.3)' : 'brightness(.35) saturate(.5)' }} />
        {on.luces && HAZ.map(h => (
          <span key={h.left} className="haz absolute top-0 w-28 h-[110%] pointer-events-none" style={{ left: h.left, marginLeft: '-3.5rem', transformOrigin: '50% 0', animation: `haz 3.2s ease-in-out ${h.retraso} infinite`, background: `linear-gradient(${h.color}cc, transparent 85%)`, clipPath: 'polygon(46% 0, 54% 0, 100% 100%, 0 100%)', mixBlendMode: 'screen' }} />
        ))}
        {on.humo && <span className="niebla absolute -inset-x-16 bottom-0 h-3/5 pointer-events-none" style={{ animation: 'niebla 6s ease-in-out infinite alternate', background: 'radial-gradient(40% 60% at 20% 100%, #ffffffdd, transparent), radial-gradient(45% 70% at 55% 100%, #ffffffcc, transparent), radial-gradient(40% 55% at 85% 100%, #ffffffdd, transparent)' }} />}
        {tirada > 0 && <div key={tirada} className="absolute inset-0 pointer-events-none" aria-hidden="true">
          {PAPELES.map((p, i) => <span key={i} className="papel absolute -top-4 h-full w-2.5" style={{ left: `${p.left}%`, animation: `cae ${p.dura}s linear ${p.retraso}s both` }}><span className="block w-2.5 h-4" style={{ background: p.color }} /></span>)}
        </div>}
      </div>
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 text-center">
        <h2 className="text-3xl sm:text-4xl font-black mb-2">Monta tú la fiesta</h2>
        <p className="text-lg font-bold mb-5 min-h-[3.5rem] sm:min-h-0" style={{ color: '#FFD84D' }} aria-live="polite">{mensaje}</p>
        <div className="flex flex-wrap justify-center gap-3">
          {MANDOS.map(({ id, nombre, Icon }) => (
            <button key={id} type="button" aria-pressed={on[id]} onClick={() => pulsar(id)} className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full font-black transition-transform active:scale-95"
              style={on[id] ? { background: '#FFD84D', color: '#161412' } : { background: '#fff', color: '#3B0764' }}><Icon size={20} /> {nombre}</button>))}
        </div>
        <p className="text-[11px] mt-6" style={{ color: '#E9D5FF' }}>
          Con sonido. Foto: <a className="underline" target="_blank" rel="noopener" href="https://www.pexels.com/photo/stage-lights-test-in-empty-venue-12688989/">Pexels</a>. Sonidos CC0 de Freesound: <a className="underline" target="_blank" rel="noopener" href="https://freesound.org/s/830002/">bassimat</a>, <a className="underline" target="_blank" rel="noopener" href="https://freesound.org/s/842480/">Moulaythami</a>, <a className="underline" target="_blank" rel="noopener" href="https://freesound.org/s/645844/">Annesy</a> y <a className="underline" target="_blank" rel="noopener" href="https://freesound.org/s/458398/">Breviceps</a>.
        </p>
      </div>
    </section>
  );
}
