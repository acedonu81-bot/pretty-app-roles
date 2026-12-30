import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { fotoOptimizada } from '@/lib/imagen';
import { track } from '@/lib/track';

// Portada de /auth (30 dic 2026, opción B): uno grande y cuatro que van
// rotando. Selección a mano por la calidad de la foto; el orden es este.
// `pos` es el encuadre de cada foto al recortarla.
export const DJS_PORTADA = [
  { id: 'f131e147-b001-47d6-b2ca-7ad28badac20', nombre: 'Alvany Music', pos: '50% 20%' },
  { id: 'd8d7d67e-647d-419c-961a-e8dc0416093c', nombre: 'Nerodj', pos: '60% 30%' },
  { id: '704dbf4e-b376-4841-84b8-2fe62c9dd499', nombre: 'DJ Suburbia', pos: '60% 30%' },
  { id: 'f6ca257b-237b-4ad9-91bd-11dae9e3283e', nombre: 'Jonny', pos: '50% 20%' },
  { id: '869543a9-47a0-42c8-afc7-3f4bbf12c5bc', nombre: 'DJ Angel La Esencia', pos: '50% 20%' },
  { id: '2bb17165-6215-4502-8a08-535270b47258', nombre: 'Luceral', pos: '60% 30%' },
  { id: '3d2ee8e4-a000-45ab-80f2-e8f345441891', nombre: 'Martí Calle', pos: '50% 30%' },
  { id: 'e77216bc-e34a-4355-b17e-f2b6592056d8', nombre: 'Aitor Baena', pos: '55% 30%' },
];
const HUECOS = 5;
const ANCHO_GRANDE = 1000;
const ANCHO_PEQUE = 500;
const CADA_MS = 3500;

type Dj = (typeof DJS_PORTADA)[number] & { foto: string; zona: string | null };

async function fetchPortada(): Promise<Dj[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('user_id, zone, photo_url')
    .in('user_id', DJS_PORTADA.map(d => d.id))
    .not('photo_url', 'is', null)
    .or('is_public.is.null,is_public.eq.true');
  if (error) throw error;
  // Quien oculta su ficha desaparece. Con varias filas por persona, la primera.
  return DJS_PORTADA.flatMap(d => {
    const p = data?.find(f => f.user_id === d.id);
    return p?.photo_url ? [{ ...d, foto: p.photo_url, zona: p.zone }] : [];
  });
}

const PortadaDjs = () => {
  const { data: djs } = useQuery({ queryKey: ['auth-portada-djs'], queryFn: fetchPortada, staleTime: 10 * 60_000 });
  const [vuelta, setVuelta] = useState(0);
  // Con el ratón o el dedo encima no se mueve: si no, se abre otra ficha.
  const [quieto, setQuieto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const hay = (djs?.length ?? 0) >= HUECOS;

  // La foto que entra tiene que estar ya descargada o el hueco se ve negro.
  useEffect(() => {
    djs?.forEach(d => [ANCHO_GRANDE, ANCHO_PEQUE].forEach(ancho => { new Image().src = fotoOptimizada(d.foto, ancho, 82); }));
  }, [djs]);

  useEffect(() => {
    if (!hay || quieto || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => { if (!document.hidden) setVuelta(v => v + 1); }, CADA_MS);
    return () => clearInterval(t);
  }, [hay, quieto]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !hay || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { track('auth_fichas_vistas', { n: HUECOS }); obs.disconnect(); }
    }, { threshold: 0.3 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [hay]);

  if (!djs || !hay) return null;

  return (
    <div ref={ref} className="mb-5">
      <style>{'@keyframes portadaEntra{from{opacity:0;transform:scale(1.04)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){.portada-entra{animation:none!important}}'}</style>
      <p className="text-[0.75rem] font-black uppercase tracking-wider mb-2" style={{ color: 'rgba(0,0,0,0.45)' }}>
        Ya están en XPEAK
      </p>
      <div className="grid grid-cols-2 gap-2"
        onPointerEnter={() => setQuieto(true)} onPointerLeave={() => setQuieto(false)}
        onPointerCancel={() => setQuieto(false)}
        onFocus={() => setQuieto(true)} onBlur={() => setQuieto(false)}>
        {Array.from({ length: HUECOS }, (_, i) => {
          const d = djs[(vuelta + i) % djs.length];
          const grande = i === 0;
          return (
            <Link key={i} to={`/p/${d.id}`}
              onClick={() => track('auth_ficha_click', { rol: 'dj', pos: i + 1 })}
              className={`relative block overflow-hidden rounded-2xl ${grande ? 'col-span-2 aspect-square' : 'aspect-[4/5]'}`}
              style={{ background: '#111' }}>
              <div key={d.id} className="portada-entra absolute inset-0" style={{ animation: 'portadaEntra .7s ease both' }}>
                <img src={fotoOptimizada(d.foto, grande ? ANCHO_GRANDE : ANCHO_PEQUE, 82)} alt={d.nombre} decoding="async"
                  className="w-full h-full object-cover" style={{ objectPosition: d.pos }} />
                <div className="absolute inset-x-0 bottom-0 px-3 pt-9 pb-2.5"
                  style={{ background: 'linear-gradient(transparent, rgba(0,0,0,0.88))' }}>
                  <p className={`font-black leading-tight text-white ${grande ? 'text-[1.35rem]' : 'text-[0.9rem]'}`}>{d.nombre}</p>
                  <p className="text-xs font-semibold" style={{ color: '#E8CE73' }}>DJ{d.zona ? ` · ${d.zona}` : ''}</p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default PortadaDjs;
