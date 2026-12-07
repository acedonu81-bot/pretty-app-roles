// Registro de lo que XPEAK entrega a mano a cada Premium (7 dic 2026): 3 publicaciones al mes
// en las redes y 5 directos. Antes no había contador y se podía olvidar a alguien.
// Tabla premium_entregas (solo admin). Los topes salen de ventajasPlan, no se repiten aquí.
import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { ventajasDe } from '@/lib/ventajasPlan';

type Tipo = 'publicacion' | 'directo';
interface Premium { user_id: string; nombre: string }
interface Entrega { id: string; user_id: string; tipo: Tipo; fecha: string; nota: string | null; enlace: string | null }

const TOPE = ventajasDe('business');
const TIPOS: { id: Tipo; txt: string; tope: number }[] = [
  { id: 'publicacion', txt: 'Publicaciones en redes', tope: TOPE.publicacionesRedesMes },
  { id: 'directo', txt: 'Directos', tope: TOPE.directosMes },
];

// Mes natural en hora de Madrid: [primer día, primer día del mes siguiente).
export function rangoMes(ahora = new Date()): { desde: string; hasta: string; nombre: string } {
  const ymd = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit' }).format(ahora); // 2026-12
  const [y, m] = ymd.split('-').map(Number);
  const sig = m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, '0')}-01`;
  return { desde: `${y}-${String(m).padStart(2, '0')}-01`, hasta: sig, nombre: new Date(Date.UTC(y, m - 1, 15)).toLocaleDateString('es-ES', { month: 'long', year: 'numeric', timeZone: 'UTC' }) };
}

export default function AdminEntregasPremium({ ahora }: { ahora?: Date }) {
  const mes = rangoMes(ahora);
  const [premium, setPremium] = useState<Premium[]>([]);
  const [entregas, setEntregas] = useState<Entrega[]>([]);
  const [fallo, setFallo] = useState<string | null>(null);
  const [cargado, setCargado] = useState(false);

  const cargar = useCallback(async () => {
    const [p, e] = await Promise.all([
      (supabase.from('profiles') as any).select('user_id, display_name, subscription_tier').in('subscription_tier', ['business', 'premium', 'agency', 'elite']),
      (supabase.from('premium_entregas') as any).select('id, user_id, tipo, fecha, nota, enlace').gte('fecha', mes.desde).lt('fecha', mes.hasta).order('fecha', { ascending: false }),
    ]);
    if (p.error || e.error) { setFallo((e.error ?? p.error).message); setCargado(true); return; }
    setFallo(null);
    const vistos = new Set<string>();
    setPremium(((p.data ?? []) as any[]).filter(x => (vistos.has(x.user_id) ? false : (vistos.add(x.user_id), true)))
      .map(x => ({ user_id: x.user_id, nombre: x.display_name || 'Sin nombre' })));
    setEntregas((e.data ?? []) as Entrega[]);
    setCargado(true);
  }, [mes.desde, mes.hasta]);
  useEffect(() => { void cargar(); }, [cargar]);

  const apuntar = async (user_id: string, tipo: Tipo) => {
    const nota = window.prompt(tipo === 'directo' ? 'Nota del directo (opcional)' : 'Nota de la publicación (opcional, por ejemplo el enlace)') ?? null;
    const { error } = await (supabase.from('premium_entregas') as any).insert({ user_id, tipo, nota: nota?.trim() || null });
    if (error) setFallo(error.message); else void cargar();
  };
  const quitar = async (id: string) => {
    if (!window.confirm('¿Quitar este apunte?')) return;
    const { error } = await (supabase.from('premium_entregas') as any).delete().eq('id', id);
    if (error) setFallo(error.message); else void cargar();
  };

  return (
    <section className="glass-panel p-4" aria-label="Entregas del mes a Premium">
      <h3 className="text-base font-black">Entregas a Premium · {mes.nombre}</h3>
      <p className="text-xs text-muted-foreground mb-3">Lo que prometemos cada mes y lo que llevamos. Apunta cada publicación y cada directo al hacerlo.</p>
      {fallo && <p className="text-xs font-bold mb-2" style={{ color: '#B91C1C' }}>No se pudo leer o guardar: {fallo}</p>}
      {cargado && premium.length === 0 && !fallo && <p className="text-sm text-muted-foreground">Ninguna cuenta Premium todavía.</p>}
      <div className="flex flex-col gap-4">
        {premium.map(u => (
          <div key={u.user_id} className="rounded-xl p-3" style={{ border: '1px solid rgba(212,175,55,0.35)' }}>
            <p className="font-black text-sm mb-2">{u.nombre}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {TIPOS.map(t => {
                const lista = entregas.filter(x => x.user_id === u.user_id && x.tipo === t.id);
                const falta = Math.max(0, t.tope - lista.length);
                return (
                  <div key={t.id}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">{t.txt}: {lista.length} de {t.tope}</span>
                      <button type="button" onClick={() => apuntar(u.user_id, t.id)} className="text-xs font-black px-2.5 py-1 rounded-lg"
                        style={{ background: 'rgba(212,175,55,0.15)', border: '1px solid rgba(212,175,55,0.45)', color: '#8A6D0F' }}>Apuntar</button>
                    </div>
                    <p className="text-[11px] font-bold mt-0.5" style={{ color: falta === 0 ? '#047857' : '#B45309' }}>
                      {falta === 0 ? 'Cumplido este mes' : `Faltan ${falta}`}
                    </p>
                    <ul className="mt-1 text-xs text-muted-foreground">
                      {lista.map(x => (
                        <li key={x.id} className="flex items-center justify-between gap-2">
                          <span className="truncate">{new Date(`${x.fecha}T12:00:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}{x.nota ? ` · ${x.nota}` : ''}</span>
                          <button type="button" onClick={() => quitar(x.id)} aria-label="Quitar apunte" className="underline">quitar</button>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
