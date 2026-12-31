import { useState, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

const DAY_LABELS = ['L','M','X','J','V','S','D'];
const MONTH_NAMES = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];

function buildGrid(year: number, month: number) {
  const first = new Date(year, month, 1).getDay();
  const offset = first === 0 ? 6 : first - 1;
  const days = new Date(year, month + 1, 0).getDate();
  const cells: { day: number; current: boolean }[] = [];
  const prevDays = new Date(year, month, 0).getDate();
  for (let i = offset - 1; i >= 0; i--) cells.push({ day: prevDays - i, current: false });
  for (let d = 1; d <= days; d++) cells.push({ day: d, current: true });
  while (cells.length < 42) cells.push({ day: cells.length - offset - days + 1, current: false });
  return cells;
}

interface AvailabilityCalendarProps {
  userId: string;
  mode?: 'edit' | 'view-request';
  onRequestDate?: (date: string) => void;
}

// Fecha local AAAA-MM-DD (toISOString da la de UTC: de 0 a 1 h en España salía el día anterior).
const fechaLocal = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Dos semanas empezando en el lunes de esta semana, como un calendario español
// (4 dic 2026: antes empezaba por el día de hoy y la primera columna podía ser un viernes).
// Los días ya pasados de esta semana se ven apagados y no se pueden pedir.
export function buildTwoWeeks(today: Date) {
  const lunes = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  lunes.setDate(lunes.getDate() - ((lunes.getDay() + 6) % 7));
  const hoy = fechaLocal(today);
  const days: { date: Date; dateStr: string; past: boolean }[] = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date(lunes);
    d.setDate(lunes.getDate() + i);
    const dateStr = fechaLocal(d);
    days.push({ date: d, dateStr, past: dateStr < hoy });
  }
  return days;
}

const textoHace = (iso: string) => {
  const dias = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (dias <= 0) return 'hoy';
  if (dias === 1) return 'ayer';
  if (dias < 30) return `hace ${dias} días`;
  const meses = Math.floor(dias / 30);
  return meses === 1 ? 'hace 1 mes' : `hace ${meses} meses`;
};

const AvailabilityCalendar = ({ userId, mode = 'edit', onRequestDate }: AvailabilityCalendarProps) => {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [blocked, setBlocked] = useState<Set<string>>(new Set());
  const [showJump, setShowJump] = useState(false);
  // Última vez que el profesional marcó una fecha (null = nunca ha marcado ninguna).
  const [ultimaMarca, setUltimaMarca] = useState<string | null>(null);
  const [cargado, setCargado] = useState(false);
  // El organizador solo necesita reservar una fecha cercana: un mes entero
  // casi todo verde no aporta información y ocupa mucho espacio. El
  // profesional (modo edit, gestiona bloqueos) sí necesita el mes completo.
  const [showFullMonth, setShowFullMonth] = useState(mode !== 'view-request');

  useEffect(() => {
    if (!userId) return;
    // availability solo la lee su dueño (RLS): un visitante que la leía
    // directamente veía todos los días libres. Esta función devuelve las
    // fechas futuras ocupadas y la última marca de CUALQUIER profesional.
    (supabase.rpc as any)('fechas_ocupadas_publicas', { p_user: userId })
      .then(({ data }: { data: { fechas?: string[]; ultima_marca?: string | null } | null }) => {
        setBlocked(new Set(data?.fechas ?? []));
        setUltimaMarca(data?.ultima_marca ?? null);
        setCargado(true);
      });
  }, [userId]);

  const prev = () => { if (month === 0) { setMonth(11); setYear(y => y - 1); } else setMonth(m => m - 1); };
  const next = () => { if (month === 11) { setMonth(0); setYear(y => y + 1); } else setMonth(m => m + 1); };

  // Sin ninguna fecha marcada no se sabe si está libre: en verde parecía una promesa (31 dic 2026).
  const sinMarcar = mode === 'view-request' && !ultimaMarca;
  const libre = sinMarcar
    ? { fondo: '#EFE9DA', texto: '#4a4433', sombra: 'none', nombre: 'Pregúntale' }
    : { fondo: '#2fa561', texto: '#fff', sombra: '0 4px 10px -3px rgba(21,140,74,0.4)', nombre: 'Disponible' };

  const cells = buildGrid(year, month);
  const todayStr = fechaLocal(today);

  if (!showFullMonth) {
    const next14 = buildTwoWeeks(today);
    return (
      <div className="mt-6">
        <h3 className="text-base font-black mb-3 flex items-center gap-2" style={{ color: '#222', fontFamily: 'Syne, sans-serif' }}>
          <Calendar size={16} style={{ color: '#D4AF37' }} />
          Disponibilidad
        </h3>
        <div className="rounded-2xl p-4" style={{
          background: '#fdfcfa',
          border: '1px solid rgba(0,0,0,0.06)',
          boxShadow: '0 12px 28px -14px rgba(20,16,8,0.16), 0 3px 8px -2px rgba(20,16,8,0.08)',
        }}>
          <div className="grid grid-cols-7 gap-1.5">
            {next14.map(({ date, dateStr, past }) => {
              const isBlocked = !past && blocked.has(dateStr);
              const isToday = dateStr === todayStr;
              const isAvailable = !isBlocked && !past;
              const isClickable = mode === 'view-request' && isAvailable;
              return (
                <button key={dateStr}
                  type="button"
                  disabled={!isClickable}
                  onClick={isClickable ? () => onRequestDate?.(dateStr) : undefined}
                  className="flex flex-col items-center justify-center rounded-lg py-2 gap-0.5"
                  style={{
                    cursor: isClickable ? 'pointer' : 'default',
                    color: past ? '#a8a294' : isBlocked ? '#fff' : isToday ? '#33270a' : libre.texto,
                    background: past ? '#efece4' : isBlocked ? '#d94848' : isToday ? '#D4AF37' : libre.fondo,
                    boxShadow: past ? 'none' : isBlocked
                      ? '0 4px 10px -3px rgba(196,45,45,0.35)'
                      : isToday ? '0 5px 12px -3px rgba(212,175,55,0.45)'
                      : libre.sombra,
                    textDecoration: isBlocked ? 'line-through' : undefined,
                  }}>
                  <span className="text-[0.75rem] font-bold uppercase opacity-80">{DAY_LABELS[(date.getDay() + 6) % 7]}</span>
                  <span className="text-xs font-black">{date.getDate()}</span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-between mt-3 pt-2" style={{ borderTop: '1px solid rgba(0,0,0,0.08)' }}>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: libre.fondo, border: sinMarcar ? '1px solid #a59a7c' : undefined }} />
                <span className="text-[0.75rem] font-semibold" style={{ color: '#3a3626' }}>{libre.nombre}</span>
              </div>
              {!sinMarcar && (
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: '#d94848' }} />
                <span className="text-[0.75rem] font-semibold" style={{ color: '#3a3626' }}>No disponible</span>
              </div>
              )}
            </div>
            <button onClick={() => setShowFullMonth(true)} className="text-xs font-semibold underline" style={{ color: '#8A6D0F' }}>
              Ver mes completo
            </button>
          </div>
          {mode === 'view-request' && cargado && (
            <p className="text-[0.75rem] mt-2" style={{ color: '#6b6450' }}>
              {ultimaMarca
                ? `Última fecha marcada por el profesional: ${textoHace(ultimaMarca)}.`
                : 'Este profesional aún no ha marcado fechas ocupadas. Pregúntale si tiene libre la tuya.'}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <h3 className="text-base font-black mb-3 flex items-center gap-2" style={{ color: '#222', fontFamily: 'Syne, sans-serif' }}>
        <Calendar size={16} style={{ color: '#D4AF37' }} />
        Disponibilidad
      </h3>
      <div className="rounded-2xl p-4" style={{
  background: '#fdfcfa',
  border: '1px solid rgba(0,0,0,0.06)',
  boxShadow: '0 12px 28px -14px rgba(20,16,8,0.16), 0 3px 8px -2px rgba(20,16,8,0.08)',
}}>
        <div className="flex items-center justify-between mb-3 relative">
          <button onClick={prev} aria-label="Mes anterior"
            className="w-11 h-11 -ml-2 rounded flex items-center justify-center hover:bg-black/5">
            <ChevronLeft size={18} style={{ color: '#222' }} />
          </button>
          <button onClick={() => setShowJump(o => !o)}
            className="flex items-center gap-1 text-xs font-bold px-3 py-2.5 rounded-lg hover:bg-black/5" style={{ color: '#111' }}>
            {MONTH_NAMES[month]} {year}
            <ChevronDown size={12} style={{ color: '#666', transform: showJump ? 'rotate(180deg)' : undefined }} />
          </button>
          <button onClick={next} aria-label="Mes siguiente"
            className="w-11 h-11 -mr-2 rounded flex items-center justify-center hover:bg-black/5">
            <ChevronRight size={18} style={{ color: '#222' }} />
          </button>

          {showJump && (
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 z-10 rounded-xl p-2 grid grid-cols-4 gap-1"
              style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.1)', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', minWidth: 220 }}>
              {MONTH_NAMES.map((m, i) => (
                <button key={m}
                  onClick={() => { setMonth(i); setShowJump(false); }}
                  className="text-[0.75rem] font-bold py-1.5 rounded-lg hover:bg-black/5"
                  style={{ color: i === month ? '#8A6D0F' : '#333', background: i === month ? 'rgba(212,175,55,0.12)' : undefined }}>
                  {m}
                </button>
              ))}
              <div className="col-span-4 flex items-center justify-between mt-1 pt-1.5" style={{ borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                <button onClick={() => setYear(y => y - 1)} className="text-xs font-bold px-2 py-1 rounded hover:bg-black/5" style={{ color: '#333' }}>‹</button>
                <span className="text-xs font-bold" style={{ color: '#111' }}>{year}</span>
                <button onClick={() => setYear(y => y + 1)} className="text-xs font-bold px-2 py-1 rounded hover:bg-black/5" style={{ color: '#333' }}>›</button>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-7 gap-0.5 text-center mb-1">
          {DAY_LABELS.map(d => (
            <div key={d} className="text-[0.75rem] font-bold py-0.5" style={{ color: '#333' }}>{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-0.5 text-center">
          {cells.map((cell, i) => {
            const dateStr = cell.current ? `${year}-${String(month + 1).padStart(2,'0')}-${String(cell.day).padStart(2,'0')}` : '';
            const isBlocked = cell.current && blocked.has(dateStr);
            const isToday = dateStr === todayStr;
            const isPast = cell.current && dateStr < todayStr;
            const isAvailable = cell.current && !isBlocked && !isPast;
            const isClickable = mode === 'view-request' && isAvailable;
            return (
              <div key={i}
                onClick={isClickable ? () => onRequestDate?.(dateStr) : undefined}
                className="w-full aspect-square flex items-center justify-center rounded text-[0.75rem] font-bold"
                style={{
                  cursor: isClickable ? 'pointer' : 'default',
                  color: !cell.current
                    ? 'rgba(22,20,18,0.22)'
                    : isBlocked ? '#fff'
                    : isPast ? 'rgba(22,20,18,0.35)'
                    : isToday ? '#33270a'
                    : isAvailable ? libre.texto
                    : '#222',
                  background: isBlocked
                    ? '#d94848'
                    : isToday ? '#D4AF37'
                    : isAvailable ? libre.fondo
                    : 'transparent',
                  boxShadow: isBlocked
                    ? '0 4px 10px -3px rgba(196,45,45,0.35)'
                    : isToday ? '0 5px 12px -3px rgba(212,175,55,0.45)'
                    : isAvailable ? libre.sombra
                    : 'none',
                  textDecoration: isBlocked ? 'line-through' : undefined,
                }}>
                {cell.day}
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between mt-3 pt-2" style={{ borderTop: '1px solid rgba(0,0,0,0.08)' }}>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: libre.fondo, border: sinMarcar ? '1px solid #a59a7c' : undefined }} />
              <span className="text-[0.75rem] font-semibold" style={{ color: '#3a3626' }}>{libre.nombre}</span>
            </div>
            {!sinMarcar && (
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: '#d94848', boxShadow: '0 2px 5px rgba(196,45,45,0.35)' }} />
              <span className="text-[0.75rem] font-semibold" style={{ color: '#3a3626' }}>No disponible</span>
            </div>
            )}
          </div>
          {mode === 'view-request' && (
            <button onClick={() => setShowFullMonth(false)} className="text-xs font-semibold underline" style={{ color: '#8A6D0F' }}>
              Ver menos
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AvailabilityCalendar;
