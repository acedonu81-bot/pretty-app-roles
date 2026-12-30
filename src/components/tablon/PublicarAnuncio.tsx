import { useEffect, useState } from 'react';
import { Briefcase, Handshake, Speaker, PartyPopper, ImagePlus, X, Check, Lock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { compressImage } from '@/lib/image';
import { DIRECTO_HORAS, DIRECTO_HORAS_DEFECTO, enlaceDirectoValido, normalizarEnlaceDirecto } from '@/lib/directo';
import { TIPOS_ANUNCIO, CON_FECHA, validarBorrador, mensajeError, type TipoAnuncio } from '@/lib/tablon';

const ICONOS: Record<TipoAnuncio, typeof Briefcase> = { trabajo: Briefcase, colaboracion: Handshake, equipo: Speaker, evento: PartyPopper };
const FORMATOS: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const hoyMadrid = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });

export interface PublicarAnuncioProps {
  abierto: boolean;
  usuarioId: string;
  tipoInicial?: TipoAnuncio;
  /** El nombre que ya escribió en la vista previa del evento. */
  tituloInicial?: string;
  /** Tiene plan Profesional o Premium (o es admin). */
  puedeTrabajo: boolean;
  /** Empresario o particular: para contratar va el formulario de solicitud. */
  esCliente: boolean;
  ciudadInicial?: string;
  onCerrar: () => void;
  onEnviado: () => void;
  onVerPlan: () => void;
}

export default function PublicarAnuncio({ abierto, usuarioId, tipoInicial, tituloInicial = '', puedeTrabajo, esCliente, ciudadInicial = '', onCerrar, onEnviado, onVerPlan }: PublicarAnuncioProps) {
  const [tipo, setTipo] = useState<TipoAnuncio | null>(null);
  const [aviso, setAviso] = useState<'cliente' | null>(null);
  const [titulo, setTitulo] = useState('');
  const [texto, setTexto] = useState('');
  const [ciudad, setCiudad] = useState(ciudadInicial);
  const [fecha, setFecha] = useState('');
  const [hora, setHora] = useState('');
  const [precio, setPrecio] = useState('');
  const [enlace, setEnlace] = useState('');
  const [horas, setHoras] = useState<number>(DIRECTO_HORAS_DEFECTO);
  /** Cómo quedó el directo tras enviar: programado o no. */
  const [directo, setDirecto] = useState<'no' | 'programado' | 'fallo'>('no');
  const [foto, setFoto] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [hecho, setHecho] = useState(false);

  const elegir = (t: TipoAnuncio) => {
    setError(null);
    if (t === 'trabajo' && esCliente) { setAviso('cliente'); return; }
    if (t === 'trabajo' && !puedeTrabajo) { onVerPlan(); return; }
    setAviso(null); setTipo(t);
  };

  useEffect(() => {
    if (!abierto) return;
    setHecho(false); setError(null); setAviso(null); setTipo(null);
    setTitulo(tituloInicial); setTexto(''); setFecha(''); setHora(''); setPrecio(''); setFoto(null); setEnlace(''); setHoras(DIRECTO_HORAS_DEFECTO); setDirecto('no'); setCiudad(ciudadInicial);
    if (tipoInicial) elegir(tipoInicial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abierto]);

  if (!abierto) return null;

  const enviar = async () => {
    if (!tipo) return;
    const motivo = validarBorrador({ tipo, titulo, texto, ciudad, fecha, precio }, hoyMadrid());
    if (motivo) { setError(motivo); return; }
    let url: string | null = null;
    if (tipo === 'evento' && !esCliente && enlace.trim()) {
      const limpio = normalizarEnlaceDirecto(enlace).trim();
      url = /^https?:\/\//i.test(limpio) ? limpio : `https://${limpio}`;
      if (!enlaceDirectoValido(url)) { setError('El enlace del directo tiene que ser de Twitch, YouTube o Hearthis (en YouTube, el del vídeo en directo).'); return; }
      if (!hora) { setError('Para que el directo se encienda solo, pon la hora.'); return; }
    }
    setEnviando(true); setError(null);
    let fotoPath: string | null = null;
    if (foto && tipo !== 'trabajo') {
      const f = await compressImage(foto, 1600);
      const ext = FORMATOS[f.type];
      if (!ext) { setEnviando(false); setError('La foto tiene que ser JPG, PNG o WebP.'); return; }
      fotoPath = `${usuarioId}/${crypto.randomUUID()}.${ext}`;
      const { error: e } = await supabase.storage.from('tablon').upload(fotoPath, f, { contentType: f.type });
      if (e) { setEnviando(false); setError('No se pudo subir la foto. Prueba con otra o envíalo sin foto.'); return; }
    }
    const { data: id, error: e } = await (supabase.rpc as any)('tablon_publicar', {
      p_tipo: tipo, p_titulo: titulo.trim(), p_texto: texto.trim(), p_ciudad: ciudad.trim(),
      p_precio: precio.trim() || null, p_fecha: fecha || null, p_hora: hora || null, p_foto_path: fotoPath,
    });
    if (e) { setEnviando(false); setError(mensajeError(e.message ?? '')); return; }
    if (url) {
      const { error: ed } = await (supabase.rpc as any)('tablon_programar_directo', { p_anuncio: id, p_url: url, p_horas: horas });
      setDirecto(ed ? 'fallo' : 'programado');
    }
    setEnviando(false);
    setHecho(true);
    onEnviado();
  };

  const info = TIPOS_ANUNCIO.find(t => t.id === tipo);
  const campo = 'w-full rounded-xl px-3 py-2.5 text-sm bg-white';
  const borde = { border: '1px solid rgba(0,0,0,0.12)' };

  return (
    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center" role="dialog" aria-modal="true" aria-label="Publicar en la Comunidad">
      <button type="button" aria-label="Cerrar" className="absolute inset-0 bg-black/40" onClick={onCerrar} />
      <div className="relative w-full sm:max-w-lg max-h-[92vh] overflow-y-auto bg-white rounded-t-[28px] sm:rounded-[28px] px-4 pt-3 pb-6 shadow-2xl motion-safe:animate-in motion-safe:slide-in-from-bottom-8">
        <span className="block w-11 h-1.5 rounded-full mx-auto mb-3 sm:hidden" style={{ background: '#ddd' }} />
        <button type="button" onClick={onCerrar} aria-label="Cerrar" className="absolute top-3 right-3 p-1.5 rounded-full" style={{ background: '#f3f1ec' }}><X size={18} /></button>

        {hecho ? (
          <div className="text-center py-8">
            <span className="mx-auto grid place-items-center w-14 h-14 rounded-full" style={{ background: '#059669', color: '#fff' }}><Check size={28} /></span>
            <p className="mt-3 text-lg font-extrabold" style={{ color: '#111' }}>¡Enviado!</p>
            <p className="text-sm mt-1" style={{ color: '#4b5563' }}>Sale en cuanto lo aprobemos. Mientras, lo ves tú en el muro como «En revisión».</p>
            {directo === 'programado' && <p className="text-sm mt-2 font-bold" style={{ color: '#059669' }}>El directo se enciende solo el {fecha.split('-').reverse().join('/')} a las {hora}. No tienes que hacer nada más.</p>}
            {directo === 'fallo' && <p role="alert" className="text-sm mt-2 font-bold" style={{ color: '#B91C1C' }}>El anuncio se envió, pero el directo no quedó programado. Enciéndelo a mano desde «En directo».</p>}
            <button type="button" onClick={onCerrar} className="mt-5 rounded-full px-6 py-2.5 text-sm font-extrabold" style={{ background: '#D4AF37', color: '#111' }}>Listo</button>
          </div>
        ) : (
          <>
            <h2 className="text-lg font-extrabold pr-8" style={{ color: '#111' }}>¿Qué quieres publicar?</h2>
            <div className="grid grid-cols-2 gap-2.5 mt-3">
              {TIPOS_ANUNCIO.map(t => {
                const I = ICONOS[t.id];
                const on = tipo === t.id;
                return (
                  <button key={t.id} type="button" onClick={() => elegir(t.id)} aria-pressed={on}
                    className="text-left rounded-2xl p-3 transition-transform hover:-translate-y-0.5"
                    style={{ border: `2px solid ${t.color}`, background: on ? t.color : '#fff', color: on ? '#fff' : t.color }}>
                    <span className="flex items-center justify-between"><I size={22} />{t.id === 'trabajo' && !puedeTrabajo && <Lock size={15} />}</span>
                    <b className="block mt-1.5 text-[13.5px]" style={{ color: on ? '#fff' : '#111' }}>{t.label}</b>
                    <small className="block text-[11.5px]" style={{ color: on ? 'rgba(255,255,255,0.85)' : '#666' }}>{t.ayuda}</small>
                  </button>
                );
              })}
            </div>

            {aviso === 'cliente' && (
              <p className="mt-4 rounded-2xl p-3 text-sm" style={{ background: '#eef4ff', color: '#1e3a8a' }}>
                Para contratar a alguien usa el <a href="/dashboard?view=explorar" className="font-extrabold underline">formulario de solicitud</a>: llega a los profesionales adecuados y te contestan con precio.
              </p>
            )}

            {tipo && info && (
              <div className="mt-4 space-y-3">
                <label className="block text-xs font-bold" style={{ color: '#374151' }}>Título
                  <input aria-label="Título" className={`${campo} mt-1`} style={borde} maxLength={80} value={titulo} onChange={e => setTitulo(e.target.value)}
                    placeholder={tipo === 'trabajo' ? 'Busco DJ para este sábado' : tipo === 'colaboracion' ? 'Grupo busca batería' : tipo === 'equipo' ? 'Vendo altavoces de 12"' : 'Este viernes pincho en el centro'} />
                </label>
                <label className="block text-xs font-bold" style={{ color: '#374151' }}>Cuéntalo
                  <textarea aria-label="Cuéntalo" className={`${campo} mt-1 h-24`} style={borde} maxLength={500} value={texto} onChange={e => setTexto(e.target.value)} />
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="block text-xs font-bold" style={{ color: '#374151' }}>Ciudad
                    <input aria-label="Ciudad" className={`${campo} mt-1`} style={borde} maxLength={60} value={ciudad} onChange={e => setCiudad(e.target.value)} />
                  </label>
                  {(tipo === 'trabajo' || tipo === 'equipo') && (
                    <label className="block text-xs font-bold" style={{ color: '#374151' }}>Precio (opcional)
                      <input aria-label="Precio" className={`${campo} mt-1`} style={borde} maxLength={30} value={precio} onChange={e => setPrecio(e.target.value)} placeholder="150 €" />
                    </label>
                  )}
                </div>
                {(CON_FECHA.includes(tipo) || tipo === 'colaboracion') && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="block text-xs font-bold" style={{ color: '#374151' }}>Fecha{CON_FECHA.includes(tipo) ? '' : ' (opcional)'}
                      <input aria-label="Fecha" type="date" min={hoyMadrid()} className={`${campo} mt-1`} style={borde} value={fecha} onChange={e => setFecha(e.target.value)} />
                    </label>
                    <label className="block text-xs font-bold" style={{ color: '#374151' }}>Hora (opcional)
                      <input aria-label="Hora" type="time" className={`${campo} mt-1`} style={borde} value={hora} onChange={e => setHora(e.target.value)} />
                    </label>
                  </div>
                )}
                {tipo === 'evento' && !esCliente && (
                  <div className="rounded-xl p-3 space-y-2" style={{ background: '#FEF2F2', border: '1px solid rgba(220,38,38,0.25)' }}>
                    <label className="block text-xs font-bold" style={{ color: '#991B1B' }}>Enlace del directo (opcional)
                      <input aria-label="Enlace del directo" type="url" inputMode="url" className={`${campo} mt-1`} style={borde} maxLength={300} value={enlace}
                        onChange={e => setEnlace(e.target.value)} placeholder="https://www.twitch.tv/tucanal" />
                    </label>
                    <p className="text-[11.5px]" style={{ color: '#7f1d1d' }}>Twitch, YouTube o Hearthis. A la hora que pongas, XPEAK te marca «En directo» solo.</p>
                    {enlace.trim() && (
                      <label className="flex items-center gap-2 text-xs font-bold" style={{ color: '#991B1B' }}>Dura
                        <select aria-label="Duración del directo" className="rounded-lg bg-white px-2 py-1.5" style={borde} value={horas} onChange={e => setHoras(Number(e.target.value))}>
                          {DIRECTO_HORAS.map(h => <option key={h} value={h}>{h} h</option>)}
                        </select>
                      </label>
                    )}
                  </div>
                )}
                {tipo !== 'trabajo' && (
                  <label className="flex items-center gap-2 text-sm font-bold cursor-pointer rounded-xl px-3 py-2.5" style={{ ...borde, color: '#374151' }}>
                    <ImagePlus size={18} /> {foto ? 'Foto lista' : 'Añadir foto (opcional)'}
                    <input aria-label="Añadir foto" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={e => setFoto(e.target.files?.[0] ?? null)} />
                  </label>
                )}
                {tipo === 'trabajo' && <p className="text-xs" style={{ color: '#6b7280' }}>Sin teléfonos ni redes: te contestan por el chat de XPEAK.</p>}
                {error && <p role="alert" className="text-sm font-bold" style={{ color: '#B91C1C' }}>{error}</p>}
                <button type="button" onClick={enviar} disabled={enviando}
                  className="w-full rounded-full py-3.5 font-extrabold disabled:opacity-60" style={{ background: '#D4AF37', color: '#111' }}>
                  {enviando ? 'Enviando…' : 'Enviar'}
                </button>
                <p className="text-center text-xs" style={{ color: '#888' }}>Sale en cuanto lo revisemos.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
