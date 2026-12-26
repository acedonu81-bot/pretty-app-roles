import { Helmet } from 'react-helmet-async';
import { Home, Star } from 'lucide-react';
import PreciosDj from '@/components/PreciosDj';
import { CONVENIO_DJ } from '@/data/preciosDjFuentes';
import { TARIFAS } from '@/data/tarifasDj';
import FooterPublic from '@/components/FooterPublic';
import BlogRelatedPosts from '@/components/BlogRelatedPosts';
import BlogScrollCTA from '@/components/BlogScrollCTA';
import BlogEmailCapture from '@/components/BlogEmailCapture';
import BlogShare from '@/components/BlogShare';
import BlogAuthor from '@/components/BlogAuthor';
import WarmUpAcademyBanner from '@/components/WarmUpAcademyBanner';
import BlogDJEquipoPrecio from '@/components/BlogDJEquipoPrecio';
import DJResourcesAffiliate from '@/components/DJResourcesAffiliate';

const article = { '@context': 'https://schema.org', '@type': 'Article', headline: 'DJ residente de discoteca: precio, funciones y cómo contratarlo en España (2026)', description: 'Qué hace un DJ residente, cuánto cobra y cómo diferenciarlo de un DJ invitado. Mínimos del convenio de 2026 y qué poner en el contrato.', datePublished: '2026-05-07',
  dateModified: '2026-12-26', author: { '@type': 'Person', name: 'Daniel', jobTitle: 'Fundador de XPEAK', url: 'https://xpeak.es/autor/daniel' }, publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es', logo: { '@type': 'ImageObject', url: 'https://xpeak.es/favicon.png' } }, image: 'https://xpeak.es/og-image.jpg', url: 'https://xpeak.es/blog/dj-residente-discoteca-precio' };
const faqStructured = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [
  { '@type': 'Question', name: '¿Cuánto cobra un DJ residente de discoteca?', acceptedAnswer: { '@type': 'Answer', text: `Si la sala lo contrata, el mínimo del convenio estatal de 2026 es de ${CONVENIO_DJ.residenteDia} brutos al día o ${CONVENIO_DJ.residenteMes} al mes. Una actuación suelta tiene un mínimo de ${CONVENIO_DJ.bolo}. Si factura como autónomo, el precio se pacta: la mitad de los DJs que publican tarifa en XPEAK cobra entre ${TARIFAS.p25} y ${TARIFAS.p75} € la hora.` } },
  { '@type': 'Question', name: '¿Qué diferencia hay entre DJ residente y DJ invitado?', acceptedAnswer: { '@type': 'Answer', text: 'El DJ residente toca regularmente en la misma sala (semanalmente o en fechas fijas) y se convierte en imagen del club. El DJ invitado actúa puntualmente, normalmente como acto principal o en sesiones especiales. El invitado suele cobrar más, porque la sala lo paga para atraer a su público.' } },
  { '@type': 'Question', name: '¿Cuántas horas toca un DJ residente?', acceptedAnswer: { '@type': 'Answer', text: 'Normalmente entre 3 y 5 horas por noche. En salas con varios DJs, el residente suele tocar en los horarios de apertura (warm-up) o cierre (closing). Si hay un headliner invitado, el residente toca antes y después del headliner.' } },
  { '@type': 'Question', name: '¿Cómo contratar un DJ residente para mi discoteca?', acceptedAnswer: { '@type': 'Answer', text: 'Puedes contactar directamente con DJs locales de tu ciudad a través de plataformas especializadas como XPEAK. Antes de confirmar, escucha al menos 2-3 mixes del artista, comprueba que su estilo encaja con tu sala, y acuerda por escrito: fechas, cachés, equipo incluido y cláusula de exclusividad.' } },
] };
const breadcrumb = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' }, { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://xpeak.es/blog' }, { '@type': 'ListItem', position: 3, name: 'DJ residente discoteca precio', item: 'https://xpeak.es/blog/dj-residente-discoteca-precio' }] };

const PRECIOS = [
  { que: 'DJ residente contratado, mínimo por día', precio: CONVENIO_DJ.residenteDia },
  { que: 'DJ residente contratado, mínimo al mes', precio: CONVENIO_DJ.residenteMes },
  { que: 'Disc jockey que no es residente, mínimo por día', precio: CONVENIO_DJ.djDia },
  { que: 'Actuación suelta («bolo»), mínimo', precio: CONVENIO_DJ.bolo },
  { que: 'DJ local en Ibiza, por sesión', precio: 'rara vez más de 300 €' },
];

export default function BlogDJResidenteDiscoteca() {
  return (
    <>
      <Helmet>
        <title>DJ residente discoteca: precio y funciones 2026 | XPEAK</title>
        <meta name="description" content="Cuánto cobra un DJ residente en España. Mínimos del convenio de 2026, diferencias con el DJ invitado y qué poner en el contrato." />
        <link rel="canonical" href="https://xpeak.es/blog/dj-residente-discoteca-precio" />
        <meta property="og:title" content="DJ residente discoteca: precio 2026 | XPEAK Blog" />
        <meta property="og:description" content="Mínimos del convenio de 2026 para DJ residente y diferencias con el DJ invitado." />
        <meta property="og:url" content="https://xpeak.es/blog/dj-residente-discoteca-precio" />
        <meta property="og:type" content="article" /><meta property="og:image" content="https://xpeak.es/og-image.jpg" /><meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" /><meta name="twitter:image" content="https://xpeak.es/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify(article)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructured)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumb)}</script>
      </Helmet>
      <div className="min-h-screen" style={{ background: '#ffffff', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#8B6A00' }}>XPEAK</a>
          <div className="flex items-center gap-3"><a href="/blog" className="text-xs font-bold" style={{ color: '#3d3d4e' }}>Blog</a><a href="/auth?mode=register" className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>Unirse</a></div>
        </nav>
        <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-20">
          <a href="/blog" className="inline-flex items-center gap-1 text-xs mb-6 transition-opacity hover:opacity-70" style={{ color: '#3d3d4e' }}>← Todos los artículos</a>
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#8B6A00' }}>DJ · XPEAK Blog</p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mb-4">DJ residente de discoteca: precio, funciones y cómo contratarlo en España (2026)</h1>
            <p className="text-base leading-relaxed" style={{ color: '#3d3d4e' }}>El DJ residente es el corazón sonoro de una sala. Ni es un headliner de festival ni un DJ de boda: es un artista que conoce tu público como nadie. Esta guía te explica qué buscar y cuánto pagar.</p>
            <time className="text-xs mt-3 block" style={{ color: '#666' }}>26 diciembre 2026</time>
          </div>
          <div className="space-y-10">

            <section>
              <h2 className="text-lg font-black mb-4">Cuánto cobra un DJ residente</h2>
              <PreciosDj filas={PRECIOS} fuentes={['convenio', 'ibiza']}>
                No hay datos publicados fiables por ciudad y tamaño de sala, así que no los damos. Los mínimos son para DJs con contrato; quien trabaja como autónomo pacta su precio con la sala.
              </PreciosDj>
            </section>

            <section>
              <h2 className="text-lg font-black mb-4">Residente vs. invitado: ¿cuál necesita tu sala?</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { tipo: 'DJ Residente', Icono: Home, color: '#8B6A00', puntos: ['Toca regularmente (semanal o quincenal)', 'Conoce el público y lo fideliza', 'Precio más estable y previsible', 'Se convierte en imagen del club', 'Warm-up y closing habitualmente', 'Caché más bajo que el invitado'], uso: 'Modelo para salas locales y clubes de barrio' },
                  { tipo: 'DJ Invitado', Icono: Star, color: '#818cf8', puntos: ['Toca en fechas especiales o festivales internos', 'Atrae público nuevo y fans de su estilo', 'Suele cobrar más que el residente', 'Requiere mayor promoción previa', 'No se implica en la identidad de la sala', 'Perfecto para eventos especiales'], uso: 'Necesario para fechas clave, cumpleaños de sala, halloweens, año nuevo' },
                ].map(op => (
                  <div key={op.tipo} className="p-4 rounded-xl" style={{ background: 'rgba(0,0,0,0.02)', border: `1px solid ${op.color}22` }}>
                    <p className="text-base font-black mb-3 flex items-center gap-2"><op.Icono size={17} style={{ color: op.color }} /> {op.tipo}</p>
                    <ul className="space-y-1.5 mb-4">{op.puntos.map(p => <li key={p} className="text-xs flex items-start gap-1.5"><span style={{ color: op.color }}>·</span> <span style={{ color: '#3d3d4e' }}>{p}</span></li>)}</ul>
                    <p className="text-xs px-2 py-1.5 rounded-lg" style={{ background: `${op.color}10`, color: op.color, border: `1px solid ${op.color}25` }}>{op.uso}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-lg font-black mb-4">Funciones reales del DJ residente</h2>
              <div className="space-y-3">
                {[
                  { titulo: 'Warm-up (apertura)', desc: 'Prepara el ambiente desde las primeras horas. No llena la pista, pero crea la tensión correcta y prepara al público para el headliner o el pico de la noche. Requiere habilidad para leer una sala con poca gente.' },
                  { titulo: 'Set principal', desc: 'En salas sin headliner, el residente dirige la noche completa. Gestiona los picos de energía, adapta el set en tiempo real según la respuesta del público y mantiene el estilo identitario de la sala.' },
                  { titulo: 'Closing (cierre)', desc: 'El arte más subestimado: cerrar una noche bien es tan difícil como abrirla. El residente de closing baja la energía gradualmente o la mantiene alta hasta el último momento según la política de la sala.' },
                  { titulo: 'Identidad sonora', desc: 'A medio plazo, el residente define el sonido del club. Su selección musical construye una comunidad de público fiel que vuelve precisamente por ese estilo. Este valor es intangible pero enorme.' },
                ].map(f => (
                  <div key={f.titulo} className="p-4 rounded-xl" style={{ background: 'rgba(0,0,0,0.02)', border: '1px solid rgba(0,0,0,0.06)' }}>
                    <p className="text-sm font-bold mb-1" style={{ color: '#8B6A00' }}>{f.titulo}</p>
                    <p className="text-sm leading-relaxed" style={{ color: '#3d3d4e' }}>{f.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-lg font-black mb-4">Qué incluir en el contrato con el DJ residente</h2>
              <div className="space-y-2">
                {[
                  'Fechas y horario de cada sesión (inicio y fin exactos del set)',
                  'Caché por sesión y método de pago (transferencia, efectivo, factura)',
                  'Cláusula de exclusividad: ¿puede tocar en otras salas de la misma ciudad?',
                  'Quién aporta el equipo técnico (platos, CDJs, mixer, monitorización)',
                  'Condición de cancelación por parte de la sala y del DJ',
                  'Derechos de imagen: ¿puedes usar fotos y vídeos para redes sociales?',
                  'Duración de la residencia: mínimo de fechas o contrato por temporada',
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-lg" style={{ background: 'rgba(0,0,0,0.02)', border: '1px solid rgba(0,0,0,0.05)' }}>
                    <span className="w-5 h-5 rounded-full flex items-center justify-center text-[0.6rem] font-black flex-shrink-0 mt-0.5" style={{ background: 'rgba(212,175,55,0.12)', color: '#8B6A00' }}>{i + 1}</span>
                    <p className="text-sm leading-relaxed" style={{ color: '#222' }}>{item}</p>
                  </div>
                ))}
              </div>
            </section>

            <BlogDJEquipoPrecio contexto="residente" tituloClass="text-lg font-black mb-4" className="" />

            <WarmUpAcademyBanner variante="tira" origen="blog:dj-residente-discoteca-precio" className="" />


            <section>
              <h2 className="text-lg font-black mb-4">Preguntas frecuentes</h2>
              <div className="space-y-3">
                {faqStructured.mainEntity.map(q => (
                  <details key={q.name} className="rounded-xl overflow-hidden" style={{ border: '1px solid rgba(0,0,0,0.07)' }}>
                    <summary className="flex items-center justify-between px-4 py-3.5 cursor-pointer text-sm font-bold list-none" style={{ background: 'rgba(0,0,0,0.02)' }}>
                      {q.name}
                      <span className="text-xs ml-3 flex-shrink-0" style={{ color: '#8B6A00' }}>+</span>
                    </summary>
                    <div className="px-4 py-3 text-base leading-relaxed" style={{ color: '#3d3d4e', background: 'rgba(0,0,0,0.2)' }}>
                      {q.acceptedAnswer.text}
                    </div>
                  </details>
                ))}
              </div>
            </section>

            <section className="rounded-2xl p-6 text-center" style={{ background: 'rgba(212,175,55,0.06)', border: '1px solid rgba(212,175,55,0.2)' }}>
              <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: '#8B6A00' }}>¿Eres sala o promotor?</p>
              <h3 className="text-xl font-black mb-3">Encuentra tu DJ residente en XPEAK</h3>
              <p className="text-sm mb-5" style={{ color: '#3d3d4e' }}>Directorio de DJs con demos, géneros, tarifas y contacto directo. Flash Booking para urgencias.</p>
              <a href="/contratar-dj" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all hover:scale-105" style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
                Ver DJs disponibles →
              </a>
            </section>

            <section>
              <h2 className="text-base font-black mb-4" style={{ color: '#333' }}>Artículos relacionados</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {[
                  { href: '/blog/dj-para-eventos', cat: 'Hub DJ', title: 'DJ para eventos: guía completa de precios 2026' },
                  { href: '/blog/cuanto-cobra-un-dj-en-espana', title: '¿Cuánto cobra un DJ en España?' },
                  { href: '/blog/dj-para-bodas-vs-discoteca', title: 'DJ para bodas vs DJ de discoteca' },
                  { href: '/blog/staff-de-discoteca-funciones-y-salario', title: 'Staff de discoteca: funciones y salario' },
                  { href: '/blog/como-organizar-fiesta-empresa', title: 'Cómo organizar una fiesta de empresa' },
                ].map(a => (
                  <a key={a.href} href={a.href} className="p-3 rounded-lg text-sm font-medium transition-all hover:scale-[1.01]" style={{ background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.07)', color: '#222' }}>
                    {a.title} →
                  </a>
                ))}
              </div>
            </section>
          </div>
                  <DJResourcesAffiliate role="dj" />

                  <BlogEmailCapture variant="presupuestos" intent="contratar-dj" articlePath="/blog/dj-residente-discoteca-precio" />
</main>
        <BlogAuthor />
        <BlogShare />
        <BlogRelatedPosts currentSlug='/blog/dj-residente-discoteca-precio' tag='DJ' />
        <FooterPublic />
        <BlogScrollCTA role="dj_pro" storageKey="xpeak_scrollcta_dj_residente_discoteca_v2" articlePath="/blog/dj-residente-discoteca-precio" />
      </div>
    </>
  );
}
