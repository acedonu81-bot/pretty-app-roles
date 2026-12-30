import { Helmet } from 'react-helmet-async';
import CtaProfesional from '@/components/CtaProfesional';
import { Camera, Headphones, UtensilsCrossed, Wine } from 'lucide-react';
import PreciosDj from '@/components/PreciosDj';
import { rangoDiscoMovil, soloDjTexto, STAFF } from '@/data/preciosDjFuentes';
import { rangoHoras } from '@/data/tarifasDj';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';
import BlogScrollCTA from '@/components/BlogScrollCTA';

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "Cómo organizar una fiesta privada en una villa de Ibiza: permisos, ruido y proveedores",
  "description": "Cómo organizar una fiesta en una villa de Ibiza: qué preguntar al dueño y al ayuntamiento por el ruido, a quién contratar y cuánto cuesta la música.",
  "author": { "@type": "Person", "name": "Daniel" },
  "publisher": { "@type": "Organization", "name": "XPEAK", "url": "https://xpeak.es" },
  "datePublished": "2026-06-10",
  "dateModified": "2026-12-27",
  "url": "https://xpeak.es/blog/fiesta-privada-villa-ibiza"
};

const faqStructured = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    { '@type': 'Question', name: '¿Cuál es la normativa de ruido para una fiesta privada en villa en Ibiza?', acceptedAnswer: { '@type': 'Answer', text: 'La pone cada ayuntamiento, y en Ibiza se vigila. Por la noche es mucho más estricta que por el día. Pregunta en el ayuntamiento de la villa qué límite hay y hasta qué hora, y al dueño si permite fiestas. Si va a durar, mete la música dentro.' } },
    { '@type': 'Question', name: '¿Cuánto cuesta organizar una fiesta en una villa de Ibiza?', acceptedAnswer: { '@type': 'Answer', text: `Depende de la villa, la comida y la fecha. ${soloDjTexto(4)}. El personal de sala cobra ${STAFF.rango} la hora, según los ${STAFF.n} que publican tarifa en XPEAK. En julio y agosto pide precio con tiempo, porque la isla está llena.` } },
    { '@type': 'Question', name: '¿Qué proveedores necesito para una fiesta en villa?', acceptedAnswer: { '@type': 'Answer', text: 'Un DJ, alguien que sirva, comida o una barra de cócteles y, si quieres recuerdo, un fotógrafo. Pregunta a todos si el desplazamiento por la isla va incluido.' } },
  ],
};

export default function BlogFiestaVillaIbiza() {
  return (
    <>
      <Helmet>
        <title>Fiesta Privada en Villa de Ibiza: Permisos, DJ y Proveedores 2027 | XPEAK</title>
        <meta name="description" content="Cómo organizar una fiesta en una villa de Ibiza: qué preguntar al dueño y al ayuntamiento por el ruido, a quién contratar y cuánto cuesta la música." />
        <link rel="canonical" href="https://xpeak.es/blog/fiesta-privada-villa-ibiza" />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
      </Helmet>
      <div style={{ background: '#ffffff', color: '#111', minHeight: '100vh' }}>
        <div className="max-w-5xl mx-auto px-4 py-12">
          <a href="/blog" style={{ color: '#8B6A00', fontSize: '0.8rem', fontWeight: 700 }}>← Blog XPEAK</a>
          <article className="mt-6">
            <span style={{ background: 'rgba(212,175,55,0.1)', color: '#8B6A00', border: '1px solid rgba(212,175,55,0.2)', borderRadius: 6, padding: '3px 10px', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>Ibiza · Fiestas Privadas</span>
            <h1 className="text-3xl font-black mt-4 mb-4 leading-tight">Cómo organizar una fiesta privada en una villa de Ibiza: permisos, ruido y proveedores</h1>
            <p style={{ color: '#444', fontSize: '0.85rem' }}>Por Daniel · XPEAK · 27 diciembre 2026</p>

            <p className="mt-6 mb-4" style={{ color: '#222', lineHeight: 1.8 }}>
              Lo que más fiestas estropea en una villa no es la música: es el ruido, los vecinos y no haber preguntado al dueño. Empieza por ahí.
            </p>

            <h2 className="text-xl font-black mt-8 mb-3">Normativa de ruido en Ibiza para fiestas privadas</h2>
            <p style={{ color: '#222', lineHeight: 1.8, marginBottom: '1rem' }}>
              La norma la pone cada ayuntamiento, y no todas las villas permiten fiestas. Antes de pagar nada, haz tres cosas:
            </p>
            <ul style={{ color: '#222', lineHeight: 1.8, paddingLeft: '1.2rem', marginBottom: '1.5rem', listStyle: 'disc' }}>
              <li><strong style={{ color: '#111' }}>Pregunta al dueño</strong> si se puede hacer una fiesta y que te lo ponga por escrito.</li>
              <li><strong style={{ color: '#111' }}>Llama al ayuntamiento</strong> de la villa: qué límite de ruido hay y hasta qué hora se puede poner música fuera.</li>
              <li><strong style={{ color: '#111' }}>Piensa en la noche.</strong> De madrugada, la música dentro y con las puertas cerradas.</li>
            </ul>

            <h2 className="text-xl font-black mt-8 mb-3">Proveedores que necesitas para tu fiesta en villa</h2>
            {[
              { icon: Headphones, title: 'DJ villa Ibiza', desc: 'Que haya pinchado en fiestas privadas, no solo en discotecas. En una villa hay menos gente y se nota más si no conecta.', link: '/contratar-dj/ibiza' },
              { icon: UtensilsCrossed, title: 'Camareros Ibiza', desc: 'Si sois más de una mesa, contrata a alguien que sirva y recoja. Si no, te pasas la fiesta en la cocina.', link: '/contratar-camareros/ibiza' },
              { icon: Wine, title: 'Catering villa Ibiza', desc: 'Picoteo, cena o barra de cócteles. Pregunta si traen su cocina, su vajilla y su hielo.', link: '/contratar-catering/ibiza' },
              { icon: Camera, title: 'Fotógrafo / videógrafo', desc: 'Dile antes si alguien no quiere salir en las fotos y dónde se pueden publicar.', link: '/contratar-fotografo/ibiza' },
            ].map(p => (
              <div key={p.title} className="flex gap-3 mb-4 p-4 rounded-xl" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.07)' }}>
                <p.icon size={20} style={{ color: '#8B6A00', flexShrink: 0, marginTop: 3 }} />
                <div>
                  <p className="font-black"><a href={p.link} style={{ color: '#8B6A00' }}>{p.title}</a></p>
                  <p style={{ color: '#333', fontSize: '0.88rem', lineHeight: 1.7, marginTop: 4 }}>{p.desc}</p>
                </div>
              </div>
            ))}

            <h2 className="text-xl font-black mt-8 mb-3">Cuánto cuesta la música y el servicio</h2>
            <PreciosDj
              filas={[
                { que: 'Solo el DJ, 4 horas', precio: rangoHoras(4) },
                { que: 'Solo el DJ, 6 horas', precio: rangoHoras(6) },
                { que: 'Disco móvil, el DJ con su equipo, 6 horas', precio: rangoDiscoMovil(6) },
                { que: 'Camarero o personal de sala, por hora', precio: STAFF.rango },
              ]}
              fuentes={['xpeak', 'disco', 'staff', 'ibiza']}
            />
            <p className="mt-4" style={{ color: '#222', lineHeight: 1.8 }}>Son tarifas de toda España. En Ibiza, un DJ local cobra rara vez más de 300 € por sesión en una sala, según la asociación DIPEF, pero en verano y en una fiesta privada pide siempre el precio cerrado, con el viaje incluido.</p>

            <section className="mt-8">
              <h2 className="text-lg font-black mb-4">Preguntas frecuentes</h2>
              <div className="space-y-4">
                {faqStructured.mainEntity.map(f => (
                  <div key={f.name} className="p-5 rounded-xl" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)' }}>
                    <h3 className="text-sm font-bold mb-2">{f.name}</h3>
                    <p className="text-sm leading-relaxed" style={{ color: '#222' }}>{f.acceptedAnswer.text}</p>
                  </div>
                ))}
              </div>
            </section>

            <div className="mt-8 p-5 rounded-2xl text-center" style={{ background: 'rgba(212,175,55,0.06)', border: '1px solid rgba(212,175,55,0.2)' }}>
              <p className="font-black text-lg mb-2">Contrata DJ, camareros y catering para tu villa en Ibiza</p>
              <p style={{ color: '#444', fontSize: '0.9rem', marginBottom: '1rem' }}>Mira perfiles y escríbeles con tu fecha, también si es para pronto.</p>
              <a href="/contratar-dj/ibiza" className="inline-block px-6 py-3 rounded-xl font-black text-sm transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>Ver DJs en Ibiza →</a>
            </div>

            <BlogAuthor />
            <BlogShare />
          </article>
        </div>
        <div className="max-w-5xl mx-auto px-4"><BlogRelatedPosts currentSlug='/blog/fiesta-privada-villa-ibiza' tag='DJ' /></div>
        <CtaProfesional slug="dj" origen="blog" />
        <FooterPublic />
        <BlogScrollCTA role="empresario" storageKey="xpeak_scrollcta_villa_ibiza" articlePath="/blog/fiesta-privada-villa-ibiza" />
      </div>
    </>
  );
}
