import { useState, useEffect, useRef } from 'react';
import { Users, MessageSquare, LayoutGrid, Building2, UserMinus, Activity, ShieldCheck, LineChart, Sparkles, Trophy, MessageCircleQuestion, Inbox, Megaphone, Music, CreditCard, ClipboardList, Mail } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import AdminMetrics from './admin/AdminMetrics';
import AdminContactosProfesional from './admin/AdminContactosProfesional';
import AdminCharts from './admin/AdminCharts';
import AdminAcuerdos from './admin/AdminAcuerdos';
import AdminHiredContracts from './admin/AdminHiredContracts';
import AdminUserManagement from './admin/AdminUserManagement';
import AdminBusinesses from './admin/AdminBusinesses';
import AdminReviews from './admin/AdminReviews';
import AdminActivity from './admin/AdminActivity';
import AdminDeletions from './admin/AdminDeletions';
import AdminAnalytics from './admin/AdminAnalytics';
import AdminConversations from './admin/AdminConversations';
import AdminEmergentes from './admin/AdminEmergentes';
import AdminEstilosDJ from './admin/AdminEstilosDJ';
import RotulosAdmin from './admin/RotulosAdmin';
import AdminConcurso from './admin/AdminConcurso';
import AdminConcursoVotantes from './admin/AdminConcursoVotantes';
import AdminFeedbackWeb from './admin/AdminFeedbackWeb';
import AdminAvisos from './admin/AdminAvisos';
import AdminBandejaXpeak from './admin/AdminBandejaXpeak';
import AdminComunicados from './admin/AdminComunicados';
import AdminTablon from './admin/AdminTablon';
import AdminDirectos from './admin/AdminDirectos';
import AdminCobros from './admin/AdminCobros';
import AdminInvitaciones from './admin/AdminInvitaciones';
import { invitacionesActivas } from '@/invitaciones/activo';
import AdminVerComo from './admin/AdminVerComo';
import { useAvisoCobros } from '@/hooks/useAvisoCobros';
import { useAvisoCantera, type AvisoCantera } from '@/hooks/useAvisoCantera';
import BilletesEuro from '../BilletesEuro';

const TABS = [
  { id: 'activity', label: 'Actividad', icon: Activity },
  // Cobros y Negocio fusionados (9 dic 2026) y más a la izquierda: es lo que se mira a diario.
  { id: 'cobros', label: 'Cobros y negocio', icon: CreditCard },
  ...(invitacionesActivas() ? [{ id: 'invitaciones', label: 'Invitaciones', icon: Mail } as const] : []),
  { id: 'xpeak', label: 'Mensajes XPEAK', icon: Inbox },
  { id: 'comunicados', label: 'Comunicados', icon: Megaphone },
  { id: 'tablon', label: 'Tablón', icon: ClipboardList },
  { id: 'analytics', label: 'Tráfico', icon: LineChart },
  { id: 'overview', label: 'General', icon: LayoutGrid },
  { id: 'users', label: 'Usuarios', icon: Users },
  { id: 'empresarios', label: 'Empresarios', icon: Building2 },
  { id: 'emergentes', label: 'Cantera XPEAK', icon: Sparkles },
  { id: 'estilos', label: 'Estilos DJ', icon: Music },
  { id: 'concurso', label: 'Concurso DJ', icon: Trophy },
  { id: 'content', label: 'Reseñas', icon: MessageSquare },
  { id: 'feedback', label: 'Feedback', icon: MessageCircleQuestion },
  { id: 'deletions', label: 'Bajas', icon: UserMinus },
] as const;
type TabId = typeof TABS[number]['id'];

const AdminView = ({ onNavigate }: { onNavigate?: (view: string) => void } = {}) => {
  // ?tab=<id> en la URL abre esa pestaña (11 nov 2026): los avisos de la
  // campana (p. ej. sesión nueva de un DJ de la Cantera) llevan directo a ella.
  const [tab, setTab] = useState<TabId>(() => {
    const t0 = new URLSearchParams(window.location.search).get('tab');
    const t = t0 === 'business' ? 'cobros' : t0; // 'Negocio' ya no es pestaña propia
    return (TABS.some(x => x.id === t) ? t : 'activity') as TabId;
  });

  // Badge de reseñas pendientes en la tab "Reseñas" (13 sep 2026): antes solo
  // se veían entrando a esa pestaña en concreto, así que si el admin no
  // navegaba ahí no se enteraba de que había algo esperando aprobación.
  // Mismo patrón que useDashboardBadges (realtime + refetch en INSERT/UPDATE),
  // pero local a este componente porque solo lo necesita el admin.
  const [reviewsBadge, setReviewsBadge] = useState(0);
  // Inscripciones del concurso sin revisar: mismo aviso rojo que las reseñas.
  const [concursoBadge, setConcursoBadge] = useState(0);
  // Mensajes sin leer en los chats de la cuenta XPEAK; la bandeja lo actualiza al abrirla.
  const [xpeakBadge, setXpeakBadge] = useState(0);
  useEffect(() => {
    (supabase.rpc as any)('admin_xpeak_conversaciones').then(({ data }: { data: { sin_leer: number | string }[] | null }) => {
      setXpeakBadge((data ?? []).reduce((s, c) => s + Number(c.sin_leer), 0));
    });
  }, []);
  // Al Panel Admin solo entran admins. Abrir la pestaña es "visto".
  const { hayCobro, marcarVisto: cobrosVistos } = useAvisoCobros(true);
  const { avisos: cantera, marcarVisto: canteraVista } = useAvisoCantera(true);
  const [recienSubido, setRecienSubido] = useState<AvisoCantera[]>([]);
  useEffect(() => { if (tab === 'cobros' && hayCobro) void cobrosVistos(); }, [tab, hayCobro, cobrosVistos]);
  useEffect(() => {
    if (tab === 'emergentes' && cantera.length > 0) { setRecienSubido(cantera); void canteraVista(); }
  }, [tab, cantera, canteraVista]);
  const panelRef = useRef<HTMLDivElement>(null);
  const instanceId = useRef(Math.random().toString(36).slice(2)).current;

  useEffect(() => {
    const refresh = async () => {
      const { count } = await supabase
        .from('reviews')
        .select('id', { count: 'exact', head: true })
        .eq('approved', false);
      setReviewsBadge(count ?? 0);
      const { count: pendientes } = await (supabase as unknown as { from: (t: string) => { select: (c: string, o: { count: 'exact'; head: true }) => { eq: (k: string, v: string) => Promise<{ count: number | null }> } } })
        .from('concurso_inscripciones').select('id', { count: 'exact', head: true }).eq('estado', 'pendiente');
      setConcursoBadge(pendientes ?? 0);
    };
    refresh();
    const channel = supabase
      .channel(`admin_reviews_badge_${instanceId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'reviews' }, refresh)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'reviews' }, refresh)
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'reviews' }, refresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'concurso_inscripciones' }, refresh)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [instanceId]);

  return (
    <div ref={panelRef} className="animate-[fadeIn_0.4s_ease]">
      <RotulosAdmin contenedor={panelRef} />
      {/* Fuera del sistema de pestañas a propósito: un alta o una baja hay que
          verlas entres por donde entres, no solo en la pestaña que toque.
          El alta va primero porque es la accionable: revisar rol y zona a
          tiempo evita que el perfil quede invisible en el directorio. */}
      <AdminAvisos onOpenUsers={() => setTab('users')} onOpenDeletions={() => setTab('deletions')} />

      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-1">
          Panel <span className="text-gradient">Admin</span>
        </h2>
        <p className="text-sm text-muted-foreground">Control total del sistema XPEAK.</p>
      </div>

      <AdminDirectos />

      <AdminVerComo onAbrirMovimiento={() => onNavigate?.('movimiento')} />

      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap"
            style={{
              background: tab === t.id ? 'rgba(212,175,55,0.12)' : 'rgba(0,0,0,0.03)',
              border: `1px solid ${tab === t.id ? 'rgba(212,175,55,0.4)' : 'rgba(0,0,0,0.08)'}`,
              color: tab === t.id ? '#8A6D0F' : '#444',
            }}
          >
            <t.icon size={13} />
            {t.label}
            {t.id === 'cobros' && hayCobro && <BilletesEuro ancho={30} />}
            {t.id === 'emergentes' && cantera.length > 0 && (
              <span className="flex items-center justify-center rounded-full text-[0.75rem] font-black"
                style={{ minWidth: 16, height: 16, padding: '0 4px', background: '#dc2626', color: '#fff' }}>
                {cantera.length}
              </span>
            )}
            {t.id === 'concurso' && concursoBadge > 0 && (
              <span className="flex items-center justify-center rounded-full text-[0.75rem] font-black"
                style={{ minWidth: 16, height: 16, padding: '0 4px', background: '#dc2626', color: '#fff' }}>
                {concursoBadge}
              </span>
            )}
            {t.id === 'xpeak' && xpeakBadge > 0 && (
              <span className="flex items-center justify-center rounded-full text-[0.75rem] font-black"
                style={{ minWidth: 16, height: 16, padding: '0 4px', background: '#dc2626', color: '#fff' }}>
                {xpeakBadge}
              </span>
            )}
            {t.id === 'content' && reviewsBadge > 0 && (
              <span className="flex items-center justify-center rounded-full text-[0.75rem] font-black"
                style={{ minWidth: 16, height: 16, padding: '0 4px', background: '#dc2626', color: '#fff' }}>
                {reviewsBadge}
              </span>
            )}
          </button>
        ))}
      </div>

      {tab === 'activity' && <AdminActivity />}
      {tab === 'invitaciones' && <AdminInvitaciones />}
      {tab === 'xpeak' && <AdminBandejaXpeak onSinLeer={setXpeakBadge} />}
      {tab === 'comunicados' && <AdminComunicados />}
      {tab === 'tablon' && <AdminTablon />}
      {tab === 'analytics' && <AdminAnalytics />}
      {tab === 'overview' && (
        <>
          <AdminMetrics />
          <AdminContactosProfesional />
          <AdminHiredContracts />
          <AdminAcuerdos />
          <AdminCharts />
        </>
      )}
      {tab === 'cobros' && (
        <>
          <AdminCobros />
          <AdminConversations />
        </>
      )}
      {tab === 'users' && <AdminUserManagement />}
      {tab === 'deletions' && <AdminDeletions />}
      {tab === 'empresarios' && <AdminBusinesses />}
      {tab === 'emergentes' && (
        <>
          {recienSubido.length > 0 && (
            <div role="status" className="mb-4 rounded-xl p-4 text-sm" style={{ background: '#FBF3DD', border: '1px solid rgba(212,175,55,.45)', color: '#1a1a1a' }}>
              <p className="mb-1 font-bold">Nuevo desde la última vez</p>
              <ul className="space-y-0.5">
                {recienSubido.map(a => (
                  <li key={a.id}>{new Date(a.created_at).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}: {a.body}</li>
                ))}
              </ul>
            </div>
          )}
          <AdminEmergentes />
        </>
      )}
      {tab === 'estilos' && <AdminEstilosDJ />}
      {tab === 'concurso' && <><AdminConcurso /><AdminConcursoVotantes /></>}
      {tab === 'content' && <AdminReviews />}
      {tab === 'feedback' && <AdminFeedbackWeb />}
    </div>
  );
};

export default AdminView;
