import { Helmet } from 'react-helmet-async';
import CtaProfesional from '@/components/CtaProfesional';
import { Camera, Headphones, UtensilsCrossed, Users } from 'lucide-react';
import PreciosDj from '@/components/PreciosDj';
import { EN_VIVO, rangoDiscoMovil, STAFF } from '@/data/preciosDjFuentes';
import { rangoHoras } from '@/data/tarifasDj';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';
import BlogScrollCTA from '@/components/BlogScrollCTA';

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "Checklist para organizar un evento en una sala: todo lo que necesitas contratar",
  "description": "Lista completa con todos los proveedores y pasos para organizar un evento en sala. DJ, camareros, catering, seguridad y más.",
  "author": { "@type": "Person", "name": "Daniel" },
  "publisher": { "@type": "Organization", "name": "XPEAK", "url": "https://xpeak.es" },
  "datePublished": "2026-06-10",
  "dateModified": "2026-12-27",
  "url": "https://xpeak.es/blog/checklist-organizar-evento-sala"
};

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    { "@type": "Question", "name": "¿Qué proveedores necesito para organizar un evento en sala?", "acceptedAnswer": { "@type": "Answer", "text": "Los proveedores esenciales son: DJ o grupo musical, camareros y bartenders, seguridad, técnico de sonido, fotógrafo/videógrafo y, si el local no tiene cocina, catering o barra de cócteles. Para eventos corporativos añade azafatas y producción audiovisual." } },
    { "@type": "Question", "name": "¿Con cuánta antelación hay que contratar los proveedores para un evento?", "acceptedAnswer": { "@type": "Answer", "text": "DJ y catering: 1-3 meses de antelación para fechas populares. Camareros: pueden contratarse con 1-2 semanas. Con Flash Booking de XPEAK puedes avisar al momento a los profesionales de tu zona." } },
    { "@type": "Question", "name": "¿Cuánto cuesta organizar un evento en sala completo?", "acceptedAnswer": { "@type": "Answer", "text": `Depende de lo que incluya la sala. La música: solo el DJ, 4 horas salen por ${rangoHoras(4)}, según las tarifas que publican los DJs de XPEAK. El personal de sala cobra ${STAFF.rango} la hora. Pide a la sala el precio con sonido, barra, limpieza y seguridad.` } },
  ]
};

export default function BlogChecklistEventoSala() {
  return (
    <>
      <Helmet>
        <title>Checklist para Organizar un Evento en Sala: Guía Completa 2027 | XPEAK</title>
        <meta name="description" content="Checklist para organizar un evento en una sala: a quién contratar, con cuánto tiempo, qué preguntar a la sala y cuánto cuestan el DJ y el personal." />
        <link rel="canonical" href="https://xpeak.es/blog/checklist-organizar-evento-sala" />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
        <script type="application/ld+json">{JSON.stringify(faqLd)}</script>
      </Helmet>
      <div style={{ background: '#ffffff', color: '#111', minHeight: '100vh' }}>
        <div className="max-w-5xl mx-auto px-4 py-12">
          <a href="/blog" style={{ color: '#6D28D9', fontSize: '0.8rem', fontWeight: 700 }}>← Blog XPEAK</a>
          <article className="mt-6">
            <span style={{ background: 'rgba(109,40,217,0.1)', color: '#6D28D9', border: '1px solid rgba(109,40,217,0.2)', borderRadius: 6, padding: '3px 10px', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>Organización · Checklist</span>
            <h1 className="text-3xl font-black mt-4 mb-4 leading-tight">Checklist para organizar un evento en sala: todo lo que necesitas contratar</h1>
            <p style={{ color: '#444', fontSize: '0.85rem' }}>Por Daniel · XPEAK · 27 diciembre 2026</p>

            <p className="mt-6 mb-4" style={{ color: '#222', lineHeight: 1.8 }}>
              Organizar un evento en sala implica coordinar muchos proveedores a la vez. Si se te olvida uno, puede arruinar la noche. Esta guía te da el checklist completo con todos los profesionales que necesitas contratar, en qué orden y con cuánta antelación.
            </p>

            <h2 className="text-xl font-black mt-8 mb-3">Checklist de proveedores por categoría</h2>

            {[
              {
                icon: Headphones, cat: 'Música y entretenimiento',
                items: [
                  { nombre: 'DJ principal', antelacion: '1-3 meses', link: '/contratar-dj' },
                  { nombre: 'DJ de apertura / soporte', antelacion: '2-4 semanas', link: '/contratar-dj' },
                  { nombre: 'Artista en vivo (saxo, percusión)', antelacion: '1-2 meses', link: '/contratar-dj' },
                  { nombre: 'Técnico de sonido', antelacion: '1-2 semanas', link: '/contratar-staff' },
                ]
              },
              {
                icon: UtensilsCrossed, cat: 'Servicio y hostelería',
                items: [
                  { nombre: 'Camareros de barra', antelacion: '1-2 semanas', link: '/contratar-camareros' },
                  { nombre: 'Bartenders / Coctelería', antelacion: '1-2 semanas', link: '/contratar-camareros' },
                  { nombre: 'Catering / finger food', antelacion: '3-4 semanas', link: '/contratar-catering' },
                  { nombre: 'Jefe de sala / Coordinador', antelacion: '1-2 semanas', link: '/contratar-camareros' },
                ]
              },
              {
                icon: Camera, cat: 'Imagen y contenido',
                items: [
                  { nombre: 'Fotógrafo de evento', antelacion: '2-4 semanas', link: '/contratar-fotografo' },
                  { nombre: 'Videógrafo / Reels', antelacion: '2-4 semanas', link: '/contratar-fotografo' },
                ]
              },
              {
                icon: Users, cat: 'Personal de apoyo',
                items: [
                  { nombre: 'Relaciones públicas / RRPP', antelacion: '1-2 semanas', link: '/contratar-promotores' },
                  { nombre: 'Azafatas / Control de lista', antelacion: '1-2 semanas', link: '/contratar-staff' },
                  { nombre: 'Seguridad / Control de acceso', antelacion: '1-2 semanas', link: '/contratar-staff' },
                ]
              },
            ].map(section => (
              <div key={section.cat} className="mb-6">
                <h3 className="flex items-center gap-2 text-base font-black mb-3"><section.icon size={18} style={{ color: '#6D28D9' }} />{section.cat}</h3>
                <div className="overflow-x-auto">
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #777' }}>
                        <th style={{ textAlign: 'left', padding: '8px 0', color: '#333', fontWeight: 600 }}>Proveedor</th>
                        <th style={{ textAlign: 'left', padding: '8px 0', color: '#333', fontWeight: 600 }}>Antelación</th>
                      </tr>
                    </thead>
                    <tbody>
                      {section.items.map(item => (
                        <tr key={item.nombre} style={{ borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                          <td style={{ padding: '10px 0' }}>
                            <a href={item.link} style={{ color: '#6D28D9', fontWeight: 700 }}>{item.nombre}</a>
                          </td>
                          <td style={{ padding: '10px 0', color: '#333' }}>{item.antelacion}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}

            <h2 className="text-xl font-black mt-8 mb-3">Orden recomendado de contratación</h2>
            <ol style={{ color: '#222', lineHeight: 2, paddingLeft: '1.2rem' }}>
              <li><strong style={{ color: '#6D28D9' }}>3-6 meses antes:</strong> DJ principal y fotógrafo (los más demandados).</li>
              <li><strong style={{ color: '#6D28D9' }}>1-3 meses antes:</strong> Catering, producción audiovisual, artista en vivo.</li>
              <li><strong style={{ color: '#6D28D9' }}>2-4 semanas antes:</strong> Camareros, bartenders, seguridad, RRPP.</li>
              <li><strong style={{ color: '#6D28D9' }}>Última hora:</strong> Usa <a href="/contratar-dj" style={{ color: '#6D28D9' }}>Flash Booking</a>: aviso al momento a los profesionales de la zona.</li>
            </ol>

            <h2 className="text-xl font-black mt-8 mb-3">Cuánto cuesta la música y el servicio</h2>
            <PreciosDj
              filas={[
                { que: 'Solo el DJ, 4 horas', precio: rangoHoras(4) },
                { que: 'Solo el DJ, 6 horas', precio: rangoHoras(6) },
                { que: 'Disco móvil, el DJ con su equipo, 6 horas', precio: rangoDiscoMovil(6) },
                { que: 'Solista en directo', precio: EN_VIVO.solista },
                { que: 'Camarero o personal de sala, por hora', precio: STAFF.rango },
              ]}
              fuentes={['xpeak', 'disco', 'vivo', 'staff']}
            />
            <p className="mt-4" style={{ color: '#222', lineHeight: 1.8 }}>Pregunta a la sala qué incluye el alquiler: sonido, luces, barra, limpieza y seguridad. Ahí es donde más cambian los presupuestos.</p>

            <h2 className="text-xl font-black mt-8 mb-3">Preguntas frecuentes</h2>
            {[
              { q: '¿Qué proveedores necesito para organizar un evento en sala?', a: 'Los esenciales son DJ o música en vivo, camareros y bartenders, seguridad, técnico de sonido y fotógrafo. Para eventos corporativos añade azafatas y producción audiovisual.' },
              { q: '¿Con cuánta antelación hay que contratar los proveedores?', a: 'DJ y catering con 1-3 meses de antelación para fechas populares. Camareros y seguridad con 1-2 semanas. Con Flash Booking de XPEAK puedes avisar al momento a los profesionales de tu zona.' },
              { q: '¿Cuánto cuesta organizar un evento en sala completo?', a: `Depende de lo que incluya la sala. La música: solo el DJ, 4 horas salen por ${rangoHoras(4)}, según las tarifas que publican los DJs de XPEAK. El personal de sala cobra ${STAFF.rango} la hora. Pide a la sala el precio con sonido, barra, limpieza y seguridad.` },
            ].map(({ q, a }) => (
              <div key={q} className="mb-4 p-4 rounded-xl" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.08)' }}>
                <p className="font-black mb-2">{q}</p>
                <p style={{ color: '#333', fontSize: '0.9rem', lineHeight: 1.7 }}>{a}</p>
              </div>
            ))}

            <div className="mt-8 p-5 rounded-2xl text-center" style={{ background: 'rgba(109,40,217,0.06)', border: '1px solid rgba(109,40,217,0.2)' }}>
              <p className="font-black text-lg mb-2">¿Necesitas contratar proveedores para tu evento?</p>
              <p style={{ color: '#444', fontSize: '0.9rem', marginBottom: '1rem' }}>En XPEAK encuentras DJ, camareros, catering y más, con contrato digital opcional y Flash Booking para urgencias.</p>
              <a href="/auth?mode=register&role=empresario" className="inline-block px-6 py-3 rounded-xl font-black text-sm transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#6D28D9,#B8941E)', color: '#000' }}>Publicar oferta →</a>
            </div>

            <BlogAuthor />
            <BlogShare />
          </article>
        </div>
        <div className="max-w-5xl mx-auto px-4"><BlogRelatedPosts currentSlug='/blog/checklist-organizar-evento-sala' tag='Eventos' /></div>
        <CtaProfesional slug="" origen="blog" />
        <FooterPublic />
        <BlogScrollCTA role="empresario" storageKey="xpeak_scrollcta_checklist_sala" articlePath="/blog/checklist-organizar-evento-sala" />
      </div>
    </>
  );
}
