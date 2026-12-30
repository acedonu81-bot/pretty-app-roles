import { seCobra } from '../cobro';

/**
 * En el primer paso del formulario (Daniel, 30 dic 2026): quien pide sabe que también tendrá la
 * invitación. Sin enlace a propósito, para que nadie deje la solicitud a medias. A quien pide que
 * lo organicemos nosotros no se le ofrece al enviar, así que a esa persona no se le promete.
 */
export default function AvisoInvitacion({ trasEnviar }: { trasEnviar: boolean }) {
  return (
    <div className="flex items-center gap-3 mb-4 rounded-xl px-3 py-2.5 overflow-hidden" style={{ background: '#FBF3DD', border: '1px solid rgba(122,98,22,0.2)' }}>
      <span className="flex shrink-0 pl-1 items-center" aria-hidden="true">
        {(['hinchable', 'espejos'] as const).map((k, i) => (
          <img key={k} src={`/images/invitaciones/mini/${k}.webp`} alt="" width={280} height={511} className="block w-[34px] h-auto rounded-md"
            style={{ marginLeft: i ? -8 : 0, rotate: `${i ? 6 : -6}deg`, boxShadow: '0 3px 8px #17130a40' }} />
        ))}
      </span>
      <span className="text-[13px] leading-snug" style={{ color: '#17130A' }}>
        <b className="block text-sm">{seCobra() ? 'Y luego, la invitación' : 'Y la invitación, también gratis'}</b>
        {trasEnviar ? 'Al enviar tu solicitud podrás hacerla y mandarla por WhatsApp.' : 'Hazla cuando quieras en xpeak.es/invitaciones y mándala por WhatsApp.'}
      </span>
    </div>
  );
}
