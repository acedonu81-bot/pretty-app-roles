import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, Zap, CheckCircle } from 'lucide-react';
import FooterPublic from '@/components/FooterPublic';
import PortadaFiesta from '@/components/PortadaFiesta';
import BarraPedirMovil from '@/components/BarraPedirMovil';
import ParticularRequestModal from '@/components/ParticularRequestModalLazy';
import { irAlFormulario, NOTA_OFICIOS } from '@/lib/formularioEnPagina';
import { Subrayado, Marca } from '@/components/CumpleVivo';
import { CATEGORIES } from '@/pages/CityLanding';
import { ROLES_POR_OCASION } from '@/pages/OccasionLanding';

// /cumpleanos (17 dic 2026). Antes daba 404: existían /cumpleanos/contratar-*
// pero ninguna página que las reuniera, y el negocio gira en torno a los
// cumpleaños de particulares (giro del 4 dic). Hub de Madrid y Barcelona: aquí
// no se enseñan cifras de precio (viven en las páginas de DJ de cada ciudad,
// calculadas con las tarifas reales) para no repetirlas ni inventarlas.

const URL_HUB = 'https://xpeak.es/cumpleanos';
const caja = { background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)' };

const CIUDADES = [
  { nombre: 'Madrid', dj: '/cumpleanos/contratar-dj', ciudad: '/contratar-dj/madrid', texto: 'DJs de Madrid y alrededores, con foto, estilos y tarifa por hora publicada.' },
  { nombre: 'Barcelona', dj: '/cumpleanos/contratar-dj/barcelona', ciudad: '/contratar-dj/barcelona', texto: 'DJs de Barcelona y su área, con foto, estilos y tarifa por hora publicada.' },
];

const SITUACIONES = [
  { t: 'Un 18 o un 30', d: 'Música actual y pista. Pide un DJ que conozca lo que suena ahora y que acepte vuestra lista.' },
  { t: 'Un 40, un 50 o más', d: 'Éxitos de la época de quien cumple mezclados con clásicos de siempre. Se pincha distinto que en un 18.' },
  { t: 'En casa, terraza o ático', d: 'Equipo compacto y volumen controlado. Mira el horario de ruido de tu comunidad y cuéntaselo al DJ.' },
  { t: 'En un local o una finca', d: 'Más potencia y a veces luces. Confirma si el local ya tiene sonido: puede abaratar el presupuesto.' },
];

const FAQS = [
  { q: '¿Qué puedo contratar para un cumpleaños en Madrid o Barcelona?', a: 'DJ, disco móvil, fotógrafo, animador, mago, catering y food truck. Cada profesional tiene su perfil con fotos y, en los DJs, la tarifa por hora publicada.' },
  { q: '¿Cuánto cuesta un DJ para un cumpleaños?', a: 'Depende de las horas, el equipo y el desplazamiento. En la página de DJ de cada ciudad ves el rango real calculado con las tarifas que publican los DJs de XPEAK, no una media inventada.' },
  { q: '¿Tengo que registrarme para pedir presupuesto?', a: 'No. Dices la fecha, la ciudad y qué buscas, dejas tu email y te escriben los profesionales que tienen la fecha libre. Habláis por el chat de XPEAK.' },
  { q: '¿Con cuánta antelación conviene reservar?', a: 'Para un cumpleaños suelen bastar dos o tres semanas, aunque en sábados de temporada alta y fechas señaladas conviene pedirlo antes.' },
];

export default function CumpleanosHub() {
  const [pedir, setPedir] = useState(false);
  const pedirAqui = () => { if (!irAlFormulario()) setPedir(true); };
  const roles = ROLES_POR_OCASION.cumpleanos;

  const titulo = 'Cumpleaños en Madrid y Barcelona: DJ, fotógrafo y animador | XPEAK';
  const desc = 'Contrata DJ, fotógrafo, animador o mago para tu cumpleaños en Madrid y Barcelona. Perfiles con foto y tarifa publicada. Pide presupuesto sin registrarte.';

  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQS.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  const paginaLd = {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Cumpleaños en Madrid y Barcelona', url: URL_HUB,
    description: desc,
    mainEntity: { '@type': 'ItemList', itemListElement: CIUDADES.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: `DJ para cumpleaños en ${c.nombre}`, url: `https://xpeak.es${c.dj}` })) },
  };
  const migas = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
      { '@type': 'ListItem', position: 2, name: 'Cumpleaños', item: URL_HUB },
    ],
  };

  return (
    <>
      <Helmet>
        <title>{titulo}</title>
        <meta name="robots" content="index, follow" />
        <meta name="description" content={desc} />
        <link rel="canonical" href={URL_HUB} />
        <meta property="og:title" content={titulo} />
        <meta property="og:description" content={desc} />
        <meta property="og:url" content={URL_HUB} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="https://xpeak.es/og-image.jpg" />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(paginaLd)}</script>
        <script type="application/ld+json">{JSON.stringify(faqLd)}</script>
        <script type="application/ld+json">{JSON.stringify(migas)}</script>
      </Helmet>

      <div className="min-h-screen pb-24 sm:pb-0" style={{ background: '#FFFFFF', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#8B6A00' }}>XPEAK</a>
          <button type="button" onClick={pedirAqui} className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold" style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
            Pedir presupuesto
          </button>
        </nav>

        <PortadaFiesta>Tu cumpleaños en Madrid y Barcelona, <Subrayado>con quien toca</Subrayado></PortadaFiesta>

        <section className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 -mt-5 pb-8">
          <ParticularRequestModal enLinea onClose={() => {}} inicial={{ eventType: 'Cumpleaños' }} />
          <p className="text-base sm:text-lg mt-6 max-w-3xl leading-relaxed" style={{ color: '#374151' }}>
            Elige DJ, fotógrafo, animador o mago viendo antes su <Marca>foto</Marca>, lo que <Marca>cobra</Marca> y lo que ha hecho. Pides sin registrarte y te escriben los que tienen tu fecha libre.
          </p>
        </section>

        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <h2 className="text-xl sm:text-2xl font-black mb-5">Elige tu ciudad</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {CIUDADES.map(c => (
              <div key={c.nombre} className="p-5 rounded-xl" style={caja}>
                <h3 className="text-lg font-black mb-1">DJ para cumpleaños en {c.nombre}</h3>
                <p className="text-sm leading-relaxed mb-4" style={{ color: '#4b5563' }}>{c.texto}</p>
                <div className="flex flex-wrap gap-2">
                  <a href={c.dj} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm" style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
                    Ver precios y DJs <ArrowRight size={14} />
                  </a>
                  <a href={c.ciudad} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm" style={{ ...caja, color: '#111' }}>Todos los DJs de {c.nombre}</a>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <h2 className="text-xl sm:text-2xl font-black mb-5">Qué puedes contratar para un cumpleaños</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {roles.map(slug => (
              <a key={slug} href={`/cumpleanos/contratar-${slug}`} className="flex items-center gap-2 p-4 rounded-xl font-bold text-sm" style={{ ...caja, color: '#111' }}>
                {CATEGORIES[slug]?.keyword ?? slug}
              </a>
            ))}
          </div>
        </section>

        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <h2 className="text-xl sm:text-2xl font-black mb-5">Cada cumpleaños pide algo distinto</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {SITUACIONES.map(x => (
              <div key={x.t} className="p-5 rounded-xl" style={caja}>
                <h3 className="text-base font-black mb-2 flex items-center gap-2"><CheckCircle size={15} style={{ color: '#8B6A00' }} /> {x.t}</h3>
                <p className="text-sm leading-relaxed" style={{ color: '#4b5563' }}>{x.d}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-7">
            <button type="button" onClick={pedirAqui} className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-black text-sm" style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
              <Zap size={15} /> Pide presupuesto para tu cumpleaños
            </button>
          </div>
        </section>

        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 pb-14 sm:pb-20">
          <h2 className="text-xl sm:text-2xl font-black mb-6">Preguntas frecuentes</h2>
          <div className="space-y-4">
            {FAQS.map(f => (
              <div key={f.q} className="p-5 rounded-xl" style={caja}>
                <h3 className="text-sm sm:text-base font-bold mb-2">{f.q}</h3>
                <p className="text-sm leading-relaxed" style={{ color: '#4b5563' }}>{f.a}</p>
              </div>
            ))}
          </div>
          <p className="text-sm mt-6" style={{ color: '#4b5563' }}>
            ¿Cuánto cuesta? Mira <a href="/blog/dj-para-cumpleanos-precio" style={{ color: '#8B6A00', fontWeight: 700 }}>DJ para cumpleaños: precios</a> y <a href="/blog/cuanto-cobra-un-dj-en-espana" style={{ color: '#8B6A00', fontWeight: 700 }}>cuánto cobra un DJ en España</a>.
          </p>
        </section>

        <FooterPublic />
      </div>

      {!pedir && <BarraPedirMovil texto="Pide presupuesto" nota={NOTA_OFICIOS} onPedir={pedirAqui} />}
      {pedir && <ParticularRequestModal onClose={() => setPedir(false)} inicial={{ eventType: 'Cumpleaños' }} />}
    </>
  );
}
