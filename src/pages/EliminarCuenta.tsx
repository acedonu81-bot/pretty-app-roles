import { isNative } from '@/lib/capacitor';
import { Helmet } from 'react-helmet-async';
import FooterPublic from '@/components/FooterPublic';

export default function EliminarCuenta() {
  return (
    <>
      <Helmet>
        <title>Eliminar cuenta | XPEAK</title>
        <meta name="description" content="Cómo solicitar la eliminación de tu cuenta y datos en XPEAK." />
        <link rel="canonical" href="https://xpeak.es/eliminar-cuenta" />
      </Helmet>

      <div className="min-h-screen" style={{ background: '#FFFFFF', color: '#111' }}>
        <div className="max-w-2xl mx-auto px-4 py-16">
          <h1 className="text-3xl font-black mb-6">Eliminación de cuenta y datos</h1>

          <p className="text-neutral-700 mb-8">
            En XPEAK respetamos tu derecho a controlar tus datos personales. Puedes solicitar la eliminación completa de tu cuenta y todos los datos asociados siguiendo los pasos indicados a continuación.
          </p>

          <div className="space-y-8">
            <section>
              <h2 className="text-xl font-bold mb-3" style={{ color: '#8B6A00' }}>Opción 1: Desde la app (recomendado)</h2>
              <ol className="list-decimal list-inside space-y-2 text-neutral-700">
                <li>Inicia sesión en XPEAK</li>
                <li>Ve a tu perfil → Ajustes</li>
                <li>Desplázate hasta "Zona de peligro"</li>
                <li>{isNative ? 'Escribe BORRAR y pulsa "Borrar mi cuenta para siempre"' : 'Pide el código por correo, escríbelo y pulsa "Eliminar cuenta definitivamente"'}</li>
              </ol>
              <p className="text-neutral-600 text-sm mt-3">Tu cuenta y todos tus datos se eliminarán de forma permanente e inmediata.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold mb-3" style={{ color: '#8B6A00' }}>Opción 2: Por email</h2>
              <p className="text-neutral-700 mb-3">Envía un email a <a href="mailto:info@xpeak.site" className="underline" style={{ color: '#8B6A00' }}>info@xpeak.site</a> con el asunto <strong>"Solicitud eliminación de cuenta"</strong> e indica:</p>
              <ul className="list-disc list-inside space-y-1 text-neutral-700">
                <li>El email con el que estás registrado en XPEAK</li>
                <li>Si quieres eliminar solo algunos datos o la cuenta completa</li>
              </ul>
              <p className="text-neutral-600 text-sm mt-3">Procesamos las solicitudes en un plazo máximo de 30 días hábiles.</p>
            </section>

            <section>
              <h2 className="text-xl font-bold mb-3" style={{ color: '#8B6A00' }}>Datos que se eliminan</h2>
              <ul className="list-disc list-inside space-y-1 text-neutral-700">
                <li>Perfil público (nombre, foto, descripción, especialidad)</li>
                <li>Historial de mensajes y conversaciones</li>
                <li>Solicitudes de booking enviadas o recibidas</li>
                <li>Contratos generados</li>
                <li>Datos de registro (email, contraseña)</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold mb-3" style={{ color: '#8B6A00' }}>Datos que se conservan</h2>
              <p className="text-neutral-700">Por obligación legal, conservamos durante 5 años los registros de facturación y contratos firmados electrónicamente, conforme a la legislación española vigente.</p>
            </section>
          </div>

          <div className="mt-12 p-4 rounded-xl border border-black/10 text-sm text-neutral-600">
            Para cualquier consulta sobre privacidad o protección de datos, contacta con nosotros en{' '}
            <a href="mailto:info@xpeak.site" style={{ color: '#8B6A00' }}>info@xpeak.site</a>
          </div>
        </div>
        <FooterPublic />
      </div>
    </>
  );
}
