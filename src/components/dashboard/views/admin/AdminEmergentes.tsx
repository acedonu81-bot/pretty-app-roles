import { useState, useEffect } from 'react';
import { Instagram, ArrowUpCircle, GraduationCap, Eye, ArrowDownCircle, BadgeCheck, Music } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface EmergenteProfile {
  id: string;
  user_id: string;
  display_name: string;
  role: string;
  zone: string | null;
  instagram: string | null;
  emergente_sub_nivel: string | null;
  emergente_anios: number | null;
  emergente_verified_at: string | null;
  sesiones: number;
  fundador: boolean;
}

const SUB_NIVELES = ['principiante', 'medio', 'avanzado'] as const;

const SUB_NIVEL_LABEL: Record<string, string> = {
  principiante: 'Principiante',
  medio: 'Medio',
  avanzado: 'Avanzado',
};

const nextSubNivel = (actual: string | null) => {
  const i = SUB_NIVELES.indexOf((actual ?? 'principiante') as typeof SUB_NIVELES[number]);
  return SUB_NIVELES[Math.min(i + 1, SUB_NIVELES.length - 1)];
};

const AdminEmergentes = () => {
  const [profiles, setProfiles] = useState<EmergenteProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('id, user_id, display_name, role, zone, instagram, emergente_sub_nivel, emergente_anios, emergente_verified_at, audio_session_urls, video_session_urls')
      .eq('experience_level', 'emergente')
      .order('created_at', { ascending: false })
      .limit(300);
    const filas = (data ?? []) as any[];
    const ids = filas.map(f => f.id);
    // El Instagram que se publica en la ficha solo sale con plan o con año de
    // fundador; el real está en redes_profesional (el admin lo puede leer).
    const [{ data: redes }, { data: fund }] = ids.length ? await Promise.all([
      supabase.from('redes_profesional' as any).select('profile_id, instagram').in('profile_id', ids),
      supabase.from('redes_fundadores' as any).select('profile_id, hasta').in('profile_id', ids),
    ]) : [{ data: [] }, { data: [] }];
    const igReal = new Map<string, string | null>(((redes ?? []) as any[]).map(r => [r.profile_id, r.instagram]));
    const fundadores = new Set(((fund ?? []) as any[]).filter(f => new Date(f.hasta).getTime() > Date.now()).map(f => f.profile_id));
    setProfiles(filas.map(f => ({
      ...f,
      instagram: igReal.get(f.id) || f.instagram || null,
      sesiones: (f.audio_session_urls?.length ?? 0) + (f.video_session_urls?.length ?? 0),
      fundador: fundadores.has(f.id),
    })) as EmergenteProfile[]);
    setLoading(false);
  };

  // Validar = "ya he mirado su Instagram y sus sesiones". No cambia de nivel:
  // solo deja constancia para saber a quién falta por revisar. Subir de nivel
  // o graduar sigue siendo una decisión aparte.
  const validar = async (p: EmergenteProfile) => {
    const ahora = new Date().toISOString();
    const { error } = await supabase
      .from('profiles')
      .update({ emergente_verified_at: ahora, emergente_verified_by: (await supabase.auth.getUser()).data.user?.id ?? null })
      .eq('id', p.id);
    if (error) { toast.error('No se pudo validar'); return; }
    toast.success(`${p.display_name || 'Perfil'} validado`);
    setProfiles(prev => prev.map(u => u.id === p.id ? { ...u, emergente_verified_at: ahora } : u));
  };

  const promoteSubNivel = async (p: EmergenteProfile) => {
    const nuevo = nextSubNivel(p.emergente_sub_nivel);
    const { error } = await supabase
      .from('profiles')
      .update({
        emergente_sub_nivel: nuevo,
        emergente_verified_at: new Date().toISOString(),
        emergente_verified_by: (await supabase.auth.getUser()).data.user?.id ?? null,
      })
      .eq('id', p.id);
    if (error) { toast.error('Error al subir de nivel'); return; }
    toast.success(`${p.display_name || 'Perfil'} pasa a ${SUB_NIVEL_LABEL[nuevo]}`);
    setProfiles(prev => prev.map(u => u.id === p.id ? { ...u, emergente_sub_nivel: nuevo, emergente_verified_at: new Date().toISOString() } : u));
  };

  // Mover a Emergentes desde aquí (11 nov 2026): hasta ahora solo entraba quien
  // se marcaba a sí mismo en Ajustes. El usuario escucha la sesión y decide.
  const [busca, setBusca] = useState('');
  const [candidatos, setCandidatos] = useState<{ id: string; user_id: string; display_name: string; zone: string | null }[]>([]);
  useEffect(() => {
    const q = busca.trim();
    if (q.length < 2) { setCandidatos([]); return; }
    const t = setTimeout(async () => {
      const { data } = await supabase
        .from('profiles')
        .select('id, user_id, display_name, zone')
        .or('role.eq.dj,roles.cs.{dj}')
        .neq('role', 'empresario')
        .is('experience_level', null)
        .ilike('display_name', `%${q}%`)
        .limit(10);
      setCandidatos((data ?? []) as typeof candidatos);
    }, 300);
    return () => clearTimeout(t);
  }, [busca]);

  const moverAEmergentes = async (c: { id: string; display_name: string }) => {
    if (!window.confirm(`¿Pasar a ${c.display_name || 'este perfil'} a la Cantera XPEAK? Sale del directorio de DJs y pierde el Flash Booking directo hasta que lo gradúes.`)) return;
    const { error } = await supabase
      .from('profiles')
      .update({
        experience_level: 'emergente',
        emergente_sub_nivel: 'principiante',
        emergente_verified_at: new Date().toISOString(),
        emergente_verified_by: (await supabase.auth.getUser()).data.user?.id ?? null,
      })
      .eq('id', c.id);
    if (error) { toast.error('Error al pasar a la Cantera'); return; }
    toast.success(`${c.display_name || 'Perfil'} pasa a la Cantera XPEAK`);
    setBusca('');
    fetchProfiles();
  };

  const graduate = async (p: EmergenteProfile) => {
    if (!window.confirm(`¿Graduar a ${p.display_name || 'este perfil'} a profesional? Saldrá de la Cantera XPEAK y entrará en el directorio normal.`)) return;
    const { error } = await supabase
      .from('profiles')
      .update({
        experience_level: null,
        emergente_verified_at: new Date().toISOString(),
        emergente_verified_by: (await supabase.auth.getUser()).data.user?.id ?? null,
      })
      .eq('id', p.id);
    if (error) { toast.error('Error al graduar'); return; }
    toast.success(`${p.display_name || 'Perfil'} graduado a profesional`);
    setProfiles(prev => prev.filter(u => u.id !== p.id));
  };

  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(212,175,55,0.03)', border: '1px solid rgba(212,175,55,0.1)' }}>
      <div className="px-6 py-4" style={{ borderBottom: '1px solid rgba(212,175,55,0.08)' }}>
        <h2 className="text-base font-bold" style={{ color: '#1a1a1a' }}>
          Cantera XPEAK <span className="text-muted-foreground">({profiles.length})</span>
        </h2>
        <p className="text-xs text-muted-foreground mt-1">
          Mira su Instagram y sus sesiones, pulsa Validar y decide si lo subes de nivel o lo gradúas a profesional. El ascenso siempre es manual, nunca automático por años declarados. Instagram sale aunque no tengan plan (se lee del dato real).
        </p>
        <div className="mt-3 relative max-w-sm">
          <input value={busca} onChange={e => setBusca(e.target.value)}
            placeholder="Buscar DJ para pasar a la Cantera"
            className="w-full text-sm px-3 py-2 rounded-lg bg-white"
            style={{ border: '1px solid rgba(0,0,0,0.12)' }} />
          {candidatos.length > 0 && (
            <ul className="absolute z-10 left-0 right-0 mt-1 rounded-lg bg-white overflow-hidden" style={{ border: '1px solid rgba(0,0,0,0.12)', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}>
              {candidatos.map(c => (
                <li key={c.id} className="flex items-center justify-between gap-2 px-3 py-2 text-sm" style={{ borderBottom: '1px solid rgba(0,0,0,0.04)' }}>
                  <span className="truncate" style={{ color: '#1a1a1a' }}>{c.display_name} <span className="text-muted-foreground">· {c.zone || 'Sin zona'}</span></span>
                  <button onClick={() => moverAEmergentes(c)}
                    className="flex-shrink-0 inline-flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-md"
                    style={{ background: 'rgba(255,188,0,0.12)', color: '#b45309' }}>
                    <ArrowDownCircle size={12} /> Pasar a la Cantera
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-center py-12 animate-pulse text-muted-foreground">Cargando...</p>
      ) : profiles.length === 0 ? (
        <p className="text-sm text-center py-12 text-muted-foreground">No hay DJs en la Cantera XPEAK.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(212,175,55,0.08)' }}>
                {['Usuario', 'Rol · Zona', 'Años declarados', 'Sub-nivel', 'Instagram', 'Sesiones', 'Validación', 'Acciones'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-[0.65rem] font-bold uppercase tracking-wider whitespace-nowrap text-muted-foreground">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {profiles.map(p => (
                <tr key={p.id} className="transition-colors hover:bg-black/[0.02]" style={{ borderBottom: '1px solid rgba(0,0,0,0.04)' }}>
                  <td className="px-4 py-3 font-bold whitespace-nowrap" style={{ color: '#1a1a1a' }}>
                    {p.display_name || <span className="font-normal text-muted-foreground">Sin nombre</span>}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">{p.role} · {p.zone || 'Sin zona'}</td>
                  <td className="px-4 py-3 tabular-nums" style={{ color: '#333' }}>{p.emergente_anios ?? '—'}</td>
                  <td className="px-4 py-3">
                    <span className="text-[0.7rem] px-1.5 py-0.5 rounded font-bold whitespace-nowrap" style={{ background: 'rgba(255,188,0,0.1)', color: '#b45309' }}>
                      {SUB_NIVEL_LABEL[p.emergente_sub_nivel ?? 'principiante']}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {p.instagram ? (
                      <a href={`https://instagram.com/${p.instagram.replace('@', '')}`} target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#8B5CF6] hover:underline whitespace-nowrap">
                        <Instagram size={12} /> {p.instagram}
                      </a>
                    ) : <span className="text-muted-foreground">Sin Instagram</span>}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 tabular-nums" style={{ color: p.sesiones > 0 ? '#333' : '#b45309' }}>
                      <Music size={12} /> {p.sesiones}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                    {p.emergente_verified_at ? (
                      <span className="inline-flex items-center gap-1" style={{ color: '#059669' }}>
                        <BadgeCheck size={13} /> {new Date(p.emergente_verified_at).toLocaleDateString('es-ES')}
                      </span>
                    ) : <span style={{ color: '#b45309' }}>Sin validar</span>}
                    {p.fundador && <span className="ml-2 text-[0.65rem] font-bold px-1.5 py-0.5 rounded" style={{ background: 'rgba(212,175,55,0.15)', color: '#8B6A00' }}>Fundador</span>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <a href={`/p/${p.user_id}`} target="_blank" rel="noopener noreferrer" title="Ver ficha pública"
                        className="p-1.5 rounded-md transition-all hover:scale-110 inline-flex"
                        style={{ background: 'rgba(139,92,246,0.1)', color: '#8B5CF6' }}>
                        <Eye size={13} />
                      </a>
                      <button onClick={() => validar(p)} title="Validar: ya he revisado su Instagram y sus sesiones"
                        className="inline-flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-md transition-all hover:scale-105"
                        style={{ background: 'rgba(5,150,105,0.12)', color: '#059669' }}>
                        <BadgeCheck size={13} /> Validar
                      </button>
                      <button onClick={() => promoteSubNivel(p)} disabled={p.emergente_sub_nivel === 'avanzado'}
                        title="Subir de nivel dentro de la Cantera (principiante, medio, avanzado)" className="p-1.5 rounded-md transition-all hover:scale-110 disabled:opacity-30 disabled:hover:scale-100"
                        style={{ background: 'rgba(59,130,246,0.1)', color: '#2563eb' }}>
                        <ArrowUpCircle size={13} />
                      </button>
                      <button onClick={() => graduate(p)} title="Graduar: sale de la Cantera y pasa al directorio de DJs"
                        className="p-1.5 rounded-md transition-all hover:scale-110"
                        style={{ background: 'rgba(34,197,94,0.1)', color: '#22c55e' }}>
                        <GraduationCap size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminEmergentes;
