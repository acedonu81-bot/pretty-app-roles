import { Building2, Timer } from 'lucide-react';
import PreciosDj from '@/components/PreciosDj';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import AlLadoDelJefe from '@/components/blog-guia/AlLadoDelJefe';
import { foto } from '@/components/blog-guia/fotos';
import { MAGO, MENU_EMPRESA, rangoDiscoMovil } from '@/data/preciosDjFuentes';
import { TARIFAS_MADRID as M } from '@/data/tarifasDj';

const path = '/blog/que-contratar-cena-navidad-empresa-madrid';
const C = '#14532D';
const DJ4 = `${4 * M.p25}-${4 * M.p75} €`;

export default function BlogCenaNavidadEmpresaMadrid() {
  return (
    <GuiaRevista
      path={path} titulo="Qué contratar para la cena de Navidad de empresa en Madrid" h1="Qué contratar para la cena de Navidad de empresa en Madrid"
      metaDesc="DJ, mago, camareros o show: qué contratar para la cena de Navidad de tu empresa en Madrid, cuánto cuesta cada cosa y cuándo reservar."
      entradilla="Hay una silla que se queda vacía hasta el final. Está al lado del jefe, y alguien va a tener que sentarse."
      publicada="2026-12-27" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'Eventos de empresa', href: '/evento-empresa/contratar-dj' }, { nombre: 'Cena de Navidad en Madrid' }]}
      foto={foto('cenanav-1', 'Un salón grande con las mesas puestas para una cena de Navidad', '50% 55%')} color={C}
      pieza={<AlLadoDelJefe articulo={path} />}
      indice={[{ id: 'pieza', label: '¿A quién sientas al lado del jefe?' }, { id: 'segun', label: 'Qué contratar según tu cena' }, { id: 'cuesta', label: 'Cuánto cuesta en Madrid' }]}
      pregunta="¿Cuánto falta para la cena?"
      caminos={[
        { id: 'tiempo', titulo: 'Hay tiempo', Icon: Building2, color: C, indice: [{ id: 'septiembre', label: 'Empieza en septiembre' }], contenido: <>
          <H2 id="septiembre">Empieza en septiembre</H2>
          <P>Hay tres viernes buenos en diciembre y los quieren todas las oficinas de Madrid. Reserva el sitio antes de que acabe septiembre, y la música la misma semana.</P>
          <P>Un consejo para no pelearte con nadie: pregunta en la oficina el día antes que el menú. Si votáis las dos cosas a la vez, no cenáis hasta Reyes.</P>
          <Invitacion color={C} titulo="Pregunta por tu viernes" texto="Di cuántos sois y si el sitio tiene altavoces. Con factura." boton="Ver DJs para empresas" href="/evento-empresa/contratar-dj" />
        </> },
        { id: 'tarde', titulo: 'Vamos tarde', Icon: Timer, color: '#9F1239', indice: [{ id: 'enero', label: 'Nadie ha dicho que sea en diciembre' }], contenido: <>
          <H2 id="enero">Nadie ha dicho que sea en diciembre</H2>
          <P>Un jueves, o la segunda semana de enero. Los sitios están vacíos, contestan el mismo día y en enero todo el mundo tiene más ganas de cenar fuera que el 20 de diciembre, que ya va por la cuarta.</P>
          <P>Si tiene que ser esta semana, escribe a varios a la vez con la hora, el sitio y cuántos sois. Y que te pongan por escrito a qué hora llegan y si traen equipo. «El sonido iba aparte» es un clásico de Navidad.</P>
          <Invitacion color="#9F1239" titulo="Pregunta a todos a la vez" texto="Una solicitud, y te escriben los que tienen la noche libre." boton="Enviar solicitud" href="/pedir" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una cena de empresa en Madrid?', a: `Solo el DJ, 4 horas salen por ${DJ4}, según la tarifa que publican ${M.djs} DJs de Madrid en XPEAK. Si el local no tiene sonido, una disco móvil sale por ${rangoDiscoMovil(4)}. Los viernes y sábados de diciembre son los días más pedidos.` },
        { q: '¿Qué es lo más barato para animar una cena de empresa?', a: `Por precio, un mago para la sobremesa: ${MAGO.rango}. Un DJ sale por algo más, ${DJ4} las 4 horas, pero cubre la cena y el baile.` },
        { q: '¿Con cuánta antelación hay que reservar?', a: 'Para los viernes de diciembre, desde septiembre. Con una o dos semanas aún hay profesionales libres, sobre todo entre semana. Si vas tarde, cambia el día y pregunta a varios a la vez.' },
        { q: '¿Hace falta contratar camareros si la cena es en la oficina?', a: 'Si sois más de una mesa, sí. Alguien tiene que servir, reponer y recoger, y no debería ser nadie del equipo. Pregunta al catering si los lleva incluidos.' },
      ]}
      sigue={<>Sigue con <A href="/blog/humorista-cena-empresa-como-elegir">cómo elegir un humorista para la cena</A> o con <A href="/blog/papa-noel-para-empresas">un Papá Noel para la empresa</A>.</>} tag="Navidad"
    >
      <P>Lo que contrates tiene un trabajo: <S>que hablen entre ellos los que no se hablan en todo el año</S>. Con eso en la cabeza, elegir es más fácil.</P>
      <H2 id="segun">Qué contratar según tu cena</H2>
      <Lista color={C} filas={[
        { que: 'Restaurante y baile', como: <>Un <A href="/contratar-dj/madrid">DJ</A>. Pregunta antes al restaurante si hay altavoces y si te deja llevar al tuyo, porque algunos solo admiten el suyo.</> },
        { que: 'En la oficina', como: <>Catering, <A href="/contratar-camareros/madrid">camareros</A> y música. Y llévate las pantallas de las mesas, que siempre cae una copa.</> },
        { que: 'Aquí no baila nadie', como: <>Un <A href="/contratar-mago/madrid">mago</A> que vaya por las mesas. No hay que levantarse, y da conversación hasta el postre.</> },
        { que: 'Con familias', como: 'Alguien para los niños mientras los mayores cenan. Se nota en la sobremesa, que dura una hora más.' },
      ]} />
      <FotoGrande foto={foto('cenanav-2', 'Serpentinas doradas y plateadas colgando', '50% 50%')} pie="El cotillón cuesta poco y rompe el hielo mejor que cualquier discurso." />
      <H2 id="cuesta">Cuánto cuesta en Madrid</H2>
      <Cifra n={MENU_EMPRESA.madrid} color={C}>por persona costaba el menú de empresa en dos restaurantes de Madrid en la Navidad de 2026, <A href={MENU_EMPRESA.urlMadrid}>según Vozpópuli</A>.</Cifra>
      <div className="mb-8"><PreciosDj filas={[
        { que: 'Solo el DJ, 4 horas', precio: DJ4 },
        { que: 'Disco móvil, el DJ con su equipo, 4 horas', precio: rangoDiscoMovil(4) },
        { que: 'Mago para la sobremesa', precio: MAGO.rango },
      ]} fuentes={['disco', 'mago']} /></div>
      <P>El precio del DJ es la mitad central de lo que publican {M.djs} DJs de Madrid en XPEAK ({M.fecha}). En diciembre hay quien sube la tarifa, así que pide el presupuesto cerrado y por escrito.</P>
    </GuiaRevista>
  );
}
