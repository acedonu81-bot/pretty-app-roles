import { isNative } from '@/lib/capacitor';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { planDe } from '@/lib/ventajasPlan';

// Avisos por WhatsApp (2 dic 2026): solo Premium y con consentimiento
// explícito. Desde el 12 dic, quien no es Premium también puede dejar su número:
// se guarda con el opt-in y el servidor no le envía nada hasta que lo sea. El envío lo hace send-push (supabase/functions/_shared/whatsapp.ts);
// aquí solo se guarda el teléfono y el opt-in en alert_preferences.

/** Misma regla que normalizarTelefono() del servidor: España por defecto. */
export function telefonoValido(raw: string): boolean {
  let d = raw.replace(/[\s().-]/g, '');
  if (d.startsWith('+')) d = d.slice(1);
  if (d.startsWith('00')) d = d.slice(2);
  if (!/^\d+$/.test(d)) return false;
  if (d.length === 9 && /^[6-9]/.test(d)) return true;
  return d.length >= 10 && d.length <= 15;
}

type Props = { userId: string; tier: string | null | undefined };

export default function WhatsAppAvisos({ userId, tier }: Props) {
  const premium = planDe(tier) === 'business';
  const [activo, setActivo] = useState(false);
  const [telefono, setTelefono] = useState('');
  const [acepto, setAcepto] = useState(false);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    supabase.from('alert_preferences' as any)
      .select('whatsapp_activo, whatsapp_phone')
      .eq('user_id', userId).maybeSingle()
      .then(({ data }) => {
        const row = data as any;
        if (!row) return;
        setActivo(!!row.whatsapp_activo);
        setTelefono(row.whatsapp_phone ?? '');
        setAcepto(!!row.whatsapp_activo);
      });
  }, [userId]);

  const guardar = async (encender: boolean) => {
    if (encender && !telefonoValido(telefono)) { toast.error('Revisa el número de WhatsApp.'); return; }
    if (encender && !acepto) { toast.error('Marca la casilla para aceptar los avisos por WhatsApp.'); return; }
    // Sin Premium, apagarlo es retirar el número: no se conserva.
    const borrar = !encender && !premium;
    setGuardando(true);
    const { error } = await supabase.from('alert_preferences' as any).upsert({
      user_id: userId,
      whatsapp_activo: encender,
      whatsapp_phone: borrar ? null : telefono.trim() || null,
      ...(encender ? { whatsapp_optin_at: new Date().toISOString() } : {}),
      updated_at: new Date().toISOString(),
    });
    setGuardando(false);
    if (error) { toast.error('No se ha podido guardar. Inténtalo de nuevo.'); return; }
    setActivo(encender);
    if (!encender) setAcepto(false);
    if (borrar) setTelefono('');
    toast.success(
      borrar ? 'Número borrado.'
        : !encender ? 'Avisos por WhatsApp desactivados.'
          : premium ? 'Listo. Te avisaremos por WhatsApp.' : 'Número guardado.',
    );
  };

  // En la app, sin Premium no se enseña: solo serviría para nombrar un plan de pago (Apple 3.1.1).
  if (isNative && !premium) return null;

  return (
    <div className="rounded-xl p-4 mt-2" style={{ background: 'rgba(5,150,105,0.05)', border: '1px solid rgba(5,150,105,0.2)' }}>
      <p className="text-sm font-bold">Avisos por WhatsApp</p>
      <p className="text-[0.8rem] text-muted-foreground mt-0.5 mb-3">
        Solicitudes nuevas, mensajes y, tras cada evento, la pregunta de si se hizo.
      </p>
      {!premium && (
        <p className="text-[0.8rem] mb-3">
          Puedes dejar ya tu número. Los avisos empiezan cuando tengas Premium.{' '}
          {!isNative && <a href="/precios" className="font-bold underline" style={{ color: '#8B6A00' }}>Ver el plan Premium</a>}
        </p>
      )}
      {activo ? (
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <p className="text-sm flex-1">{premium ? 'Activados en' : 'Número guardado:'} <strong>{telefono}</strong></p>
          <button className="text-sm font-bold px-4 py-2 rounded-lg" disabled={guardando}
            style={{ color: '#d9443a', border: '1px solid rgba(217,68,58,0.3)' }}
            onClick={() => guardar(false)}>
            {premium ? 'Desactivar' : 'Borrar mi número'}
          </button>
        </div>
      ) : (
        <>
          <input type="tel" inputMode="tel" autoComplete="tel" placeholder="Tu móvil, p. ej. 612 345 678"
            value={telefono} onChange={(e) => setTelefono(e.target.value)}
            className="w-full rounded-lg border px-3 py-2 text-sm mb-2" />
          <label className="flex items-start gap-2 text-[0.8rem] mb-3 cursor-pointer">
            <input type="checkbox" checked={acepto} onChange={(e) => setAcepto(e.target.checked)} className="mt-0.5" />
            <span>
              {premium
                ? 'Acepto recibir avisos de XPEAK por WhatsApp en este número. Puedo desactivarlo cuando quiera.'
                : 'Acepto que XPEAK guarde este número y me envíe avisos por WhatsApp cuando tenga Premium. Puedo borrarlo cuando quiera.'}
            </span>
          </label>
          <button className="btn-nightlife-primary w-full text-sm py-2.5 disabled:opacity-60"
            disabled={guardando} onClick={() => guardar(true)}>
            {guardando ? 'Guardando...' : premium ? 'Activar avisos por WhatsApp' : 'Guardar mi número'}
          </button>
        </>
      )}
    </div>
  );
}
