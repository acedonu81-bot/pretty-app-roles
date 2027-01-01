import type { ReactNode } from 'react';
import { Camera, Heart } from 'lucide-react';
import GuiaRevista, { Invitacion, type Foto } from '@/components/blog-guia/GuiaRevista';

type Parte = { id: string; label: string };
/** Lo común de los artículos de fotógrafos por ciudad: fechas, migas, pestañas e invitaciones. El texto es de cada página. */
export default function ArticuloFotografo({ path, ciudad, slug, comunion = false, publicada, titulo, h1, metaDesc, entradilla, foto, color, pieza, indice, busco, soy, faqs, sigue, children }: {
  path: string; ciudad: string; slug: string; comunion?: boolean; publicada: string; titulo: string; h1: string; metaDesc: string; entradilla: string;
  foto: Foto; color: string; pieza: ReactNode; indice: Parte[]; children: ReactNode;
  busco: { indice: Parte[]; contenido: ReactNode; titulo: string; texto: string }; soy: { indice: Parte[]; contenido: ReactNode; titulo: string; texto: string };
  faqs: { q: string; a: string }[]; sigue: ReactNode;
}) {
  return (
    <GuiaRevista
      path={path} titulo={titulo} h1={h1} metaDesc={metaDesc} entradilla={entradilla} publicada={publicada}
      revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="Fotografía"
      migas={[comunion ? { nombre: 'Fotógrafo de comunión', href: '/blog/fotografo-para-comunion-precio' } : { nombre: 'Fotógrafo de boda', href: '/blog/fotografo-boda' }, { nombre: ciudad }]}
      foto={foto} color={color} pieza={pieza} indice={indice} pregunta="¿De qué lado de la cámara estás?"
      caminos={[
        { id: 'busco', titulo: 'Busco fotógrafo', Icon: Heart, color, indice: busco.indice, contenido: <>{busco.contenido}
          <Invitacion color={color} titulo={busco.titulo} texto={busco.texto} boton={`Ver fotógrafos en ${ciudad}`} href={`/contratar-fotografo/${slug === 'mallorca' ? 'palma' : slug}`} /></> },
        { id: 'soy', titulo: 'Soy fotógrafo', Icon: Camera, color: '#9A3412', indice: soy.indice, contenido: <>{soy.contenido}
          <Invitacion color="#9A3412" titulo={soy.titulo} texto={soy.texto} boton="Crear mi perfil de fotógrafo" href="/auth?mode=register&role=fotografo" /></> },
      ]}
      faqs={faqs} sigue={sigue}
    >{children}</GuiaRevista>
  );
}
