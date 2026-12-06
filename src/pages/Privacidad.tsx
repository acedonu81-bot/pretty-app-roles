import { PrivacidadDatosPago, PrivacidadFinalidadPago, PrivacidadBasePago, PrivacidadConservacionPago, PrivacidadDestinatarioStripe } from '@/components/legal/TextosCobros';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import AmbientBackground from '@/components/AmbientBackground';
import LegalFooter from '@/components/LegalFooter';

const Privacidad = () => {
  return (
    <div className="min-h-screen flex flex-col overflow-hidden relative" style={{ background: '#FFFFFF' }}>
      <Helmet>
        <title>Política de Privacidad | XPEAK</title>
        <meta name="robots" content="noindex, follow" />
        <link rel="canonical" href="https://xpeak.es/privacidad" />
      </Helmet>
      <AmbientBackground />

      <div className="flex-1 z-10 w-full min-w-0 max-w-3xl mx-auto px-4 py-12">
        <Link to="/" className="inline-block mb-6 text-xs font-bold transition-colors" style={{ color: '#8B6A00' }}>
          ← Volver al inicio
        </Link>

        <h1 className="text-3xl font-bold mb-2">
          🔐 Política de <span className="text-gradient">Privacidad</span>
        </h1>
        <p className="text-xs mb-8" style={{ color: '#333' }}>Última actualización: 6 de diciembre de 2026</p>

        <div className="glass-panel p-6 md:p-8 space-y-6 text-sm leading-relaxed" style={{ color: 'rgba(22,20,18,0.78)' }}>
          <section>
            <h2 className="text-base font-bold mb-2" style={{ color: '#8B6A00' }}>1. Responsable del Tratamiento</h2>
            <p>El responsable del tratamiento de tus datos personales es XPEAK, con domicilio social en España, y correo electrónico de contacto: info@xpeak.site. Los datos se almacenan en servidores seguros gestionados mediante infraestructura cloud (Supabase).</p>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2" style={{ color: '#8B6A00' }}>2. Datos que Recopilamos</h2>
            <p className="mb-2">Para el funcionamiento técnico de la plataforma, recogemos los siguientes datos:</p>
            <ul className="list-disc list-inside space-y-1" style={{ color: '#222' }}>
              <li><strong style={{ color: '#222' }}>Datos de Registro:</strong> Nombre, apellidos, correo electrónico y teléfono.</li>
              <li><strong style={{ color: '#222' }}>Datos Profesionales:</strong> Categoría u oficio (DJ, camarero, fotógrafo/vídeo, maquillaje, peluquería, azafata, promotor, catering, mago, humorista, animador, bailarín, speaker, estilista/vestuario, técnico de sonido y montaje, entre otros), experiencia, tarifas y zona de trabajo en España.</li>
              <li><strong style={{ color: '#222' }}>Contenido Multimedia:</strong> Audios de sesiones (vía SoundCloud/Mixcloud), fotografías de perfil y de trabajos realizados.</li>
              <li><strong style={{ color: '#222' }}>Datos de Ubicación:</strong> Localización aproximada para filtrar eventos y profesionales cercanos en España.</li>
              <li><strong style={{ color: '#222' }}>Mensajes del chat:</strong> lo que escribes y envías (texto, fotos y vídeos) a otros usuarios. Si decides compartir en el chat tu teléfono, tu correo, tus redes u otros datos de contacto, lo haces por tu propia voluntad: XPEAK no los pide ni los facilita por ti, y solo los guarda para mostrar la conversación a las personas que participan en ella.</li>
              <PrivacidadDatosPago />
            </ul>
            <p className="mt-2" style={{ color: '#222' }}>Si publicas en tu perfil fotos o vídeos en los que aparecen menores (por ejemplo, de un cumpleaños), necesitas el consentimiento de sus padres o tutores, o del propio menor si tiene más de 14 años (arts. 7 y 92 LOPDGDD). Comparte solo tus propios datos, o los de otras personas si están de acuerdo.</p>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2" style={{ color: '#8B6A00' }}>3. Finalidad del Tratamiento</h2>
            <p className="mb-2">Tus datos se utilizan exclusivamente para:</p>
            <ul className="list-disc list-inside space-y-1" style={{ color: '#222' }}>
              <li>Gestionar la conexión entre profesionales del sector de eventos y empresarios/organizadores.</li>
              <li>Mostrar tu perfil profesional en el directorio público correspondiente a tu oficio.</li>
              <li>Enviar notificaciones sobre solicitudes de contratación de última hora ("Flash Booking") y mensajes recibidos.</li>
              <li>Si pides un profesional desde el formulario de solicitud y dejas tu teléfono (es opcional), usarlo solo para avisarte si un profesional te espera y no has visto su mensaje. No se facilita a los profesionales.</li>
              <li>Gestionar el Concurso DJ XPEAK Madrid, solo si te inscribes: tu sesión de SoundCloud, tu nombre de DJ y tu foto de perfil se muestran públicamente, se cuentan los me gusta de los usuarios y, al ganador, se le pide un documento que acredite su residencia en la Comunidad de Madrid (DNI o certificado de empadronamiento) y una dirección de envío para entregarle el premio.</li>
              <PrivacidadFinalidadPago />
            </ul>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2" style={{ color: '#8B6A00' }}>4. Base Legal</h2>
            <p>La base legal para el tratamiento de tus datos es el consentimiento explícito al registrarte y la ejecución de un contrato (aceptación de los Términos y Condiciones) al utilizar los servicios de la plataforma. En el Concurso DJ XPEAK Madrid, la base legal es la ejecución de las bases del concurso que aceptas al inscribirte.<PrivacidadBasePago /></p>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2" style={{ color: '#8B6A00' }}>5. Conservación de los Datos</h2>
            <p>Los datos y archivos multimedia se conservarán mientras se mantenga la relación con la plataforma o hasta que el usuario solicite su supresión. Los datos del concurso se conservan mientras dure y, la documentación de residencia y la dirección de envío del ganador, solo el tiempo necesario para entregarle el premio.<PrivacidadConservacionPago /></p>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2" style={{ color: '#8B6A00' }}>6. Destinatarios y Transferencias Internacionales</h2>
            <ul className="list-disc list-inside space-y-1" style={{ color: '#222' }}>
              <li><strong style={{ color: '#222' }}>Usuarios con los que hablas:</strong> los mensajes del chat, y los datos de contacto que tú decidas incluir en ellos, solo los ven las personas de esa conversación. XPEAK no cede a terceros los datos que dejas en los formularios.</li>
              <li><strong style={{ color: '#222' }}>Empresas del Sector:</strong> Tus datos profesionales y multimedia son públicos para los usuarios registrados como "Empresa" con el fin de facilitar tu contratación.</li>
              <li><strong style={{ color: '#222' }}>Supabase (infraestructura):</strong> Los datos se almacenan en servidores de Supabase Inc. ubicados en la Unión Europea (Irlanda, AWS eu-west-1). La transferencia está amparada por las Cláusulas Contractuales Estándar de la Comisión Europea conforme al art. 46.2.c del RGPD.</li>
              <li><strong style={{ color: '#222' }}>Google Ireland Ltd. (Google Analytics 4 / Google Tag Manager):</strong> datos de navegación anónimos (páginas vistas, origen del tráfico), solo si aceptas la categoría "Analítica" en el banner de cookies. Más información en nuestra <Link to="/cookies" className="underline font-bold" style={{ color: '#8B6A00' }}>Política de Cookies</Link>.</li>
              <li><strong style={{ color: '#222' }}>Meta Platforms Ireland Ltd. (Meta Pixel):</strong> datos de navegación para medir conversiones de nuestras campañas publicitarias, solo si aceptas la categoría "Marketing" en el banner de cookies.</li>
              <li><strong style={{ color: '#222' }}>Microsoft Ireland Operations Ltd. (Microsoft Clarity):</strong> grabación anónima de la navegación (clics, desplazamiento, movimientos del ratón) y mapas de calor para mejorar la usabilidad, con el texto de formularios enmascarado. Solo si aceptas la categoría "Analítica" en el banner de cookies.</li>
              <li><strong style={{ color: '#222' }}>Cloudflare, Inc. (Turnstile):</strong> verificación antibots en el acceso y el registro; trata la dirección IP y datos técnicos del navegador con finalidad de seguridad (interés legítimo, art. 6.1.f RGPD). Transferencia a EE. UU. amparada por el Marco de Privacidad de Datos UE-EE. UU.</li>
              <li><strong style={{ color: '#222' }}>Vercel Inc. (alojamiento web):</strong> sirve la web y registra datos técnicos de conexión (IP, navegador) en sus registros de servidor. Transferencia a EE. UU. amparada por el Marco de Privacidad de Datos UE-EE. UU. y cláusulas contractuales tipo.</li>
              <li><strong style={{ color: '#222' }}>ElevenLabs, Inc. (asistente de voz y texto):</strong> si pulsas el botón del asistente de voz de XPEAK, ElevenLabs procesa tu voz para responderte, por cuenta de XPEAK. No se guarda el audio; la transcripción y los datos que des para pedir presupuesto (nombre, contacto, fecha y zona de la fiesta) se conservan 30 días en ElevenLabs. Base legal: tu consentimiento al usar el asistente (art. 6.1.a RGPD) y la gestión de tu solicitud (art. 6.1.b). Transferencia a EE. UU. amparada por cláusulas contractuales tipo de la Comisión Europea.</li>
              <li><strong style={{ color: '#222' }}>Medición propia de visitas (XPEAK):</strong> para contar cuántas personas hay en la web sin duplicar pestañas, se calcula cada día una huella cifrada e irreversible a partir de la IP y el navegador. La IP no se guarda; la huella cambia cada día y no permite identificarte (interés legítimo, art. 6.1.f RGPD).</li>
              <PrivacidadDestinatarioStripe />
              <li><strong style={{ color: '#222' }}>Hostinger International Ltd. (correo electrónico):</strong> envío de los emails transaccionales de la plataforma (avisos de reservas, mensajes, recordatorios) desde servidores en la Unión Europea.</li>
              <li><strong style={{ color: '#222' }}>SoundCloud (Concurso DJ XPEAK Madrid):</strong> las sesiones del concurso se escuchan con el reproductor incrustado de SoundCloud, que solo se carga cuando pulsas «Escuchar». Al cargarse, SoundCloud puede tratar datos técnicos de tu conexión y usar cookies según su propia política de privacidad.</li>
              <li><strong style={{ color: '#222' }}>Autoridades:</strong> Solo en caso de requerimiento legal administrativo o judicial conforme a la legislación española aplicable.</li>
            </ul>
            <p className="mt-2" style={{ color: '#222' }}>Para más información sobre las garantías de transferencia internacional puedes contactar con nosotros en info@xpeak.site (RGPD arts. 44-49).</p>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2" style={{ color: '#8B6A00' }}>7. Tus Derechos</h2>
            <p className="mb-3">Conforme al RGPD (UE) 2016/679 y la LOPDGDD (LO 3/2018) tienes los siguientes derechos:</p>
            <ul className="list-disc pl-5 space-y-1.5" style={{ color: '#222' }}>
              <li><strong style={{ color: '#222' }}>Acceso (Art. 15)</strong>: solicitar confirmación de si tratamos tus datos y obtener una copia.</li>
              <li><strong style={{ color: '#222' }}>Rectificación (Art. 16)</strong>: corregir datos inexactos o incompletos.</li>
              <li><strong style={{ color: '#222' }}>Supresión (Art. 17)</strong>: solicitar el borrado de tus datos cuando ya no sean necesarios o retires el consentimiento. En la plataforma puedes ejercerlo desde <em>Ajustes → Eliminar cuenta</em>.</li>
              <li><strong style={{ color: '#222' }}>Portabilidad (Art. 20)</strong>: recibir tus datos en formato estructurado (JSON/CSV) desde <em>Ajustes → Exportar datos</em>.</li>
              <li><strong style={{ color: '#222' }}>Olvido (Art. 94 LOPDGDD)</strong>: pedir que borremos lo que tú publicaste en XPEAK, sin dar motivos, y los datos tuyos que otra persona haya publicado si son inexactos, excesivos o ya no vienen a cuento. Si los publicaste siendo menor de edad, los borramos sin más.</li>
              <li><strong style={{ color: '#222' }}>Limitación del tratamiento (Art. 18)</strong>: solicitar que suspendamos el tratamiento mientras se resuelve una impugnación.</li>
              <li><strong style={{ color: '#222' }}>Oposición (Art. 21)</strong>: oponerte al tratamiento basado en interés legítimo, incluyendo elaboración de perfiles con fines de marketing directo.</li>
            </ul>
            <p className="text-sm mt-3" style={{ color: '#222' }}>Para ejercer cualquiera de estos derechos envía un correo a <span style={{ color: '#8B6A00' }}>info@xpeak.site</span> con una copia de tu DNI o documento equivalente. Responderemos en el plazo máximo de <strong>30 días naturales</strong> (RGPD Art. 12.3).</p>
          </section>

          <section>
            <h2 className="text-base font-bold mb-2" style={{ color: '#8B6A00' }}>8. Reclamaciones ante la Autoridad de Control</h2>
            <p className="text-sm" style={{ color: '#222' }}>
              Si consideras que el tratamiento de tus datos infringe la normativa de protección de datos, tienes derecho a presentar una reclamación ante la <strong style={{ color: '#222' }}>Agencia Española de Protección de Datos (AEPD)</strong>, sin perjuicio de cualquier otro recurso administrativo o acción judicial.
            </p>
            <p className="text-sm mt-2">
              <span style={{ color: '#8B6A00' }}>www.aepd.es</span> · C/ Jorge Juan, 6 · 28001 Madrid · Tel. 901 100 099
            </p>
          </section>
        </div>
      </div>

      <LegalFooter />
    </div>
  );
};

export default Privacidad;
