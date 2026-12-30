import { Helmet } from 'react-helmet-async';
import PreciosOficio from '@/components/PreciosOficio';
import { respuestaMaquillaje } from '@/data/preciosOficios';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogScrollCTA from '@/components/BlogScrollCTA';
import BlogInlineCTA from '@/components/BlogInlineCTA';
import BlogEmailCapture from '@/components/BlogEmailCapture';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';
import DJResourcesAffiliate from '@/components/DJResourcesAffiliate';

const article = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: 'Maquillaje nupcial: precios y cómo elegir tu maquilladora en España (2027)',
  description: 'El maquillaje de novia cuesta de 65 a 145 € en la mitad de los 27 salones consultados. La prueba va aparte: de 40 a 120 €. Qué incluye y cómo elegir.',
  datePublished: '2026-05-03',
  dateModified: '2026-12-27',
  author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' },
  publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es', logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' } },
  image: 'https://xpeak.es/og-image.jpg',
  url: 'https://xpeak.es/blog/maquillaje-nupcial-precio-guia',
};

const faqStructured = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    { '@type': 'Question', name: '¿Cuánto cuesta el maquillaje de novia en España?', acceptedAnswer: { '@type': 'Answer', text: respuestaMaquillaje } },
    { '@type': 'Question', name: '¿Qué incluye el servicio de maquillaje nupcial?', acceptedAnswer: { '@type': 'Answer', text: 'Normalmente incluye una prueba previa (1-2 semanas antes), el maquillaje del día de la boda y en muchos casos el peinado o al menos una recomendación de estilista. Algunas maquilladoras incluyen kit de retoques.' } },
    { '@type': 'Question', name: '¿Cuándo reservar la maquilladora de boda?', acceptedAnswer: { '@type': 'Answer', text: 'Idealmente con 6-12 meses de antelación, especialmente para fechas de primavera y otoño (temporada alta). Las maquilladoras más solicitadas pueden tener agenda llena hasta 1 año vista.' } },
    { '@type': 'Question', name: '¿Hay descuento si contratan maquillaje para damas de honor?', acceptedAnswer: { '@type': 'Answer', text: 'Muchas maquilladoras hacen precio de grupo. Pídelo con el número exacto de personas y pregunta si vendrá sola o con ayudante, porque eso cambia la hora a la que hay que empezar.' } },
  ],
};

const breadcrumb = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' },
    { '@type': 'ListItem', position: 3, name: 'Maquillaje nupcial precios', item: 'https://xpeak.es/blog/maquillaje-nupcial-precio-guia' },
  ],
};

const CHECKLIST = [
  { titulo: 'Prueba obligatoria', desc: 'Nunca contrates sin hacer prueba previa. La prueba no es solo ver el resultado, es testear si el maquillaje dura 10-12 horas.' },
  { titulo: 'Portfolio real', desc: 'Pide fotos de bodas anteriores, no solo sesiones de estudio. La iluminación, sudor y emoción del día son diferentes.' },
  { titulo: 'Formación en maquillaje nupcial', desc: 'Busca maquilladoras con formación específica en novias, no solo maquillaje artístico o de editorial.' },
  { titulo: 'Productos profesionales', desc: 'Pregunta qué marcas usa. Makeup Forever, MAC Pro, Charlotte Tilbury o Armani Beauty son referencias. Evita quien use droguería.' },
  { titulo: 'Contrato y señal', desc: 'Exige contrato con fecha, hora, servicios incluidos y política de cancelación. Pregunta de cuánto es la señal y si la devuelven.' },
  { titulo: 'Timing del día', desc: 'Calcula cuánto tiempo necesita. Una novia con damas de honor necesita un plan horario riguroso para no llegar tarde a la ceremonia.' },
];

export default function BlogMaquillajeBoda() {
  return (
    <>
      <Helmet>
        <title>Maquillaje de novia: precio en 27 salones (2027) | XPEAK</title>
        <meta name="description" content="El maquillaje de novia cuesta de 65 a 145 € en la mitad de los 27 salones consultados. La prueba va aparte: de 40 a 120 €. Qué incluye y cómo elegir." />
        <link rel="canonical" href="https://xpeak.es/blog/maquillaje-nupcial-precio-guia" />
        <meta property="og:title" content="Maquillaje de novia: precio en 27 salones (2027)" />
        <meta property="og:description" content="El maquillaje de novia cuesta de 65 a 145 € en la mitad de los 27 salones consultados, sin la prueba." />
        <meta property="og:url" content="https://xpeak.es/blog/maquillaje-nupcial-precio-guia" />
        <meta property="og:type" content="article" />
        <meta property="og:image" content="https://xpeak.es/og-image.jpg" />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Maquillaje de novia: precio en 27 salones (2027)" />
        <meta name="twitter:description" content="El maquillaje de novia cuesta de 65 a 145 € en la mitad de los 27 salones consultados, sin la prueba." />
        <meta name="twitter:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(article)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>

      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#DB2777' }}>XPEAK</a>
          <div className="flex items-center gap-3">
            <a href="/blog" className="text-xs font-bold hidden sm:block" style={{ color: '#3d3d4e' }}>Blog</a>
            <a href="/auth?mode=register" className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105"
              style={{ background: 'linear-gradient(90deg,#DB2777,#B8941E)', color: '#000' }}>
              Unirse
            </a>
          </div>
        </nav>

        <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-20">
          <a href="/blog" className="inline-flex items-center gap-1 text-xs mb-6 transition-opacity hover:opacity-70" style={{ color: '#3d3d4e' }}>
            ← Todos los artículos
          </a>

          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#DB2777' }}>Maquillaje · XPEAK Blog</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mb-4">
              Maquillaje nupcial: precios y cómo elegir tu maquilladora en España (2027)
            </h1>
            <p className="text-base leading-relaxed" style={{ color: '#3d3d4e' }}>
              El maquillaje de boda es uno de los detalles más recordados en las fotos. Guía completa de precios, qué incluye y cómo no equivocarte en la elección.
            </p>
            <time className="text-xs mt-3 block" style={{ color: '#666' }}>27 diciembre 2026</time>
          </div>

          <div className="space-y-10">
            <section>
              <h2 className="text-lg font-black mb-4">Cuánto cuesta el maquillaje de novia</h2>
              <PreciosOficio oficio="maquillaje" />
            </section>

            <BlogInlineCTA role="makeup" articlePath="/blog/maquillaje-nupcial-precio-guia" />

            <section>
              <h2 className="text-lg font-black mb-2">¿Y en tu ciudad?</h2>
              <p className="text-base leading-relaxed" style={{ color: '#222' }}>Solo en Madrid hay bastantes salones con precio publicado para dar una cifra propia, y la tienes en <a href="/blog/maquillaje-eventos-madrid" className="font-bold underline" style={{ color: '#DB2777' }}>la guía de Madrid</a>. En el resto, pide presupuesto a dos o tres con la misma fecha y el mismo lugar.</p>
            </section>

            <section>
              <h2 className="text-lg font-black mb-2">¿Qué determina el precio de una maquilladora de novias?</h2>
              <p className="text-base leading-relaxed mb-4" style={{ color: '#222' }}>
                Lo que más pesa es la experiencia en bodas: un día de novia no perdona fallos. Después, esto:
              </p>
              <ul className="space-y-2 text-sm" style={{ color: '#222' }}>
                <li className="flex items-start gap-2"><span style={{ color: '#DB2777' }}>→</span><span><strong>Ciudad:</strong> si tiene que ir a una finca, cuenta el viaje y la hora a la que madruga.</span></li>
                <li className="flex items-start gap-2"><span style={{ color: '#DB2777' }}>→</span><span><strong>Temporada:</strong> de abril a junio y en septiembre y octubre hay más bodas y menos huecos.</span></li>
                <li className="flex items-start gap-2"><span style={{ color: '#DB2777' }}>→</span><span><strong>Número de personas:</strong> Más personas = precio por persona más bajo, pero la maquilladora puede necesitar asistentes.</span></li>
                <li className="flex items-start gap-2"><span style={{ color: '#DB2777' }}>→</span><span><strong>Airbrush vs. convencional:</strong> el aerógrafo aguanta más, y suele cobrarse aparte.</span></li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-black mb-4">6 cosas que debes comprobar antes de contratar</h2>
              <div className="space-y-3">
                {CHECKLIST.map((item, i) => (
                  <div key={item.titulo} className="flex gap-3 p-4 rounded-xl" style={{ background: 'rgba(0,0,0,0.025)', border: '1px solid rgba(0,0,0,0.05)' }}>
                    <span className="text-xs font-black mt-0.5 shrink-0 w-5 h-5 rounded-full flex items-center justify-center" style={{ background: 'rgba(219,39,119,0.15)', color: '#DB2777' }}>{i + 1}</span>
                    <div>
                      <p className="text-xs font-bold mb-1">{item.titulo}</p>
                      <p className="text-sm leading-relaxed" style={{ color: '#3d3d4e' }}>{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section>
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

            
            <section className="mt-8">
              <h2 className="text-base font-black mb-3" style={{ color: '#111' }}>Artículos relacionados</h2>
              <div className="space-y-2">
                {[
                  { href: '/blog/profesionales-bodas', cat: 'Hub Bodas', title: 'Profesionales para bodas: guía completa 2027' },
                  { href: '/blog/maquilladora-para-eventos-precio', cat: 'Maquillaje', title: 'Maquilladora para eventos: precios 2027' },
                  { href: '/blog/fotografo-boda', cat: 'Bodas', title: 'Contratar fotógrafo de bodas: guía y precios' },
                  { href: '/blog/cuanto-cuesta-una-boda-en-espana', cat: 'Bodas', title: 'Cuánto cuesta una boda en España 2027' },
                  { href: '/blog/personal-de-imagen-ferias-y-congresos', cat: 'Imagen', title: 'Personal de imagen para ferias y congresos' },
                ].map(link => (
                  <a key={link.href} href={link.href} className="flex items-center gap-3 p-3 rounded-xl transition-all hover:opacity-80" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.06)', textDecoration: 'none' }}>
                    <span className="text-[0.75rem] font-bold uppercase tracking-widest px-2 py-0.5 rounded shrink-0" style={{ background: 'rgba(219,39,119,0.1)', color: '#DB2777', border: '1px solid rgba(219,39,119,0.15)' }}>{link.cat}</span>
                    <span className="text-xs font-medium" style={{ color: '#222' }}>{link.title}</span>
                  </a>
                ))}
              </div>
            </section>
            <div className="p-6 rounded-2xl text-center" style={{ background: 'rgba(219,39,119,0.04)', border: '1px solid rgba(219,39,119,0.12)' }}>
              <p className="text-sm font-black mb-2">¿Buscas maquilladora verificada para tu evento?</p>
              <p className="text-xs mb-4" style={{ color: '#3d3d4e' }}>En XPEAK puedes contratar maquilladoras profesionales con portfolio verificado.</p>
              <a href="/contratar-maquillaje" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all hover:scale-105"
                style={{ background: 'linear-gradient(90deg,#DB2777,#B8941E)', color: '#000' }}>
                Ver maquilladoras en XPEAK →
              </a>
            </div>
          </div>
                  <BlogEmailCapture variant="presupuestos" intent="contratar-makeup" articlePath="/blog/maquillaje-nupcial-precio-guia" />
</main>
      <DJResourcesAffiliate role="maquillaje" />
      <BlogAuthor />
      <BlogShare />
        <BlogRelatedPosts currentSlug='/blog/maquillaje-nupcial-precio-guia' tag='Maquillaje' />
        <FooterPublic />
        <BlogScrollCTA role="makeup" storageKey="xpeak_scrollcta_maquillaje_boda" articlePath="/blog/maquillaje-nupcial-precio-guia" />
      </div>
    </>
  );
}
