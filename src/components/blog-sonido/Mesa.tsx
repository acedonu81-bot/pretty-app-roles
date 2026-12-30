import { useEffect, useRef, useState } from 'react';
import { Mic, Square, Volume2 } from 'lucide-react';
import { logEvent } from '@/lib/track';

/**
 * La prueba de sonido del artículo del técnico (30 dic 2026): una voz y una
 * música reales que hay que equilibrar; si el micro se pone delante del altavoz,
 * acopla. Todo se oye de verdad.
 * - Voz: dynamique, Freesound 562810, CC0. Música: Freesound 572397, CC0.
 *   Acople: Breviceps, Freesound 489566, CC0. Foto: freestocks.org, CC0.
 */
type Pista = 'voz' | 'musica' | 'acople';
type Mandos = { voz: number; musica: number; grave: number; delante: boolean };
const INICIO: Mandos = { voz: 30, musica: 85, grave: 8, delante: false };

export function veredicto({ voz, musica, grave, delante }: Mandos) {
  if (delante && voz > 40) return { titulo: '¡Acople!', texto: 'El micro recoge su propio altavoz y el sonido da vueltas. Aparta el micro o baja la voz.', color: '#B91C1C' };
  if (voz < 20) return { titulo: 'No se oye a quien habla', texto: 'Sube la voz.', color: '#B45309' };
  if (voz - musica < 15) return { titulo: 'La música tapa la voz', texto: 'En un discurso la música acompaña: bájala.', color: '#B45309' };
  if (grave > 3) return { titulo: 'Retumba', texto: 'Se entiende, pero el grave ensucia. Quita graves.', color: '#B45309' };
  return { titulo: 'Así se oye bien', texto: 'Esto es lo que hace toda la noche, canción a canción y micro a micro.', color: '#047857' };
}

export default function Mesa({ articulo }: { articulo: string }) {
  const [m, setM] = useState<Mandos>(INICIO);
  const [sonando, setSonando] = useState(false);
  const audio = useRef<{ ctx: AudioContext; gan: Record<Pista, GainNode>; grave: BiquadFilterNode; fuentes: AudioBufferSourceNode[] } | null>(null);
  const pidiendo = useRef(false);
  const actual = useRef(m);
  const medido = useRef(false);
  const v = veredicto(m);

  const aplicar = (x: Mandos) => {
    const a = audio.current;
    if (!a) return;
    const t = a.ctx.currentTime;
    a.gan.voz.gain.setTargetAtTime((x.voz / 100) ** 2 * 1.6, t, 0.03);
    a.gan.musica.gain.setTargetAtTime((x.musica / 100) ** 2, t, 0.03);
    a.grave.gain.setTargetAtTime(x.grave, t, 0.03);
    // El acople crece poco a poco, como en una sala.
    a.gan.acople.gain.setTargetAtTime(x.delante && x.voz > 40 ? 0.45 : 0, t, x.delante ? 0.5 : 0.05);
  };

  const parar = () => {
    audio.current?.fuentes.forEach(f => f.stop());
    void audio.current?.ctx.close();
    audio.current = null;
    setSonando(false);
  };
  useEffect(() => () => { void audio.current?.ctx.close(); audio.current = null; }, []);

  const empezar = async () => {
    if (audio.current || pidiendo.current) return;
    pidiendo.current = true;
    // En iPhone, sin esto el interruptor de silencio apaga el sonido.
    const sesion = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (sesion) sesion.type = 'playback';
    const ctx = new AudioContext();
    void ctx.resume();
    try {
      const pistas: Pista[] = ['voz', 'musica', 'acople'];
      const bufs = await Promise.all(pistas.map(async n => ctx.decodeAudioData(await (await fetch(`/sounds/sonido/${n}.mp3`)).arrayBuffer())));
      const grave = ctx.createBiquadFilter();
      grave.type = 'lowshelf';
      grave.frequency.value = 180;
      grave.connect(ctx.destination);
      const gan = {} as Record<Pista, GainNode>;
      const fuentes = pistas.map((n, i) => {
        const g = ctx.createGain();
        g.gain.value = 0;
        g.connect(n === 'musica' ? grave : ctx.destination);
        gan[n] = g;
        const f = ctx.createBufferSource();
        f.buffer = bufs[i];
        f.loop = true;
        f.connect(g);
        f.start();
        return f;
      });
      audio.current = { ctx, gan, grave, fuentes };
      aplicar(actual.current);
      setSonando(true);
    } catch {
      void ctx.close(); // sin sonido, el veredicto sigue funcionando
    } finally {
      pidiendo.current = false;
    }
  };

  const mover = (cambio: Partial<Mandos>) => {
    const x = { ...actual.current, ...cambio };
    actual.current = x;
    setM(x);
    aplicar(x);
    if (!medido.current) { medido.current = true; void logEvent('cta_click', articulo, 'blog_sonido mesa'); }
    if (veredicto(x).titulo === 'Así se oye bien') void logEvent('cta_click', articulo, 'blog_sonido mesa lograda');
  };

  const canal = (id: 'voz' | 'musica' | 'grave', label: string, min: number, max: number, valor: string) => (
    <label className="block mb-5">
      <span className="flex justify-between text-base font-black mb-1"><span>{label}</span><span className="tabular-nums">{valor}</span></span>
      <input type="range" min={min} max={max} value={m[id]} onChange={e => mover({ [id]: Number(e.target.value) })} className="w-full h-8 accent-white" />
    </label>
  );

  return (
    <section id="mesa" className="grid lg:grid-cols-2 scroll-mt-4" style={{ background: '#4C1D95', color: '#fff' }}>
      <div className="relative min-h-[16rem] lg:min-h-[36rem]">
        <img src="/images/blog/sonido/mesa.jpg" alt="Mesa de mezclas analógica con sus faders y potenciómetros" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
        <p className="absolute left-2 bottom-2 text-xs px-2 py-1 rounded" style={{ background: 'rgba(0,0,0,0.6)' }}>Foto: freestocks.org (CC0)</p>
      </div>
      <div className="px-5 sm:px-10 lg:px-14 py-10">
        <h2 className="text-3xl sm:text-4xl font-black mb-3">Haz tú la prueba de sonido</h2>
        <p className="text-lg mb-6">Alguien va a dar un discurso y la música está a tope. Dale a escuchar y deja la sala lista.</p>
        <button type="button" onClick={() => { if (sonando) parar(); else void empezar(); }}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-black mb-7" style={{ background: '#fff', color: '#4C1D95' }}>
          {sonando ? <><Square size={18} /> Parar</> : <><Volume2 size={18} /> Escuchar la sala</>}
        </button>
        {canal('voz', 'Voz', 0, 100, `${m.voz}`)}
        {canal('musica', 'Música', 0, 100, `${m.musica}`)}
        {canal('grave', 'Graves de la música', -12, 12, `${m.grave > 0 ? '+' : ''}${m.grave} dB`)}
        <button type="button" aria-pressed={m.delante} onClick={() => mover({ delante: !m.delante })}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-black mb-6" style={{ border: '2px solid #fff', background: m.delante ? '#B91C1C' : 'transparent' }}>
          <Mic size={16} /> {m.delante ? 'Quitar el micro de delante del altavoz' : 'Poner el micro delante del altavoz'}
        </button>
        <div aria-live="polite" className="rounded-xl p-5" style={{ background: '#fff', color: '#161412' }}>
          <p className="text-2xl font-black" style={{ color: v.color }}>{v.titulo}</p>
          <p className="text-base">{v.texto}</p>
        </div>
      </div>
    </section>
  );
}
