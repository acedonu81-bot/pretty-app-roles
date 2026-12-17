import DirectoryView from './DirectoryView';
import type { Profile } from '@/data/profiles';

interface Props { onNavigate?: (view: string) => void; onMessage?: (userId: string, name: string) => void; searchQuery?: string; onViewProfile?: (p: Profile) => void; }

// Directorio separado para DJs que se están iniciando (16 sep 2026). No es
// un oficio nuevo ni usa `roles[]` — filtra por experience_level='emergente',
// un atributo ortogonal al rol (ver migración 20260916120000_emergentes.sql).
// Sin Flash Booking directo a propósito: solo contacto por mensaje, para no
// arrastrar la métrica de "responde en X" de los profesionales verificados.
// Explicación a la vista (17 dic 2026): había DJs dentro sin saber por qué ni
// cómo salir. Lo que se promete aquí es lo que hace el panel de admin.
const PASOS: { t: string; d: string }[] = [
  { t: 'Qué es', d: 'Un escaparate aparte para DJs que empiezan. Aquí se contacta solo por mensaje: no hay reserva directa.' },
  { t: 'Cómo se entra', d: 'XPEAK te pasa aquí si estás empezando, o si lo marcas tú en Ajustes. No es un castigo: es el sitio donde se te escucha primero.' },
  { t: 'Qué te ayuda a subir', d: 'Sube tus sesiones y pon tu Instagram. XPEAK las escucha y las mira una a una; los años que declares no cuentan por sí solos.' },
  { t: 'Los niveles', d: 'Principiante, medio y avanzado dentro de la Cantera. Cuando tu nivel lo demuestra, pasas al directorio de DJs con todo lo de un profesional.' },
  { t: 'Quién decide', d: 'Siempre una persona de XPEAK, a mano. Nunca es automático.' },
];

const EmergentesView = ({ onNavigate, onMessage, searchQuery, onViewProfile }: Props) => (
  <div>
    <details className="mb-4 rounded-2xl overflow-hidden" style={{ background: '#FBF3DD', border: '1px solid rgba(212,175,55,0.35)' }}>
      <summary className="cursor-pointer px-4 py-3 text-sm font-bold" style={{ color: '#8B6A00' }}>
        ¿Cómo funciona la Cantera XPEAK?
      </summary>
      <ol className="px-4 pb-4 pt-1 grid gap-2 sm:grid-cols-2">
        {PASOS.map((p, i) => (
          <li key={p.t} className="flex gap-3 text-sm" style={{ color: '#3a3a3a' }}>
            <span className="flex-shrink-0 w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center" style={{ background: '#D4AF37', color: '#fff' }}>{i + 1}</span>
            <span><strong style={{ color: '#1a1a1a' }}>{p.t}.</strong> {p.d}</span>
          </li>
        ))}
      </ol>
    </details>
    <DirectoryView
      role="dj"
      title="Cantera XPEAK"
      subtitle="DJs que empiezan y tienen proyección. XPEAK escucha sus sesiones y los sube al directorio de DJs cuando su nivel lo demuestra. Contacta por mensaje."
      onNavigate={onNavigate}
      onMessage={onMessage}
      searchQuery={searchQuery}
      onViewProfile={onViewProfile}
      experienceLevel="only"
    />
  </div>
);

export default EmergentesView;
