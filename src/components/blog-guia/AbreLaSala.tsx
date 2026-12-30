import { useState } from 'react';
import { ClipboardList, Disc3, DoorOpen, GlassWater, Lightbulb, Megaphone, Shirt, Square } from 'lucide-react';
import { CONVENIO, type PuestoConvenio } from '@/data/convenioDiscoteca';
import { useMezcla } from './useMezcla';

/** En qué orden se nota que falta cada uno. */
const PUESTOS: { id: PuestoConvenio; nombre: string; Icon: typeof Disc3; falta: string }[] = [
  { id: 'djResidente', nombre: 'DJ residente', Icon: Disc3, falta: 'Todo listo y en silencio. Alguien pregunta si es un velatorio.' },
  { id: 'control', nombre: 'Puerta y taquilla', Icon: DoorOpen, falta: 'No hay nadie en la puerta. Entra quien quiere y no sabes cuántos sois.' },
  { id: 'bartender', nombre: 'Barra', Icon: GlassWater, falta: 'La sala llena y nadie sirve una copa. Ahí se va la caja de la noche.' },
  { id: 'sonido', nombre: 'Sonido y luces', Icon: Lightbulb, falta: 'Suena a radio de cocina y la sala está a oscuras. Falta quien toque los mandos.' },
  { id: 'rrpp', nombre: 'Relaciones públicas', Icon: Megaphone, falta: 'Suena bien, se ve bien y sois catorce. Nadie ha traído gente.' },
  { id: 'jefeSala', nombre: 'Jefe de sala', Icon: ClipboardList, falta: 'Se rompe un grifo de cerveza y los seis se miran entre ellos.' },
  { id: 'guardarropa', nombre: 'Guardarropa', Icon: Shirt, falta: 'Cuarenta abrigos encima de un altavoz. Es enero.' },
];
const num = (s: string) => Number(s.replace(/\./g, '').replace(',', '.').replace(/[^\d.]/g, ''));
const eur = (n: number) => `${n.toFixed(2).replace('.', ',')} €`;

/** Una sala vacía que se enciende puesto a puesto: se oye, se ve y se suma lo que marca el convenio. */
export default function AbreLaSala({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar, suena } = useMezcla(articulo, 'abre_la_sala');
  const [dentro, setDentro] = useState<PuestoConvenio[]>([]);
  const esta = (id: PuestoConvenio, d = dentro) => d.includes(id);
  const mezcla = (d: PuestoConvenio[]) => ({
    limpio: esta('djResidente', d) && esta('sonido', d) ? 0.55 : 0,
    radio: esta('djResidente', d) && !esta('sonido', d) ? 0.35 : 0,
    gente: esta('rrpp', d) ? 0.6 : 0,
    hielo: esta('bartender', d) ? 0.8 : 0,
  });
  const alternar = (id: PuestoConvenio) => {
    const d = esta(id) ? dentro.filter(x => x !== id) : [...dentro, id];
    setDentro(d);
    const v = mezcla(d);
    if (suena) (Object.keys(v) as (keyof typeof v)[]).forEach(k => volumen(k, v[k]));
    else if (d.length) void poner([
      { id: 'limpio', src: '/sounds/guias/sala-tema.mp3', volumen: v.limpio },
      { id: 'radio', src: '/sounds/guias/sala-tema.mp3', volumen: v.radio, filtro: { tipo: 'highpass', hz: 1400 } },
      { id: 'gente', src: '/sounds/guias/sala-gente.mp3', volumen: v.gente },
      { id: 'hielo', src: '/sounds/guias/sala-hielo.mp3', volumen: v.hielo },
    ]);
  };
  const suma = dentro.reduce((s, id) => s + num(CONVENIO[id].dia), 0);
  const fallo = PUESTOS.find(p => !esta(p.id));
  const luz = esta('sonido') ? 1 : 0.32;
  return (
    <section ref={zona} aria-labelledby="pieza" className="relative overflow-hidden" style={{ background: '#312E81', color: '#fff' }}>
      <img src="/images/blog/guias/sala-2.jpg" alt="" className="absolute inset-0 w-full h-full object-cover motion-safe:transition-all duration-700" style={{ opacity: luz, filter: esta('rrpp') ? 'none' : 'blur(5px)' }} />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, rgba(30,27,75,.86) 20%, rgba(30,27,75,.35))' }} />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 lg:py-14">
        <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight">Son las once y media. Abre la sala</h2>
        <p className="text-lg mt-2 mb-3 lg:mb-7">Mete a la gente en su puesto. Oirás qué cambia.</p>
        <div className="flex flex-col lg:grid grid-cols-[1fr_1fr] gap-4 lg:gap-20 lg:items-center">
          <ul className="order-2 lg:order-1">{PUESTOS.map(({ id, nombre, Icon }) => {
            const on = esta(id);
            return (
              <li key={id}><button type="button" aria-pressed={on} onClick={() => alternar(id)} className="flex items-center gap-3 w-full py-2 sm:py-3 px-3 text-left text-lg sm:text-xl font-black transition-colors" style={{ borderTop: '1px solid rgba(255,255,255,.45)', background: on ? '#FFD84D' : 'transparent', color: on ? '#161412' : '#fff' }}>
                <Icon size={24} className="shrink-0" /><span className="flex-1">{nombre}</span><span className="text-base font-bold tabular-nums whitespace-nowrap">{CONVENIO[id].dia}</span>
              </button></li>);
          })}</ul>
          <div className="order-1 lg:order-2">
            <p className="text-4xl sm:text-7xl font-black tabular-nums leading-none">{eur(suma)}</p>
            <p className="text-sm sm:text-base mt-1">Mínimo de esa noche en sueldos brutos, uno por puesto.</p>
            <p className="text-lg sm:text-3xl font-black leading-snug mt-2 sm:mt-5 min-h-[4.6rem] sm:min-h-[8rem]" style={{ color: '#FFD84D' }} aria-live="polite">{!dentro.length ? 'Persiana bajada y nadie dentro. Empieza por donde quieras.' : fallo ? fallo.falta : 'Ahora sí hay discoteca. Con una barra más, otra persona más.'}</p>
            {suena && <button type="button" onClick={callar} className="inline-flex items-center gap-2 py-2 font-bold underline underline-offset-4"><Square size={16} fill="currentColor" /> Quitar el sonido</button>}
          </div>
        </div>
        <p className="text-xs mt-6 max-w-3xl">Música de <a className="underline" href="https://freesound.org/s/617582/" target="_blank" rel="noopener noreferrer">lakepunch</a>, gente de <a className="underline" href="https://freesound.org/s/741282/" target="_blank" rel="noopener noreferrer">xkeril</a> y hielos de <a className="underline" href="https://freesound.org/s/563285/" target="_blank" rel="noopener noreferrer">syntheffects</a> (CC0). Foto: <a className="underline" href="https://burst.shopify.com/photos/underground-concert" target="_blank" rel="noopener noreferrer">Burst</a>, licencia libre.</p>
      </div>
    </section>
  );
}
