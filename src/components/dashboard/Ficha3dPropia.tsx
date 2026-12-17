import { useEffect, useRef, useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { planDe } from '@/lib/ventajasPlan';
import { ficha3dDe, paletaDe, RECORTES_3D } from '@/lib/ficha3d';
import { Ficha3dFondo, Ficha3dRecorte, estiloFicha3d, useFicha3dActiva } from '@/components/Ficha3d';

/**
 * Ficha 3D en Mi perfil (17 dic 2026), arriba del todo. Dos casos:
 * - DJ con recorte hecho por XPEAK (Premium o prueba): ve cómo queda y la activa/desactiva con un interruptor.
 * - DJ Premium sin recorte: se lo crea él mismo desde su foto (todo en su navegador, lib/ficha3dAuto.ts),
 *   lo ve y lo activa o no.
 * Desactivarla no borra el recorte (profiles.ficha3d_off); "Quitarla" borra el creado por el DJ.
 */
export default function Ficha3dPropia() {
  const { user } = useAuth();
  const profile = useProfile();
  const [guardado, setGuardado] = useState<{ url: string | null; foto: string | null; off: boolean } | null>(null);
  const [fase, setFase] = useState<'reposo' | 'trabajando' | 'vista'>('reposo');
  const [texto, setTexto] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [vista, setVista] = useState<{ blob: Blob; url: string } | null>(null);
  const [guardando, setGuardando] = useState(false);
  const mini = useRef<HTMLDivElement>(null);

  const foto = profile.photo_url && profile.photo_url.trim().length > 5 ? profile.photo_url : null;
  const esDJ = profile.role === 'dj' || (profile.roles ?? []).includes('dj');
  const userId = user?.id ?? '';
  const premium = planDe(profile.subscription_tier) === 'business';
  // Recorte hecho por XPEAK que le corresponde hoy (Premium o prueba), sin mirar el interruptor.
  const hecho = ficha3dDe(userId, profile.subscription_tier, foto, undefined, { off: false });
  const propio = !hecho && guardado?.url && guardado.foto === foto ? guardado.url : null;
  const [c1, c2] = hecho ? [hecho.c1, hecho.c2] : paletaDe(userId || 'x');
  const mostrarSrc = vista?.url ?? hecho?.src ?? propio;
  const off = !!guardado?.off;
  useFicha3dActiva(mini, !!mostrarSrc && !off);

  useEffect(() => {
    if (!profile.profileId) return;
    (supabase.from('profiles') as any).select('ficha3d_url, ficha3d_foto, ficha3d_off').eq('id', profile.profileId).maybeSingle()
      .then(({ data }: any) => setGuardado({ url: data?.ficha3d_url ?? null, foto: data?.ficha3d_foto ?? null, off: !!data?.ficha3d_off }));
  }, [profile.profileId]);
  useEffect(() => () => { if (vista) URL.revokeObjectURL(vista.url); }, [vista]);

  // Solo DJ con foto, y que tenga ya recorte de XPEAK o pueda crearlo (Premium).
  if (!user || !esDJ || !foto || !(hecho || premium)) return null;

  const cambioFoto = !hecho && !!guardado?.url && guardado.foto !== foto;
  const puedeCrear = !hecho && premium;

  async function fijarOff(valor: boolean) {
    if (!profile.profileId) return;
    const { error: e } = await (supabase.from('profiles') as any).update({ ficha3d_off: valor }).eq('id', profile.profileId);
    if (e) { toast.error('No se pudo cambiar: ' + e.message); return; }
    setGuardado(g => ({ url: g?.url ?? null, foto: g?.foto ?? null, off: valor }));
    toast.success(valor ? 'Ficha 3D desactivada: en el directorio sale tu foto normal.' : 'Ficha 3D activada.');
  }

  async function crear() {
    setError(null); setFase('trabajando'); setTexto('Empezando…');
    try {
      const { crearRecorte } = await import('@/lib/ficha3dAuto');
      const blob = await crearRecorte(foto!, setTexto);
      setVista({ blob, url: URL.createObjectURL(blob) });
      setFase('vista');
    } catch (e: any) {
      setError(e?.message || 'No se pudo crear la ficha 3D.');
      setFase('reposo');
    }
  }

  async function activar() {
    if (!vista || !profile.profileId) return;
    setGuardando(true);
    const ruta = `${user!.id}/ficha3d-${Date.now()}.webp`;
    const { error: e1 } = await supabase.storage.from('audio-sessions').upload(ruta, vista.blob, { contentType: 'image/webp', upsert: false });
    if (e1) { setGuardando(false); toast.error('No se pudo subir tu ficha 3D: ' + e1.message); return; }
    const url = supabase.storage.from('audio-sessions').getPublicUrl(ruta).data.publicUrl;
    const { error: e2 } = await (supabase.from('profiles') as any).update({ ficha3d_url: url, ficha3d_foto: foto, ficha3d_off: false }).eq('id', profile.profileId);
    setGuardando(false);
    if (e2) { toast.error('No se pudo activar: ' + e2.message); return; }
    setGuardado({ url, foto, off: false }); setVista(null); setFase('reposo');
    toast.success('Tu ficha 3D está activa. Ya sale en el directorio.');
  }

  async function quitar() {
    if (!profile.profileId) return;
    const { error: e } = await (supabase.from('profiles') as any).update({ ficha3d_url: null, ficha3d_foto: null }).eq('id', profile.profileId);
    if (e) { toast.error('No se pudo quitar: ' + e.message); return; }
    setGuardado(g => ({ url: null, foto: null, off: g?.off ?? false })); setVista(null); setFase('reposo');
    toast.success('Tu ficha 3D se ha borrado. Puedes crearla de nuevo cuando quieras.');
  }

  const hayFicha = !!(hecho || propio);
  const botonBase = 'px-4 py-2 rounded-xl text-xs font-black';
  return (
    <div className="rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4" style={{ background: '#FFFDF7', border: '1px solid rgba(139,106,0,0.25)' }}>
      <div className="w-full sm:w-44 shrink-0">
        <div ref={mini} className="f3d-hero relative pb-[100%] rounded-2xl" style={{ ...estiloFicha3d({ foto: '', src: '', c1, c2, pop: hecho?.pop ?? 1.4, sube: hecho?.sube }), opacity: off && !vista ? 0.55 : 1 }}>
          <div className="absolute inset-0 rounded-2xl overflow-hidden" style={{ background: '#e9e4d3' }}>
            {mostrarSrc && !(off && !vista) ? <Ficha3dFondo nombre={profile.display_name || ''} /> : <img src={foto} alt="Tu foto" className="w-full h-full object-cover" style={{ objectPosition: '50% 10%' }} crossOrigin="anonymous" />}
          </div>
          {mostrarSrc && !(off && !vista) && <Ficha3dRecorte src={mostrarSrc} nombre={profile.display_name || ''} />}
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-sm font-black" style={{ color: '#111' }}>
            <Sparkles size={15} style={{ color: '#8B6A00' }} aria-hidden="true" /> Tu ficha 3D
            <span className="text-[11px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: '#FBF3DD', color: '#8B6A00' }}>{premium ? 'Premium' : 'Prueba'}</span>
          </p>
          {hayFicha && fase !== 'vista' && (
            <button type="button" role="switch" aria-checked={!off} onClick={() => fijarOff(!off)}
              className="flex items-center gap-2 text-xs font-black" style={{ color: off ? '#555' : '#065f46' }}>
              <span className="relative inline-block w-10 h-6 rounded-full transition-colors" style={{ background: off ? '#cbd5e1' : '#059669' }}>
                <span className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all" style={{ left: off ? 2 : 18 }} />
              </span>
              {off ? 'Desactivada' : 'Activada'}
            </button>
          )}
        </div>
        <p className="text-xs mt-1" style={{ color: '#555' }}>
          {hayFicha && !off ? 'En el directorio sales recortado de tu foto, por encima de la tarjeta, al pasar el ratón.'
            : hayFicha && off ? 'La tienes desactivada: en el directorio sale tu foto normal. Actívala cuando quieras, no se pierde nada.'
            : cambioFoto ? 'Cambiaste tu foto de perfil, así que tu ficha 3D está desactivada. Créala de nuevo con la foto nueva.'
            : 'Tu retrato sale de la tarjeta del directorio al pasar el ratón. Lo creamos aquí con tu foto de perfil, sin enviarla a nadie. Tú decides si se activa.'}
        </p>
        {fase === 'trabajando' && <p className="flex items-center gap-2 text-xs font-bold mt-3" style={{ color: '#8B6A00' }}><Loader2 size={14} className="animate-spin" aria-hidden="true" /> {texto}</p>}
        {error && <p className="text-xs font-semibold mt-3" style={{ color: '#b91c1c' }}>{error}</p>}
        {fase === 'vista' && <p className="text-xs mt-3" style={{ color: '#555' }}>Pasa el ratón por la tarjeta para ver cómo queda. Si se ve bien, actívala.</p>}
        <div className="flex flex-wrap gap-2 mt-3">
          {fase === 'vista' ? (<>
            <button type="button" onClick={activar} disabled={guardando} className={`${botonBase} disabled:opacity-50`} style={{ background: 'linear-gradient(135deg,#D4AF37,#B8941E)', color: '#1a1208' }}>{guardando ? 'Activando…' : 'Activar mi ficha 3D'}</button>
            <button type="button" onClick={() => { setVista(null); setFase('reposo'); }} className={botonBase} style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.15)', color: '#333' }}>Prefiero mi foto normal</button>
          </>) : puedeCrear && fase !== 'trabajando' ? (<>
            <button type="button" onClick={crear} className={botonBase} style={{ background: propio ? '#fff' : 'linear-gradient(135deg,#D4AF37,#B8941E)', color: '#1a1208', border: propio ? '1px solid rgba(0,0,0,0.15)' : 'none' }}>{propio || cambioFoto ? 'Rehacerla' : 'Crear mi ficha 3D'}</button>
            {propio && <button type="button" onClick={quitar} className={botonBase} style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.15)', color: '#333' }}>Borrarla</button>}
          </>) : null}
        </div>
      </div>
    </div>
  );
}
