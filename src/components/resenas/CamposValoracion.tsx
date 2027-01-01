import { Star } from 'lucide-react';

// Campos comunes de las valoraciones que deja el cliente sin entrar (/valorar): las
// estrellas, que son lo único obligatorio, y tres preguntas opcionales en una línea cada una.

const PALABRA = ['', 'Mal', 'Regular', 'Bien', 'Muy bien', 'Increíble'];

/** Van dentro del pase (pase.css): grabadas en el metal y encendidas al puntuar. */
export const Estrellas = ({ valor, onChange }: { valor: number; onChange: (n: number) => void }) => (
  <div className="mt-2">
    <div className="nota" role="radiogroup" aria-label="Nota">
      {[1, 2, 3, 4, 5].map(n => (
        <button key={n} type="button" role="radio" aria-checked={valor === n} aria-label={`${n} ${n === 1 ? 'estrella' : 'estrellas'}`}
          onClick={() => onChange(n)} className="nota-estrella">
          <Star size={42} className={n <= valor ? 'llena' : ''} />
        </button>
      ))}
    </div>
    <p className="nota-palabra" aria-live="polite">{PALABRA[valor] || 'Toca las estrellas'}</p>
  </div>
);

/** La nota ya puesta. */
export const EstrellasPuestas = ({ valor }: { valor: number }) => (
  <div className="nota mt-3 mb-1 gap-1.5" role="img" aria-label={`${valor} de 5`}>
    {[1, 2, 3, 4, 5].map(n => <Star key={n} size={36} className={n <= valor ? 'llena' : ''} />)}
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
                style={activo ? { background: 'linear-gradient(180deg, #F7DF8C, #D4AF37)', color: '#1F1804', border: '1px solid #B8941E' } : { background: '#FFFFFF', color: '#374151', border: '1px solid #D1D5DB' }}>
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
export const CAMPO = 'w-full rounded-xl p-3 text-base bg-white';
export const ESTILO_CAMPO = { border: '1px solid #D1D5DB', color: '#111' } as const;
export const Opcional = () => <span className="font-normal" style={{ color: '#6B7280' }}> (opcional)</span>;
