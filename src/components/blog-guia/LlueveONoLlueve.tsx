import { useEffect, useState } from 'react';
import { CloudRain, Sun } from 'lucide-react';
import { DIAS_MES, MESES, OVIEDO, diasDeLluvia } from '@/data/climaBodas';
import MarcoPieza from './MarcoPieza';
import { useMezcla } from './useMezcla';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;

/** Eliges mes, te casas un día cualquiera y ves si llueve, con los días de lluvia de AEMET en Oviedo. */
export default function LlueveONoLlueve({ articulo }: { articulo: string }) {
  const { zona, poner, callar } = useMezcla(articulo, 'llueve_boda');
  const [mes, setMes] = useState(5);
  const [dia, setDia] = useState(-1);
  const [vueltas, setVueltas] = useState(0);
  const [bodas, setBodas] = useState({ total: 0, agua: 0 });
  const dias = DIAS_MES[mes];
  const moja = diasDeLluvia(mes);
  const gira = vueltas > 0;
  const listo = dia >= 0 && !gira;
  const llueve = listo && moja.has(dia);

  useEffect(() => {
    if (!gira) return;
    const t = window.setTimeout(() => {
      const d = Math.floor(Math.random() * dias);
      setDia(d);
      setVueltas(v => v - 1);
      if (vueltas > 1) return;
      const agua = diasDeLluvia(mes).has(d);
      setBodas(b => ({ total: b.total + 1, agua: b.agua + (agua ? 1 : 0) }));
      void poner(agua ? [{ id: 'agua', src: '/sounds/guias/lluvia.mp3', volumen: 0.9 }, { id: 'gaita', src: '/sounds/guias/gaitas-asturias.mp3', volumen: 0.25, filtro: { tipo: 'lowpass', hz: 700 } }]
        : [{ id: 'gaita', src: '/sounds/guias/gaitas-asturias.mp3', volumen: 0.7 }]);
    }, 60 + (12 - vueltas) * 12);
    return () => clearTimeout(t);
  }, [gira, vueltas, dias, mes, poner]);

  const deCada = Math.round((OVIEDO.lluvia[mes] / dias) * 10);
  return (
    <MarcoPieza zona={zona} color="#166534" foto="oviedo-2" alt="Sillas blancas en un prado, listas para una ceremonia" pos="60% 60%" titulo="¿Os llueve o no os llueve?"
      sobre={<>
        <img src="/images/blog/guias/oviedo-3.jpg" alt={llueve ? 'Unos novios se besan bajo un paraguas transparente lleno de gotas' : ''} aria-hidden={!llueve} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500" style={{ objectPosition: '65% 40%', opacity: llueve ? 1 : 0 }} />
        {listo && <p className="absolute left-0 bottom-0 flex items-center gap-2 px-4 py-2 text-xl sm:text-3xl font-black" style={{ background: llueve ? '#BAE6FD' : '#FFD84D', color: '#161412' }}>{llueve ? <CloudRain /> : <Sun />}{dia + 1} de {MESES[mes]}</p>}
      </>}
      creditos={<>Días con 1 mm de lluvia o más, de media, en Oviedo: {enlace(OVIEDO.url, 'AEMET, valores normales 1981-2010')}. Qué días concretos caen es un ejemplo, y a veces solo llueve de madrugada. Gaitas asturianas grabadas por {enlace('https://freesound.org/people/HerbertBoland/sounds/142022/', 'HerbertBoland')} ({enlace('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0')}, recortadas) y lluvia de {enlace('https://freesound.org/s/534929/', 'jordanrainer325')} (CC0). Fotos: Pexels, {enlace('https://www.pexels.com/photo/a-garden-wedding-reception-on-green-grass-field-9439453/', 'prado')} y {enlace('https://www.pexels.com/photo/couple-kissing-under-umbrella-2959197/', 'paraguas')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Elige mes y casaos un día cualquiera. Los días de lluvia son los que mide AEMET en Oviedo.</p>
      <label className="flex justify-between text-base font-bold mt-3" htmlFor="llueve-mes"><span>Mes</span><span>{MESES[mes]}</span></label>
      <input id="llueve-mes" type="range" min={0} max={11} value={mes} aria-valuetext={MESES[mes]} disabled={gira} onChange={e => { callar(); setDia(-1); setBodas({ total: 0, agua: 0 }); setMes(Number(e.target.value)); }} className="w-full h-8" style={{ accentColor: '#FFD84D' }} />
      <ul className="grid grid-cols-8 sm:grid-cols-10 gap-1 mt-2" aria-label={`${moja.size} días de lluvia de ${dias}`}>{Array.from({ length: dias }, (_, d) => {
        const agua = moja.has(d);
        return <li key={d} className="h-7 sm:h-9 flex items-center justify-center" style={{ background: d === dia ? '#fff' : agua ? '#7DD3FC' : 'rgba(255,216,77,.9)', color: '#161412', outline: d === dia ? '3px solid #fff' : undefined }}>{agua ? <CloudRain size={17} aria-hidden /> : <Sun size={17} aria-hidden />}</li>;
      })}</ul>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
        <button type="button" disabled={gira} onClick={() => { callar(); setVueltas(12); }} className="px-7 py-3 text-lg font-black" style={{ background: '#FFD84D', color: '#161412' }}>{gira ? 'A ver, a ver…' : bodas.total ? 'Otra boda' : 'Casaos un día cualquiera'}</button>
        <p className="text-base font-bold">{bodas.total ? `${bodas.total} ${bodas.total === 1 ? 'boda' : 'bodas'}, ${bodas.agua} con lluvia` : `En ${MESES[mes]} llueve ${deCada} de cada 10 días`}</p>
      </div>
      <p className="text-lg leading-snug font-bold mt-3 min-h-[5.5rem]" aria-live="polite">{!listo ? '' : llueve
        ? 'Llueve. Si el DJ tiene un sitio cubierto con enchufe, son diez minutos de mudanza. Si no lo tiene, os habéis quedado sin baile.'
        : 'Seco. Aun así, el equipo va bajo techo: aquí un chaparrón no avisa y un altavoz mojado no se arregla en la boda.'}</p>
    </MarcoPieza>
  );
}
