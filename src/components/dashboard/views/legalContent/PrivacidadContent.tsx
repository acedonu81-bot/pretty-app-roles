import { PrivacidadDatosPago, PrivacidadFinalidadPago, PrivacidadBasePago, PrivacidadConservacionPago, PrivacidadDestinatarioStripe } from '@/components/legal/TextosCobros';
import { Link } from 'react-router-dom';

// Política de privacidad (texto nuevo, 6 dic 2026). Fuente ÚNICA: la usan la
// página pública /privacidad (src/pages/Privacidad.tsx) y la vista del panel.
// Antes eran dos copias a mano y ya se habían separado.
// Hecha según el RGPD (UE) 2016/679, art. 13, y la LOPDGDD (LO 3/2018):
// arts. 6 y 7 (consentimiento y menores), 11 (información por capas),
// 19 (datos de contacto de profesionales), 92 (menores en Internet) y 94 (olvido).

const fuerte = { color: '#222' } as const;
const h2 = 'text-base font-bold mb-2';
const oro = { color: '#8B6A00' } as const;

const Item = ({ t, children }: { t: string; children: React.ReactNode }) => (
  <li><strong style={fuerte}>{t}:</strong> {children}</li>
);

export function PrivacidadContent() {
  return (
    <div className="glass-panel p-6 md:p-8 space-y-6 text-sm leading-relaxed" style={{ color: 'rgba(22,20,18,0.78)' }}>
      {/* Capa 1: información básica (art. 11 LOPDGDD) */}
      <section className="rounded-xl p-4" style={{ background: 'rgba(212,175,55,0.08)', border: '1px solid rgba(212,175,55,0.35)' }}>
        <h2 className={h2} style={oro}>Lo básico, en corto</h2>
        <ul className="space-y-1" style={fuerte}>
          <Item t="Quién trata tus datos">XPEAK. Contacto: info@xpeak.es.</Item>
          <Item t="Para qué">Para que puedas crear tu perfil, pedir o ofrecer servicios para eventos, hablar con otros usuarios y recibir avisos.</Item>
          <Item t="Por qué podemos">Porque usas el servicio (contrato) y, para lo opcional, porque tú lo aceptas.</Item>
          <Item t="Quién más los ve">Los usuarios con los que hablas, lo que publicas en tu perfil y los proveedores técnicos que nos ayudan a funcionar. No vendemos tus datos a nadie.</Item>
          <Item t="Tus derechos">Ver, corregir, borrar, llevarte o limitar tus datos, oponerte y retirar tu consentimiento cuando quieras.</Item>
        </ul>
        <p className="mt-2">El detalle está debajo.</p>
      </section>

      <section>
        <h2 className={h2} style={oro}>1. Quién es el responsable</h2>
        <p>El titular de XPEAK. Para cualquier cosa sobre tus datos escribe a <span style={oro}>info@xpeak.es</span>. Los datos del titular están en el <Link to="/aviso-legal" className="underline font-bold" style={oro}>Aviso legal</Link>.</p>
      </section>

      <section>
        <h2 className={h2} style={oro}>2. Libertad, siempre con consentimiento</h2>
        <p>En XPEAK todo está abierto: puedes hablar directamente con quien organiza un evento o con el profesional que te interesa, y seguir la conversación por donde queráis. Creemos en la libertad, siempre con consentimiento. Tú decides qué compartes y con quién. La excepción es cuando pides un profesional: quien te responde que está disponible puede ver el contacto que dejaste, para contestarte.</p>
      </section>

      <section>
        <h2 className={h2} style={oro}>3. Qué datos tratamos</h2>
        <ul className="list-disc list-inside space-y-1" style={fuerte}>
          <Item t="Cuenta">nombre, apellidos, correo electrónico y teléfono.</Item>
          <Item t="Perfil profesional">oficio (DJ, mago, animador, fotógrafo, camarero, catering y otros), experiencia, tarifas, zona de trabajo, fotos, vídeos y sesiones de audio (también enlazadas desde SoundCloud o Mixcloud). Si te verificas, el vídeo que subes para ello.</Item>
          <Item t="Solicitudes">si pides un profesional: tu nombre, correo, tipo de evento, servicio, fecha, ciudad y los detalles que añadas. El teléfono es opcional y se guarda cifrado. Lo que vas escribiendo en ese formulario se guarda aunque no llegues a enviarlo, para poder ayudarte con tu solicitud; solo lo ve XPEAK y se borra a los 90 días.</Item>
          <Item t="Mensajes del chat">lo que escribes y envías (texto, fotos y vídeos). Si decides compartir en el chat tu teléfono, tu correo o tus redes, lo haces porque quieres: XPEAK no los pide ni los pasa por ti, y solo los guarda para mostrar la conversación a quienes participan en ella.</Item>
          <Item t="Contratos y valoraciones">los datos que pongas en un contrato generado en XPEAK (nombre, DNI/NIF, empresa, fecha y precio del servicio) y las valoraciones que hagas o recibas.</Item>
          <Item t="Reseñas desde el enlace de un profesional">si valoras a alguien sin tener cuenta: tu nombre de pila, tu correo, la fecha y el tipo de evento, y lo que escribas.</Item>
          <Item t="Ubicación">aproximada, para enseñarte eventos y profesionales cerca.</Item>
          <Item t="Asistentes">si usas el asistente de voz, lo que le cuentas; si usas el chat de soporte, tus preguntas.</Item>
          <Item t="ChatGPT, Claude y otros asistentes de IA">si nos pides un profesional desde uno, los mismos datos que en el formulario, después de que los confirmes allí. De lo que el asistente busca en XPEAK guardamos el oficio, la ciudad, el presupuesto y los datos del evento, sin tu nombre, tu correo ni tu mensaje, para saber qué se pide.</Item>
          <Item t="Invitaciones digitales">si creas una: tu correo y lo que pongas en ella (nombre de quien celebra, edad si quieres, fecha, hora, lugar y mensaje). De cada invitado que responde: su nombre, si va y cuántos acompañantes lleva, con un identificador cifrado de su navegador para que pueda cambiar la respuesta. Si pide canciones para la fiesta, cuáles pide y cuáles vota. No hace falta tener cuenta.</Item>
          <Item t="Navegación">datos técnicos de conexión y, si lo aceptas en el banner de cookies, datos de analítica y publicidad.</Item>
          <Item t="Concurso DJ XPEAK Madrid">solo si te inscribes: tu sesión, tu nombre de DJ y tu foto, y al ganador un documento de residencia y una dirección de envío.</Item>
          <PrivacidadDatosPago />
        </ul>
      </section>

      <section>
        <h2 className={h2} style={oro}>4. Para qué los usamos y con qué base legal</h2>
        <ul className="list-disc list-inside space-y-1" style={fuerte}>
          <Item t="Darte el servicio">tu cuenta, tu perfil en el directorio, las solicitudes, el chat, los contratos y las valoraciones. Base: el contrato que aceptas al usar XPEAK (art. 6.1.b RGPD).</Item>
          <Item t="Avisarte">por correo de lo que pasa en tu cuenta (mensajes, solicitudes, recordatorios). Base: el contrato. Las notificaciones push y los avisos por WhatsApp solo si los activas tú (art. 6.1.a): en tus ajustes si eres Premium, o con la casilla del formulario si pides un profesional. Si dejas tu número sin ser Premium, lo guardamos para enviarte esos avisos cuando lo seas, hasta que lo borres.</Item>
          <Item t="Teléfono de la solicitud">para avisarte por WhatsApp de lo que pasa con tu solicitud: precios, mensajes y recordatorios. No se lo damos a los profesionales sin tu permiso. Base: tu consentimiento al marcar la casilla; lo retiras cuando quieras escribiendo a info@xpeak.es.</Item>
          <Item t="Seguridad y normas">evitar bots, spam y abusos, y revisar de forma automática las fotos del perfil y del portfolio. Base: interés legítimo (art. 6.1.f). Si una revisión automática te afecta, puedes pedir que la mire una persona.</Item>
          <Item t="Mejorar la web y medir campañas">solo si aceptas la analítica o el marketing en el banner de cookies (art. 6.1.a).</Item>
          <Item t="Reseñas sin cuenta">comprobar que el correo es tuyo y publicar tu reseña con tu nombre de pila. El correo no se publica ni se le da al profesional. Base: tu consentimiento al confirmarla (art. 6.1.a); puedes pedirnos que la borremos cuando quieras.</Item>
          <Item t="Concurso DJ">gestionarlo y entregar el premio. Base: las bases del concurso que aceptas al inscribirte.</Item>
          <Item t="Invitaciones digitales">publicar tu invitación, mandarte el acceso a tu panel y enseñarte quién va. Base: el contrato, para quien la crea, y el interés legítimo de que quien organiza sepa quién va, para los invitados. No usamos estos datos para publicidad ni escribimos a los invitados. Para evitar abusos contamos los intentos con un resumen cifrado de la IP y del correo que se borra a diario.</Item>
          <Item t="Cumplir la ley">atender requerimientos de las autoridades (art. 6.1.c).</Item>
          <PrivacidadFinalidadPago />
        </ul>
        <p className="mt-2">Con los datos de contacto de profesionales y autónomos solo te contactamos por tu actividad profesional (art. 19 LOPDGDD). No tomamos decisiones sobre ti que te afecten de forma importante solo con procesos automáticos.<PrivacidadBasePago /></p>
      </section>

      <section>
        <h2 className={h2} style={oro}>5. Lo que compartes tú</h2>
        <ul className="list-disc list-inside space-y-1" style={fuerte}>
          <li>Comparte tus propios datos solo si quieres, y los de otras personas solo si están de acuerdo.</li>
          <li>Lo que pasas a otro usuario (por ejemplo, tu teléfono) lo tiene esa persona. Si seguís hablando fuera de XPEAK, esa conversación ya no depende de nosotros y no podemos borrarla.</li>
          <li>Respeta a quien no quiere compartir sus datos. Usar los datos de otra persona para algo que no sea el evento (spam, acoso, publicidad) está prohibido en los <Link to="/terminos" className="underline font-bold" style={oro}>Términos</Link>.</li>
        </ul>
      </section>

      <section>
        <h2 className={h2} style={oro}>6. Menores</h2>
        <p>Para tener perfil profesional hay que ser mayor de 18 años. Los menores de 14 no pueden registrarse; quien pida un servicio para un cumpleaños infantil lo hace como adulto. Si haces una invitación digital para la fiesta de un menor, pon solo su nombre de pila. Si subes fotos o vídeos en los que aparecen menores (por ejemplo, de un cumpleaños que has animado), necesitas el permiso de sus padres o tutores, o el del propio menor si tiene más de 14 años (arts. 7 y 92 LOPDGDD). Si nos avisan de que falta ese permiso, retiramos el contenido.</p>
      </section>

      <section>
        <h2 className={h2} style={oro}>7. Quién más tiene acceso a tus datos</h2>
        <ul className="list-disc list-inside space-y-1" style={fuerte}>
          <Item t="Otros usuarios">tu perfil profesional es público en el directorio. Los mensajes solo los ven las personas de esa conversación.</Item>
          <Item t="Invitaciones digitales">quien tenga el enlace puede ver la invitación, con su lugar y su hora. La lista de invitados solo la ve quien la organiza. Las canciones pedidas las ven los demás invitados sin el nombre de quien las pide; el nombre solo lo ve quien organiza. Si quien organiza manda el enlace al DJ, este ve las canciones, los datos de la fiesta y cuántas personas van, sin nombres. Para buscar una canción, nuestro servidor consulta el catálogo de Apple solo con el texto buscado, sin nada que identifique a quien busca.</Item>
          <Item t="Supabase (base de datos)">servidores en la Unión Europea (Irlanda), con cláusulas contractuales tipo de la Comisión Europea (art. 46.2.c RGPD).</Item>
          <Item t="Vercel Inc. (alojamiento web)">datos técnicos de conexión (IP, navegador). EE. UU., con el Marco de Privacidad de Datos UE-EE. UU. y cláusulas contractuales tipo.</Item>
          <Item t="Hostinger International Ltd. (correo)">envío de los correos de la plataforma, desde la Unión Europea.</Item>
          <Item t="Google y Apple (notificaciones push)">entrega de las notificaciones si las activas; en el iPhone, a través de Apple. Google está en el Marco de Privacidad de Datos UE-EE. UU.</Item>
          <Item t="Meta Platforms Ireland Ltd. (WhatsApp)">solo si activas los avisos por WhatsApp o marcas la casilla al pedir un profesional: tu número y el aviso.</Item>
          <Item t="Anthropic (asistente de soporte y revisión de imágenes)">procesa tus preguntas al chat de soporte y las fotos de perfil y portfolio para la revisión automática, por cuenta de XPEAK. EE. UU., con cláusulas contractuales tipo.</Item>
          <Item t="ElevenLabs, Inc. (asistente de voz)">si pulsas el botón del asistente procesa tu voz para responderte. No se guarda el audio; la transcripción y los datos de tu solicitud se conservan 30 días. Base: tu consentimiento al usarlo y la gestión de tu solicitud. EE. UU., con cláusulas contractuales tipo.</Item>
          <Item t="ChatGPT (OpenAI), Claude (Anthropic) y otros asistentes de IA">solo si usas XPEAK desde uno de ellos. Le devolvemos lo que es público en el directorio y el resultado de tu solicitud, nunca un acceso a tu cuenta. Tu conversación con el asistente la trata esa empresa según su propia política, no XPEAK.</Item>
          <Item t="Cloudflare, Inc. (antibots)">IP y datos técnicos del navegador al entrar y registrarte, por seguridad. Marco de Privacidad de Datos UE-EE. UU.</Item>
          <Item t="Google Ireland Ltd. (Analytics y Tag Manager) y Microsoft Ireland (Clarity)">solo si aceptas la analítica: páginas vistas, origen de la visita, clics y mapas de calor, con el texto de los formularios oculto.</Item>
          <Item t="Meta Platforms Ireland Ltd. (Meta Pixel)">solo si aceptas el marketing: medir los resultados de nuestros anuncios. Más en la <Link to="/cookies" className="underline font-bold" style={oro}>Política de Cookies</Link>.</Item>
          <Item t="Medición propia de visitas">una huella cifrada que cambia cada día, calculada con la IP y el navegador. La IP no se guarda y la huella no permite identificarte (interés legítimo).</Item>
          <Item t="SoundCloud">el reproductor solo se carga si pulsas «Escuchar»; entonces SoundCloud aplica su propia política.</Item>
          <PrivacidadDestinatarioStripe />
          <Item t="Autoridades">solo si nos lo exige un juez o una administración conforme a la ley.</Item>
        </ul>
        <p className="mt-2" style={fuerte}>Si quieres saber más sobre las garantías de las transferencias fuera de la UE, escríbenos (arts. 44 a 49 RGPD).</p>
      </section>

      <section>
        <h2 className={h2} style={oro}>8. Cuánto tiempo los guardamos</h2>
        <p>Mientras tengas la cuenta. Si la eliminas desde <em>Ajustes → Eliminar cuenta</em>, se borran tu perfil, tus conversaciones y mensajes, tus contratos y tus valoraciones. Las reseñas dejadas sin cuenta, mientras estén publicadas o hasta que nos pidas borrarlas; las que nadie confirma se borran pasados 30 días. Los datos del asistente de voz se borran a los 30 días. El registro de búsquedas hechas desde asistentes de IA, a los 12 meses. Las invitaciones digitales y sus listas de invitados, 30 días después de la fiesta, o antes si las borra quien las creó desde su panel. Los del concurso, al terminar; los del ganador, al entregar el premio. Lo que la ley obligue a guardar se guarda bloqueado el tiempo que marque.<PrivacidadConservacionPago /></p>
      </section>

      <section>
        <h2 className={h2} style={oro}>9. Tus derechos</h2>
        <p className="mb-2">Según el RGPD y la LOPDGDD puedes:</p>
        <ul className="list-disc pl-5 space-y-1.5" style={fuerte}>
          <Item t="Ver tus datos (art. 15)">saber qué datos tuyos tenemos y pedir una copia.</Item>
          <Item t="Corregirlos (art. 16)">si están mal o incompletos. Casi todo lo puedes cambiar tú desde tu perfil.</Item>
          <Item t="Borrarlos (art. 17)">desde <em>Ajustes → Eliminar cuenta</em> o escribiéndonos.</Item>
          <Item t="Olvido (art. 94 LOPDGDD)">pedir que borremos lo que publicaste en XPEAK, sin dar motivos, y lo que otra persona haya publicado sobre ti si es inexacto, excesivo o ya no viene a cuento. Si lo publicaste siendo menor, lo borramos sin más.</Item>
          <Item t="Llevártelos (art. 20)">desde <em>Ajustes → Exportar datos</em>, en un formato que se puede abrir en otro sitio.</Item>
          <Item t="Limitarlos (art. 18)">que dejemos de usarlos mientras se resuelve una queja.</Item>
          <Item t="Oponerte (art. 21)">a lo que hacemos por interés legítimo, y siempre a la publicidad.</Item>
          <Item t="Retirar tu consentimiento">cuando quieras: cookies desde el banner, push y WhatsApp desde los ajustes de avisos. Lo hecho antes sigue siendo válido.</Item>
        </ul>
        <p className="mt-3" style={fuerte}>Escribe a <span style={oro}>info@xpeak.es</span> desde el correo de tu cuenta. Si has respondido a una invitación digital, dinos cuál es y lo buscamos, o pide a quien la organiza que te quite de la lista. Solo te pediremos un documento de identidad si tenemos dudas razonables de que eres tú. Contestamos en un mes como máximo (art. 12.3 RGPD).</p>
      </section>

      <section>
        <h2 className={h2} style={oro}>10. Seguridad</h2>
        <p>La web va cifrada (HTTPS), cada usuario solo puede leer en la base de datos lo que le corresponde y el teléfono de las solicitudes se guarda cifrado. Si pasara algo que pusiera en riesgo tus datos, avisaríamos a la Agencia Española de Protección de Datos y, si te afecta, a ti.</p>
      </section>

      <section>
        <h2 className={h2} style={oro}>11. Reclamaciones</h2>
        <p style={fuerte}>Si crees que no tratamos bien tus datos, escríbenos primero y lo vemos. También puedes reclamar ante la <strong>Agencia Española de Protección de Datos (AEPD)</strong>.</p>
        <p className="mt-2"><span style={oro}>www.aepd.es</span> · C/ Jorge Juan, 6 · 28001 Madrid · Tel. 901 100 099</p>
      </section>

      <section>
        <h2 className={h2} style={oro}>12. Cambios en esta política</h2>
        <p>Si cambiamos algo importante, lo avisaremos en XPEAK y por correo antes de que se aplique.</p>
      </section>
    </div>
  );
}
