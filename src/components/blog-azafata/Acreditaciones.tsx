import { useCallback, useEffect, useRef, useState } from 'react';
import { IdCard, Minus, Plus, Printer } from 'lucide-react';
import { rangoPersonal } from '@/data/preciosOficios';
import { logEvent } from '@/lib/track';
import { trackBlogCtaClick } from '@/lib/blogAnalytics';

/**
 * Mesa de acreditaciones del artículo de precios de azafatas (30 dic 2026): se
 * reparte una acreditación por azafata, se eligen las horas y sale el ticket con
 * lo que cuesta el equipo. El precio sale de las tarifas publicadas en XPEAK.
 * - Foto: RDNE Stock project, Pexels.
 * - Pitido: kalisemorrison, Freesound, CC0. Impresora: azumarill, Freesound, CC0.
 */
const HORAS = [4, 6, 8, 10];
const MAX = 8;

export default function Acreditaciones({ articulo }: { articulo: string }) {
  const [personas, setPersonas] = useState(2);
  const [horas, setHoras] = useState(8);
  const [impreso, setImpreso] = useState(false);
  const sonidos = useRef<Record<string, HTMLAudioElement>>({});
  const medido = useRef(false);

  useEffect(() => {
    const s = sonidos.current;
    ['pitido', 'ticket'].forEach(n => { const a = new Audio(`/sounds/azafata/${n}.mp3`); a.preload = 'auto'; s[n] = a; });
    return () => Object.values(s).forEach(a => a.pause());
  }, []);

  const sonar = useCallback((nombre: string) => {
    // En iPhone, sin esto el interruptor de silencio apaga el sonido.
    const sesion = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (sesion) sesion.type = 'playback';
    Object.values(sonidos.current).forEach(a => a.pause());
    const a = sonidos.current[nombre];
    if (!a) return;
    a.currentTime = 0;
    void a.play().catch(() => { /* sin sonido se calcula igual */ });
  }, []);

  const tocar = () => {
    if (!medido.current) { medido.current = true; void logEvent('cta_click', articulo, 'blog_azafata acreditaciones'); }
    setImpreso(false);
  };
  const cambiar = (d: number) => { tocar(); setPersonas(p => Math.min(MAX, Math.max(1, p + d))); sonar('pitido'); };
  const imprimir = () => { tocar(); setImpreso(true); sonar('ticket'); void logEvent('cta_click', articulo, `blog_azafata ticket ${personas}x${horas}`); };

  return (
    <section id="equipo" className="grid lg:grid-cols-2 scroll-mt-4" style={{ background: '#115E59', color: '#fff' }}>
      <div className="relative min-h-[18rem] lg:min-h-[36rem]">
        <img src="/images/blog/azafata/mesa.jpg" alt="Acreditaciones con cordón ordenadas sobre la mesa de recepción de un evento" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
        <ul className="absolute left-3 right-3 bottom-3 flex flex-wrap gap-2" aria-hidden="true">
          {Array.from({ length: personas }, (_, i) => (
            <li key={i} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-black shadow-lg animate-in zoom-in-50 motion-reduce:animate-none" style={{ background: '#fff', color: '#115E59' }}><IdCard size={16} /> Azafata {i + 1}</li>
          ))}
        </ul>
      </div>
      <div className="px-5 sm:px-10 lg:px-14 py-10">
        <h2 className="text-3xl sm:text-4xl font-black mb-3">Monta tu mostrador</h2>
        <p className="text-lg mb-6">Reparte las acreditaciones, elige las horas y saca el ticket.</p>
        <p className="text-sm font-bold uppercase tracking-widest mb-2">Azafatas</p>
        <div className="flex items-center gap-4 mb-6">
          <button type="button" onClick={() => cambiar(-1)} disabled={personas === 1} aria-label="Quitar una azafata" className="w-12 h-12 rounded-full flex items-center justify-center disabled:opacity-40" style={{ background: '#fff', color: '#115E59' }}><Minus /></button>
          <span className="text-5xl font-black w-12 text-center" aria-live="polite">{personas}</span>
          <button type="button" onClick={() => cambiar(1)} disabled={personas === MAX} aria-label="Añadir una azafata" className="w-12 h-12 rounded-full flex items-center justify-center disabled:opacity-40" style={{ background: '#FFD84D', color: '#161412' }}><Plus /></button>
        </div>
        <p className="text-sm font-bold uppercase tracking-widest mb-2">Horas</p>
        <div className="flex flex-wrap gap-2 mb-6">
          {HORAS.map(h => (
            <button key={h} type="button" aria-pressed={horas === h} onClick={() => { tocar(); setHoras(h); sonar('pitido'); }} className="px-5 py-2.5 rounded-full font-black"
              style={horas === h ? { background: '#FFD84D', color: '#161412' } : { background: 'transparent', color: '#fff', boxShadow: 'inset 0 0 0 2px #fff' }}>{h} h</button>
          ))}
        </div>
        {!impreso
          ? <button type="button" onClick={imprimir} className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-black" style={{ background: '#fff', color: '#115E59' }}><Printer size={18} /> Sacar el ticket</button>
          : <div className="max-w-sm p-5 animate-in slide-in-from-top-4 motion-reduce:animate-none" style={{ background: '#FFFDF7', color: '#161412', borderBottom: '6px dashed #115E59' }} aria-live="polite">
              <p className="text-xs font-black uppercase tracking-widest mb-1">{personas} {personas === 1 ? 'azafata' : 'azafatas'} × {horas} horas</p>
              <p className="text-4xl font-black" style={{ color: '#C2410C' }}>{rangoPersonal(personas * horas)}</p>
              <p className="text-sm mt-2 mb-4">Sin contar el margen de una agencia ni el desplazamiento.</p>
              <a href="/contratar-azafata" onClick={() => trackBlogCtaClick({ component: 'inline', role: 'azafata_org', href: '/contratar-azafata', article_path: articulo })}
                className="inline-block px-5 py-2.5 rounded-xl font-black text-sm" style={{ background: '#C2410C', color: '#fff' }}>Pedir este equipo</a>
            </div>}
        <p className="text-[11px] mt-6" style={{ color: '#CCFBF1' }}>
          Con sonido. Foto: <a className="underline" target="_blank" rel="noopener" href="https://www.pexels.com/photo/id-s-on-the-table-7648020/">RDNE Stock project</a> (Pexels). Pitido: <a className="underline" target="_blank" rel="noopener" href="https://freesound.org/s/202530/">kalisemorrison</a> (CC0). Impresora: <a className="underline" target="_blank" rel="noopener" href="https://freesound.org/s/345057/">azumarill</a> (CC0).
        </p>
      </div>
    </section>
  );
}
