import { track } from '@/lib/track';

// 1 dic 2026: de 7 DJs que contestaron a 3 clientas en 2 días, solo recibieron
// respuesta los que mandaron precio, qué incluye y horario. "Hola" a secas o
// "escríbeme por WhatsApp" sin más: 0 respuestas. Ejemplo real, sin nombres.
export const EJEMPLO_RESPUESTA = `Hola Ana, he visto tu solicitud de DJ para el cumpleaños del 19 de diciembre. El presupuesto incluye DJ, equipo de sonido profesional y luces durante 4 horas, de 22:30 a 2:30: 300 €. La hora extra, 75 €.

Pongo la música que me indiques y las peticiones de los invitados en el momento. Si quieres, mándame una lista con tus gustos.

Aquí puedes escuchar mi última sesión: (tu enlace)`;

const ConsejoRespuesta = () => (
  <details className="rounded-xl px-4 py-3 text-xs"
    style={{ background: '#FBF3DD', border: '1px solid rgba(212,175,55,0.45)', color: '#2A2412' }}
    onToggle={e => { if ((e.currentTarget as HTMLDetailsElement).open) track('consejo_respuesta_abierto'); }}>
    <summary className="cursor-pointer font-bold" style={{ color: '#8B6A00' }}>
      Así contesta quien consigue respuesta del cliente
    </summary>
    <p className="mt-2 leading-relaxed">
      El cliente elige al que se lo pone fácil. Este es un ejemplo real de esta semana: la clienta contestó al día siguiente.
    </p>
    <p className="mt-2 p-3 rounded-lg whitespace-pre-line leading-relaxed" style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.08)' }}>
      {EJEMPLO_RESPUESTA}
    </p>
    <p className="mt-2 leading-relaxed">
      <strong>Funciona:</strong> precio y qué incluye, horario, hora extra y un enlace a tu mezcla.{' '}
      <strong>No funciona:</strong> un "Hola" solo, o pedir que te escriban por otro lado sin explicar nada.
    </p>
  </details>
);

export default ConsejoRespuesta;
