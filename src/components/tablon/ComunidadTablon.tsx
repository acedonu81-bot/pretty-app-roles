import { lazy, Suspense, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useIsAdmin } from '@/hooks/useIsAdmin';
import { useProfile } from '@/hooks/useProfile';
import { useTablonNuevos } from '@/hooks/useTablonNuevos';
import type { TipoAnuncio } from '@/lib/tablon';
import MuroTablon from './MuroTablon';
import PublicarAnuncio from './PublicarAnuncio';

const FeedView = lazy(() => import('@/components/dashboard/views/FeedView'));

/** Tablón de la Comunidad dentro del panel: muro, publicar, chat y plan. */
export default function ComunidadTablon({ onMessage, onNavigate, soloSigoInicial = false }: {
  onMessage?: (userId: string, nombre: string) => void;
  onNavigate?: (view: string) => void;
  soloSigoInicial?: boolean;
}) {
  const { user } = useAuth();
  const { role, zone } = useProfile();
  const navigate = useNavigate();
  const { isAdmin } = useIsAdmin();
  const { marcarVisto } = useTablonNuevos(user?.id);
  const [puedeTrabajo, setPuedeTrabajo] = useState(false);
  const [publicar, setPublicar] = useState<{ abierto: boolean; tipo?: TipoAnuncio; titulo?: string }>({ abierto: false });
  const [version, setVersion] = useState(0);

  useEffect(() => { marcarVisto(); }, [marcarVisto]);
  useEffect(() => {
    if (!user) return;
    (supabase.rpc as any)('tablon_puede_bolos').then(({ data }: { data: unknown }) => setPuedeTrabajo(data === true));
  }, [user]);

  const verPlan = () => (onNavigate ? onNavigate('subscription') : navigate('/precios'));
  const registro = () => navigate('/auth');
  const contactar = (id: string, nombre: string) => (onMessage ? onMessage(id, nombre) : navigate(`/dashboard?view=messages&con=${id}&nombre=${encodeURIComponent(nombre)}`));

  return (
    <>
      <MuroTablon key={version} usuarioId={user?.id ?? null} soloSigoInicial={soloSigoInicial} esAdmin={isAdmin}
        onContactar={contactar} onVerPlan={verPlan} onRegistro={registro}
        onPublicar={(tipo, titulo) => setPublicar({ abierto: true, tipo, titulo })}
        extraSiguiendo={(
          <Suspense fallback={null}>
            <h2 className="mt-10 mb-4 text-center text-sm font-bold uppercase tracking-wide" style={{ color: '#2563EB' }}>Fotos y sesiones de quien sigues</h2>
            <FeedView incrustado onNavigate={onNavigate ?? (() => undefined)} />
          </Suspense>
        )} />
      {user && (
        <PublicarAnuncio abierto={publicar.abierto} tipoInicial={publicar.tipo} tituloInicial={publicar.titulo} usuarioId={user.id}
          puedeTrabajo={puedeTrabajo} esCliente={role === 'empresario' || role === 'particular'} ciudadInicial={zone ?? ''}
          onCerrar={() => setPublicar({ abierto: false })} onEnviado={() => setVersion(v => v + 1)} onVerPlan={verPlan} />
      )}
    </>
  );
}
