import { useEffect, useMemo, useState } from 'react';
import { Phone, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { canceladaEntera, clavePeticion, estaCancelada, textoCancelada } from '@/lib/actividadAdmin';

// Vista "Solicitudes" de Actividad en tres columnas (30 nov 2026).
//
// Antes salía UNA FILA POR PROFESIONAL con el nombre del CLIENTE: una petición
// enviada a 6 DJs se veía como 6 "Alejandra" casi iguales, sin decir a quién,
// con el texto en bruto ([Personas: ...] [Horario: ...]). Ahora se agrupan las
// filas de la misma petición en una tarjeta y se ordenan por lo que toca hacer:
//   · Te toca a ti: algún profesional dijo que sí y hay que avisar al cliente.
//   · Esperando a profesionales: nadie ha contestado todavía.
//   · Resueltas: aceptada/contratada o nadie disponible.

export interface FilaSolicitud {
  tipo: string;
  cuando: string;
  quien: string;
  detalle: string | null;
  lugar: string | null;
  contacto: string | null;
  ref: string;
  que_pide?: string | null;
  cuando_evento?: string | null;
  user_id?: string | null;
}

type Estado = 'disponible' | 'pendiente' | 'cerrada' | 'rechazada' | 'cancelada';

// Lo que devuelve panel_admin_activity en `detalle` para las solicitudes.
const estadoDe = (detalle: string | null): Estado => {
  if (estaCancelada(detalle)) return 'cancelada';
  switch (detalle) {
    case 'disponible': return 'disponible';
    case 'sin responder': return 'pendiente';
    case 'aceptada': case 'confirmed': case 'completed': return 'cerrada';
    default: return 'rechazada';
  }
};

const ETIQUETA_ESTADO: Record<Estado, { texto: string; fondo: string; color: string }> = {
  disponible: { texto: 'disponible',    fondo: '#d1fae5', color: '#065f46' },
  pendiente:  { texto: 'sin responder', fondo: '#fde4c8', color: '#9a3412' },
  cerrada:    { texto: 'aceptada',      fondo: '#d1fae5', color: '#065f46' },
  rechazada:  { texto: 'no puede',      fondo: '#eeeeee', color: '#555555' },
  cancelada:  { texto: 'se pasó el turno', fondo: '#eeeeee', color: '#555555' },
};

interface Peticion {
  clave: string;
  quien: string;
  contacto: string | null;
  lugar: string | null;
  cuando: string; // la primera fila enviada
  cuando_evento: string | null;
  que_pide: string | null;
  filas: FilaSolicitud[];
  disponibles: number;
  pendientes: number;
  cerradas: number;
  rechazadas: number;
  columna: 'tuya' | 'espera' | 'resuelta';
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const fechaCorta = (s: string | null): string | null => {
  if (!s) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  return m ? `${Number(m[3])} ${MESES[Number(m[2]) - 1]}` : s;
};

const hace = (iso: string): string => {
  const m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return 'ahora';
  if (m < 60) return `hace ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.floor(h / 24);
  return d < 30 ? `hace ${d} ${d === 1 ? 'día' : 'días'}` : `hace ${Math.floor(d / 30)} mes(es)`;
};

// "[Personas: 80 a 150] [Horario: 22:30 - 02:30] Cliente particular que busca
// dj para un evento de tipo Cumpleaños." → chips + título legible.
const leerPeticion = (queQuiere: string | null) => {
  const chips: string[] = [];
  let resto = queQuiere ?? '';
  resto = resto.replace(/\[([^:\]]+):\s*([^\]]+)\]/g, (_m, k: string, v: string) => {
    const clave = k.trim().toLowerCase();
    const valor = v.trim().replace(/\s*-\s*/g, ' a ');
    if (clave === 'personas') chips.push(`${valor} personas`);
    else if (clave === 'horario') chips.push(valor.replace(/^de\s+/i, ''));
    else chips.push(valor);
    return '';
  }).trim();
  const m = /busca\s+(.+?)\s+para un evento de tipo\s+(.+?)\.?$/i.exec(resto);
  const que = m ? (m[1].toLowerCase() === 'dj' ? 'DJ' : m[1]) : null;
  const tipo = m ? m[2].toLowerCase() : null;
  return { chips, que, tipo, resto: m ? '' : resto };
};

interface Props {
  filas: FilaSolicitud[];
  cargando: boolean;
  onBorrar: (f: FilaSolicitud) => Promise<void>;
}

const AdminSolicitudesColumnas = ({ filas, cargando, onBorrar }: Props) => {
  const [nombres, setNombres] = useState<Record<string, string>>({});
  const [abierta, setAbierta] = useState<string | null>(null);
  const [verTodas, setVerTodas] = useState(false);

  const idsPro = useMemo(
    () => Array.from(new Set(filas.map(f => f.user_id).filter((x): x is string => !!x))),
    [filas],
  );

  // Nombres de los profesionales a los que se envió (solo se piden los que faltan).
  useEffect(() => {
    const faltan = idsPro.filter(id => !(id in nombres));
    if (faltan.length === 0) return;
    (async () => {
      const { data } = await supabase.from('profiles').select('user_id, display_name').in('user_id', faltan);
      const nuevo: Record<string, string> = {};
      faltan.forEach(id => { nuevo[id] = 'Profesional'; });
      (data ?? []).forEach((p: any) => { if (p.display_name && nuevo[p.user_id] === 'Profesional') nuevo[p.user_id] = p.display_name; });
      setNombres(prev => ({ ...prev, ...nuevo }));
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsPro]);

  const peticiones = useMemo<Peticion[]>(() => {
    const mapa = new Map<string, FilaSolicitud[]>();
    for (const f of filas) {
      const clave = clavePeticion(f);
      mapa.set(clave, [...(mapa.get(clave) ?? []), f]);
    }
    return Array.from(mapa.entries()).map(([clave, fs]) => {
      const cuenta = (e: Estado) => fs.filter(f => estadoDe(f.detalle) === e).length;
      const disponibles = cuenta('disponible');
      const pendientes = cuenta('pendiente');
      const cerradas = cuenta('cerrada');
      const rechazadas = cuenta('rechazada');
      const columna: Peticion['columna'] =
        cerradas > 0 ? 'resuelta'
        : disponibles > 0 ? 'tuya'
        : pendientes > 0 ? 'espera'
        : 'resuelta';
      const primera = [...fs].sort((a, b) => new Date(a.cuando).getTime() - new Date(b.cuando).getTime())[0];
      return {
        clave, filas: fs, disponibles, pendientes, cerradas, rechazadas, columna,
        quien: primera.quien, contacto: primera.contacto, cuando: primera.cuando,
        lugar: primera.lugar && primera.lugar !== '—' ? primera.lugar : null,
        cuando_evento: primera.cuando_evento ?? null, que_pide: primera.que_pide ?? null,
      };
    });
  }, [filas]);

  const antiguasPrimero = (a: Peticion, b: Peticion) => new Date(a.cuando).getTime() - new Date(b.cuando).getTime();
  const tuya = peticiones.filter(p => p.columna === 'tuya').sort(antiguasPrimero);
  const espera = peticiones.filter(p => p.columna === 'espera').sort(antiguasPrimero);
  const resueltasTodas = peticiones.filter(p => p.columna === 'resuelta').sort((a, b) => antiguasPrimero(b, a));
  const resueltas = verTodas ? resueltasTodas : resueltasTodas.slice(0, 8);

  const borrarPeticion = async (p: Peticion) => {
    if (!window.confirm(`¿Borrar del historial la petición de ${p.quien}? Se borran las ${p.filas.length} filas.`)) return;
    for (const f of p.filas) await onBorrar(f);
  };

  const Tarjeta = ({ p }: { p: Peticion }) => {
    const { chips, que, tipo, resto } = leerPeticion(p.que_pide);
    const titulo = que ? `${p.quien} · ${que}${tipo ? ` para ${tipo}` : ''}` : p.quien;
    const total = p.filas.length;
    const fecha = fechaCorta(p.cuando_evento);
    const datos = [fecha, p.lugar, ...chips].filter(Boolean) as string[];
    const resumen =
      p.cerradas > 0 ? { texto: 'Aceptada', fondo: '#d1fae5', color: '#065f46' }
      : p.disponibles > 0 ? { texto: `${p.disponibles} dijeron que sí`, fondo: '#d1fae5', color: '#065f46' }
      : p.pendientes > 0 ? { texto: `${p.pendientes} de ${total} sin responder`, fondo: '#fde4c8', color: '#9a3412' }
      : canceladaEntera(p.filas) ? { texto: textoCancelada(p.filas).replace(/^c/, 'C'), fondo: '#eeeeee', color: '#555555' }
      : { texto: 'Ningún profesional puede', fondo: '#eeeeee', color: '#555555' };
    const destacada = p.columna === 'tuya';
    const abiertaAhora = abierta === p.clave;
    return (
      <div
        className="rounded-xl p-3.5 mb-3"
        style={{
          background: destacada ? '#FFF6E6' : p.columna === 'resuelta' ? 'rgba(0,0,0,0.025)' : '#fff',
          border: destacada ? '2px solid #b45309' : '1px solid rgba(0,0,0,0.1)',
          opacity: p.columna === 'resuelta' ? 0.8 : 1,
        }}
      >
        <div className="flex items-start gap-2">
          <p className="text-sm font-extrabold flex-1 min-w-0 break-words">{titulo}</p>
          <button
            type="button" title="Borrar del historial" onClick={() => borrarPeticion(p)}
            className="flex-shrink-0 w-5 h-5 rounded flex items-center justify-center hover:bg-black/10" style={{ color: '#999' }}
          ><X size={12} strokeWidth={2.5} /></button>
        </div>
        {datos.length > 0 && <p className="text-xs mt-1.5" style={{ color: '#555' }}>{datos.join(' · ')}</p>}
        {resto && <p className="text-xs mt-1 italic" style={{ color: '#666' }}>«{resto}»</p>}
        <div className="flex items-center gap-2 flex-wrap mt-2">
          <span className="text-[0.7rem] font-bold px-2 py-0.5 rounded-full" style={{ background: resumen.fondo, color: resumen.color }}>
            {resumen.texto}
          </span>
          <span className="text-[0.7rem]" style={{ color: '#888' }}>{hace(p.cuando)}</span>
        </div>
        {p.contacto && (
          <a
            href={p.contacto.includes('@') ? `mailto:${p.contacto}` : `tel:${p.contacto}`}
            className="text-xs font-bold inline-flex items-center gap-1 underline mt-2 break-all"
            style={{ color: '#0369a1' }}
          >
            <Phone size={10} strokeWidth={3} />{destacada ? 'Avísale: ' : ''}{p.contacto}
          </a>
        )}
        <button
          type="button" onClick={() => setAbierta(abiertaAhora ? null : p.clave)}
          className="block text-[0.7rem] font-bold underline mt-2" style={{ color: '#8A6D0F' }}
        >
          {abiertaAhora ? 'Ocultar' : `Enviada a ${total} ${total === 1 ? 'profesional' : 'profesionales'}: ver quiénes`}
        </button>
        {abiertaAhora && (
          <ul className="mt-2 space-y-1">
            {p.filas.map(f => {
              const e = canceladaEntera(p.filas) ? { ...ETIQUETA_ESTADO.cancelada, texto: 'cancelada' } : ETIQUETA_ESTADO[estadoDe(f.detalle)];
              return (
                <li key={f.ref} className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5" style={{ background: 'rgba(0,0,0,0.03)' }}>
                  {f.user_id ? (
                    <a href={`/p/${f.user_id}`} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold truncate hover:underline">
                      {nombres[f.user_id] ?? '…'}
                    </a>
                  ) : <span className="text-xs">Profesional</span>}
                  <span className="text-[0.65rem] font-bold px-2 py-0.5 rounded-full flex-shrink-0" style={{ background: e.fondo, color: e.color }}>{e.texto}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    );
  };

  const Columna = ({ titulo, color, n, vacio, children }: { titulo: string; color: string; n: number; vacio: string; children: React.ReactNode }) => (
    <div className="min-w-0">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-extrabold" style={{ color }}>{titulo}</h4>
        <span className="text-[0.7rem] font-bold px-2 py-0.5 rounded-full" style={{ background: 'rgba(0,0,0,0.06)', color: '#555' }}>{n}</span>
      </div>
      {n === 0 ? <p className="text-xs px-3 py-6 text-center rounded-xl" style={{ background: 'rgba(0,0,0,0.025)', color: '#888' }}>{vacio}</p> : children}
    </div>
  );

  if (cargando && peticiones.length === 0) {
    return <p className="text-sm font-bold text-center py-10" style={{ color: '#444' }}>Cargando…</p>;
  }

  return (
    <div className="grid gap-5 grid-cols-1 md:grid-cols-3 items-start">
      <Columna titulo="Te toca a ti" color="#b45309" n={tuya.length} vacio="Nada que avisar ahora.">
        {tuya.map(p => <Tarjeta key={p.clave} p={p} />)}
      </Columna>
      <Columna titulo="Esperando a profesionales" color="#9a6a00" n={espera.length} vacio="Ninguna petición esperando.">
        {espera.map(p => <Tarjeta key={p.clave} p={p} />)}
      </Columna>
      <Columna titulo="Resueltas" color="#047857" n={resueltasTodas.length} vacio="Todavía no hay resueltas.">
        {resueltas.map(p => <Tarjeta key={p.clave} p={p} />)}
        {resueltasTodas.length > 8 && (
          <button type="button" onClick={() => setVerTodas(v => !v)} className="text-xs font-bold underline" style={{ color: '#8A6D0F' }}>
            {verTodas ? 'Ver menos' : `Ver las ${resueltasTodas.length}`}
          </button>
        )}
      </Columna>
    </div>
  );
};

export default AdminSolicitudesColumnas;
