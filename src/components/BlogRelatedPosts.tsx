import { BLOG_POSTS } from '@/data/blogPosts';
import { siguientes } from '@/lib/ciudadesConOferta';
import { enlacesDeArticulo } from '@/lib/enlacesOficio';
import EnlacesChips from '@/components/EnlacesChips';
import KomvoBanner from '@/components/dashboard/views/KomvoBanner';

// Banner XPEAK × Komvo en el blog (5 dic 2026): sale en todos los artículos
// que cargan este bloque, salvo:
//  - los que ya lo llevan dentro del propio artículo (no duplicar);
//  - los de otras ciudades: el banner dice "locales en Madrid";
//  - los de "cómo trabajar de…" o "conseguir clientes" de oficios que no
//    montan fiestas (sí se queda en los de DJ, RRPP y promotores).
const KOMVO_YA_INCLUIDO = new Set([
  '/blog/fotografo-boda',
  '/blog/grupo-musical-para-boda-precio',
  '/blog/mago-precio-eventos-espana',
  '/blog/cuanto-cobra-un-dj-en-espana', // sin banner: una sola invitación por lector (10 dic 2026)
  '/blog/dj-para-comunion-precio',
  '/blog/dj-para-fiesta-privada-precio',
  '/blog/dj-para-cumpleanos-precio',
  '/blog/locales-para-eventos-madrid',
  '/blog/como-organizar-fiesta-de-empresa',
  '/blog/despedida-de-soltera-madrid-cuanto-cuesta',
  '/blog/mejores-plataformas-contratar-dj-espana',
  '/blog/donde-contratar-animador-mago-cumpleanos',
]);
const OTRAS_CIUDADES = new Set(('albacete alicante avila badalona benalmadena benidorm bilbao castellon cordoba coruna ' +
  'elche denia estepona gandia barcelona caceres granada girona cuenca ibiza jerez fuengirola hospitalet lleida ' +
  'logrono palmas gijon manresa marbella huesca murcia oviedo mataro sabadell palma malaga santander santiago ' +
  'salamanca sitges tarragona segovia pamplona toledo torremolinos tenerife sebastian valladolid vigo torrevieja ' +
  'sevilla vitoria terrassa valencia zaragoza almeria badajoz burgos cadiz huelva jaen leon mallorca').split(' '));
const SIN_KOMVO = /como-trabajar-de-(?!rrpp)|conseguir-clientes|conseguir-eventos-(food-truck|catering)|llenar-local/;

export function muestraKomvo(slug: string): boolean {
  if (KOMVO_YA_INCLUIDO.has(slug) || SIN_KOMVO.test(slug)) return false;
  return !slug.replace(/^\/blog\//, '').split('-').some(t => OTRAS_CIUDADES.has(t));
}

interface BlogRelatedPostsProps {
  currentSlug: string;
  tag: string;
}

export default function BlogRelatedPosts({ currentSlug, tag }: BlogRelatedPostsProps) {
  // Los 4 siguientes de su tema, dando la vuelta. Antes eran siempre los 4 primeros:
  // esos se llevaban todos los enlaces y 61 artículos no recibían ninguno (22 dic 2026).
  const delTema = BLOG_POSTS.filter(p => p.tag === tag);
  const related = siguientes(delTema, delTema.findIndex(p => p.slug === currentSlug), 4);

  // Páginas de boda (DJ por ciudad, coste, música): empujan la landing "DJ para bodas".
  const esBoda = currentSlug.includes('boda') || tag === 'Bodas';
  const komvo = muestraKomvo(currentSlug);
  const enlaces = enlacesDeArticulo(currentSlug, Math.max(0, BLOG_POSTS.findIndex(p => p.slug === currentSlug)));
  if (related.length === 0 && !esBoda && !komvo && enlaces.length === 0) return null;

  return (
    <>
    {komvo && <div className="my-10"><KomvoBanner origen="blog" /></div>}
    {(related.length > 0 || esBoda) && (
    <section className="my-10">
      <h2 className="text-lg font-black mb-4" style={{ color: '#161412' }}>También te puede interesar</h2>
      {esBoda && (
        <a href="/boda/contratar-dj"
          className="block p-4 rounded-xl mb-3 transition-all hover:scale-[1.01]"
          style={{ background: 'rgba(212,175,55,0.08)', border: '1px solid rgba(212,175,55,0.35)' }}>
          <p className="text-sm font-bold mb-1 leading-snug" style={{ color: '#161412' }}>DJ para bodas: contrata el DJ de tu boda</p>
          <p className="text-xs leading-relaxed" style={{ color: '#666' }}>Compara DJs verificados con experiencia en bodas y pide propuestas.</p>
        </a>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {related.map(post => (
          <a key={post.slug} href={post.slug} data-articulo
            className="block p-4 rounded-xl transition-all hover:scale-[1.01]"
            style={{ background: 'rgba(212,175,55,0.04)', border: '1px solid rgba(212,175,55,0.15)' }}>
            <p data-articulo-titulo className="text-sm font-bold mb-1 leading-snug" style={{ color: '#161412' }}>{post.title}</p>
            <p className="text-xs leading-relaxed line-clamp-2" style={{ color: '#666' }}>{post.desc}</p>
          </a>
        ))}
      </div>
    </section>
    )}
    {enlaces.length > 0 && (
      <section className="my-10">
        <h2 className="text-lg font-black mb-4" style={{ color: '#161412' }}>Encuentra a quien buscas</h2>
        <EnlacesChips enlaces={enlaces} />
      </section>
    )}
    </>
  );
}
