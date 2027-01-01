import { useEffect, useState } from 'react';
import { Bell, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import IosInstallSheet from '@/components/IosInstallSheet';
import { useInstallPrompt } from '@/hooks/useInstallPrompt';
import { telefonoValido } from '@/lib/altaDePago';
import { isNative } from '@/lib/capacitor';
import { isPushSubscribed, isPushSupported, requestPushPermission } from '@/lib/pushNotifications';
import { marcarAvisosPedidos } from '@/lib/pushAsk';
import { servicioCorto } from '@/lib/movimientoReciente';
import { track } from '@/lib/track';

// Última pantalla del alta (1 ene 2027). Los avisos se ofrecían en una tarjeta pequeña al salir y
// los activaban 2 de cada 32 DJs. Los 10 DJs con avisos dejaron 2 de 38 solicitudes sin contestar;
// los 46 sin avisos, 41 de 76. En iPhone la tarjeta no salía nunca: sin instalar no hay avisos.

const esIphoneSinInstalar = (plataforma: string, instalada: boolean) => plataforma === 'ios' && !instalada;

/** ¿Tiene sentido pedirlo? No en las apps (lo piden ellas), ni si ya están activos o bloqueados. */
export const faltanAvisos = (iphoneSinInstalar: boolean): boolean => {
  if (isNative) return false;
  if (iphoneSinInstalar) return true;
  return isPushSupported() && !isPushSubscribed() && Notification.permission !== 'denied';
};

export const useFaltanAvisos = () => {
  const { platform, isStandalone } = useInstallPrompt();
  return () => faltanAvisos(esIphoneSinInstalar(platform, isStandalone));
};

interface Props {
  userId: string;
  rol: string;
  ciudad: string;
  /** DJs y discos móviles: su teléfono, opcional, para avisarles nosotros. */
  onTelefono?: (telefono: string) => Promise<boolean>;
  onFin: () => void;
}

const AvisosAlta = ({ userId, rol, ciudad, onTelefono, onFin }: Props) => {
  const { platform, iosBrowser, isStandalone } = useInstallPrompt();
  const iphone = esIphoneSinInstalar(platform, isStandalone);
  const [telefono, setTelefono] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [pasos, setPasos] = useState(false);
  const esDj = rol === 'dj' || rol === 'disco-movil';
  const servicio = servicioCorto(rol) === rol ? 'lo que haces' : servicioCorto(rol);
  const telefonoMal = telefono.trim() !== '' && !telefonoValido(telefono);

  useEffect(() => {
    marcarAvisosPedidos();
    track('push_ask_shown', { motivo: 'alta_pantalla', ios_sin_instalar: iphone });
  }, [iphone]);

  const guardarTelefono = async () => {
    if (!onTelefono || !telefono.trim() || telefonoMal) return;
    await onTelefono(telefono.replace(/[\s\-.()]/g, ''));
  };

  const activar = async () => {
    if (ocupado || telefonoMal) return;
    setOcupado(true);
    await guardarTelefono();
    if (iphone) {
      track('push_ask_ios_install', { motivo: 'alta_pantalla' });
      setOcupado(false);
      setPasos(true);
      return;
    }
    track('push_ask_accept', { motivo: 'alta_pantalla' });
    const ok = await requestPushPermission(userId);
    track('push_ask_result', { motivo: 'alta_pantalla', permiso: Notification.permission });
    setOcupado(false);
    if (ok) toast.success('Avisos activados');
    onFin();
  };

  const ahoraNo = async () => {
    if (ocupado || telefonoMal) return;
    setOcupado(true);
    track('push_ask_dismiss', { motivo: 'alta_pantalla', accion: 'ahora_no' });
    await guardarTelefono();
    onFin();
  };

  return (
    <>
      <div className="p-7 overflow-y-auto flex-1">
        <p className="flex items-center justify-center gap-1.5 text-xs font-bold" style={{ color: '#047857' }}>
          <CheckCircle size={14} aria-hidden="true" /> Ficha guardada
        </p>
        <h2 className="mt-2 text-center text-xl font-black leading-tight" style={{ fontFamily: 'Syne, sans-serif', color: '#111' }}>
          ¿Te avisamos cuando pidan {servicio} en {ciudad}?
        </h2>

        {/* Un aviso de verdad, tal y como sale en el móvil. */}
        <div className="mt-5 rounded-2xl p-4" style={{ background: 'linear-gradient(160deg,#FBF3DD,#F4E3B2)' }}>
          <p className="mb-2 text-center text-xs font-semibold" style={{ color: '#5c4a12' }}>Así te llega (ejemplo)</p>
          <div className="flex items-start gap-3 rounded-2xl bg-white p-3" style={{ boxShadow: '0 8px 24px rgba(92,74,18,0.22)' }}>
            <img src="/favicon.png" alt="" width={38} height={38} className="shrink-0 rounded-lg" />
            <div className="min-w-0 flex-1 text-left">
              <p className="flex justify-between text-xs" style={{ color: '#6b7280' }}><span>XPEAK</span><span>ahora</span></p>
              <p className="text-sm font-black" style={{ color: '#111' }}>Nueva solicitud en {ciudad}</p>
              <p className="text-[0.8rem] leading-snug" style={{ color: '#374151' }}>Marta quiere contratarte para un cumpleaños. Ponle precio.</p>
            </div>
          </div>
        </div>

        <p className="mt-4 text-center text-sm leading-relaxed" style={{ color: '#374151' }}>
          {esDj
            ? <>Los DJs sin avisos dejan <strong style={{ color: '#111' }}>más de la mitad</strong> de las solicitudes sin contestar.</>
            : <>Te enteras al momento y puedes contestar el primero.</>}
        </p>
        {iphone && (
          <p className="mt-2 text-center text-xs leading-relaxed" style={{ color: '#4b5563' }}>
            En iPhone hace falta poner XPEAK en la pantalla de inicio. Te enseñamos cómo.
          </p>
        )}

        {onTelefono && (
          <div className="mt-5">
            <label htmlFor="avisos-telefono" className="text-xs font-bold" style={{ color: '#222' }}>
              Tu teléfono <span className="font-normal" style={{ color: '#555' }}>(opcional)</span>
            </label>
            <input id="avisos-telefono" type="tel" autoComplete="tel" value={telefono} onChange={e => setTelefono(e.target.value)}
              placeholder="+34 600 000 000" maxLength={20} aria-invalid={telefonoMal}
              className="mt-1.5 w-full rounded-xl px-3 py-3 text-base outline-none"
              style={{ background: 'rgba(0,0,0,0.03)', border: `1px solid ${telefonoMal ? '#dc2626' : 'rgba(0,0,0,0.14)'}`, color: '#111' }} />
            {telefonoMal
              ? <p role="alert" className="mt-1 text-xs font-semibold" style={{ color: '#dc2626' }}>Revisa el número, o déjalo vacío.</p>
              : <p className="mt-1 text-xs" style={{ color: '#555' }}>Solo lo vemos nosotros, para avisarte de trabajos. No sale en tu ficha.</p>}
          </div>
        )}
      </div>

      <div className="p-7 pt-4 flex-shrink-0" style={{ borderTop: '1px solid rgba(0,0,0,0.06)' }}>
        <button type="button" onClick={() => void activar()} disabled={ocupado || telefonoMal}
          className="flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-black disabled:opacity-60"
          style={{ background: 'linear-gradient(135deg,#D4AF37,#B8941E)', color: '#000' }}>
          <Bell size={16} aria-hidden="true" /> {iphone ? 'Poner XPEAK en mi iPhone' : ocupado ? 'Activando…' : 'Sí, avísame'}
        </button>
        <button type="button" onClick={() => void ahoraNo()} disabled={ocupado || telefonoMal}
          className="mt-1 min-h-[44px] w-full text-sm font-semibold" style={{ color: '#4b5563' }}>
          Ahora no, solo por correo
        </button>
      </div>
      {pasos && <IosInstallSheet browser={iosBrowser} onClose={() => { setPasos(false); onFin(); }} />}
    </>
  );
};

export default AvisosAlta;
