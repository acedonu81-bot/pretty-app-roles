import { Star } from 'lucide-react';

// Campos comunes de las valoraciones que deja el cliente sin entrar (/valorar): las
// estrellas, que son lo único obligatorio, y tres preguntas opcionales en una línea cada una.

export const Estrellas = ({ valor, onChange }: { valor: number; onChange: (n: number) => void }) => (
  <div className="flex justify-center gap-1 mb-5" role="radiogroup" aria-label="Nota">
    {[1, 2, 3, 4, 5].map(n => (
      <button key={n} type="button" role="radio" aria-checked={valor === n} aria-label={`${n} ${n === 1 ? 'estrella' : 'estrellas'}`}
        onClick={() => onChange(n)} className="p-1.5">
        <Star size={36} fill={n <= valor ? '#D4AF37' : 'none'} stroke={n <= valor ? '#B8941E' : '#9CA3AF'} strokeWidth={1.5} />
      </button>
    ))}
  </div>
);

export type Respuestas = { llego_puntual: boolean | null; cumplio_acordado: boolean | null; volveria_contratar: boolean | null };
export const SIN_RESPUESTAS: Respuestas = { llego_puntual: null, cumplio_acordado: null, volveria_contratar: null };

const PREGUNTAS: [keyof Respuestas, string][] = [
  ['llego_puntual', '¿Llegó puntual?'],
  ['cumplio_acordado', '¿Cumplió lo acordado?'],
  ['volveria_contratar', '¿Volverías a contar con él o ella?'],
];

/** Volver a pulsar la respuesta la quita. */
export const PreguntasOpcionales = ({ valor, onChange }: { valor: Respuestas; onChange: (r: Respuestas) => void }) => (
  <div className="mb-4">
    {PREGUNTAS.map(([clave, texto]) => (
      <div key={clave} role="group" aria-label={texto} className="flex items-center justify-between gap-3 py-1.5">
        <span className="text-sm" style={{ color: '#374151' }}>{texto}</span>
        <span className="flex gap-1.5 shrink-0">
          {([[true, 'Sí'], [false, 'No']] as const).map(([v, t]) => {
            const activo = valor[clave] === v;
            return (
              <button key={t} type="button" aria-pressed={activo} onClick={() => onChange({ ...valor, [clave]: activo ? null : v })}
                className="w-12 min-h-[40px] rounded-lg text-sm font-bold"
                style={activo ? { background: '#D4AF37', color: '#111', border: '1px solid #B8941E' } : { background: '#FFFFFF', color: '#374151', border: '1px solid #D1D5DB' }}>
                {t}
              </button>
            );
          })}
        </span>
      </div>
    ))}
  </div>
);

export const ETIQUETA = 'text-sm font-bold block mb-1.5';
export const CAMPO = 'w-full rounded-lg p-3 text-base bg-white';
export const ESTILO_CAMPO = { border: '1px solid #D1D5DB', color: '#111' } as const;
export const PRIMARIO = { background: '#D4AF37', color: '#111' } as const;
export const Opcional = () => <span className="font-normal" style={{ color: '#6B7280' }}> (opcional)</span>;
