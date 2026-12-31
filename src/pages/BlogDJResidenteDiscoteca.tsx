import { Building2, Headphones } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import CuandoPonesElTemazo from '@/components/blog-guia/CuandoPonesElTemazo';
import BlogDJEquipoPrecio from '@/components/BlogDJEquipoPrecio';
import WarmUpAcademyBanner from '@/components/WarmUpAcademyBanner';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { CONVENIO_DJ } from '@/data/preciosDjFuentes';
import { TARIFAS } from '@/data/tarifasDj';

const path = '/blog/dj-residente-discoteca-precio';
const C = '#0E7490';
const PRECIOS = [
  { que: 'Residente contratado, mínimo por día', precio: CONVENIO_DJ.residenteDia },
  { que: 'Residente contratado, mínimo al mes', precio: CONVENIO_DJ.residenteMes },
  { que: 'DJ que no es residente, mínimo por día', precio: CONVENIO_DJ.djDia },
  { que: 'Actuación suelta («bolo»), mínimo', precio: CONVENIO_DJ.bolo },
  { que: 'DJ local en Ibiza, por sesión', precio: 'rara vez más de 300 €' },
];

export default function BlogDJResidenteDiscoteca() {
  return (
    <GuiaRevista
      path={path} titulo="Qué es un DJ residente y cuánto cobra en 2027" h1="Qué es un DJ residente, qué hace en una noche y cuánto cobra en 2027"
      metaDesc="Un DJ residente es el que pincha siempre en la misma sala. Qué hace antes y después del invitado, cuánto cobra según el convenio de 2026 y qué poner en el acuerdo."
      entradilla="El invitado sale en el cartel. El residente abre con ocho personas, cierra con diez y consigue que vuelvan las cuatrocientas."
      publicada="2026-05-07" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="DJ"
      migas={[{ nombre: 'DJ', href: '/blog/dj-para-eventos' }, { nombre: 'DJ residente' }]}
      foto={foto('residente-1', 'Un DJ con una mano en el auricular pincha entre humo y luces de colores', '55% 40%')} color={C}
      pieza={<CuandoPonesElTemazo articulo={path} />}
      indice={[{ id: 'pieza', label: '¿Cuándo pones el temazo?' }, { id: 'que-es', label: 'Qué es un DJ residente' }, { id: 'cobra', label: 'Cuánto cobra' }, { id: 'invitado', label: 'Residente o invitado' }]}
      pregunta="¿Buscas cabina o buscas DJ?"
      caminos={[
        { id: 'dj', titulo: 'Quiero ser residente', Icon: Headphones, color: C, indice: [{ id: 'conseguir', label: 'Cómo se consigue' }], contenido: <>
          <H2 id="conseguir">Cómo se consigue una residencia</H2>
          <P>Casi nunca por mandar una sesión. Se consigue haciendo bien la hora que nadie quiere: de doce a una.</P>
          <Lista color={C} filas={[
            { que: 'Ve a la sala', como: 'Tres sábados, sin pedir nada. Apunta qué suena a cada hora y cuándo se vacía.' },
            { que: 'Ofrece la apertura', como: 'Un warm-up bien hecho, sin quemar los temas del que viene detrás. El encargado lo nota porque la barra vende más.' },
            { que: 'Lleva sesión de abrir', como: 'Todo el mundo enseña su mejor hora. Manda una de música tranquila y serás el único.' },
            { que: 'No falles', como: 'Llegar pronto, no beber y dejar la cabina como estaba. Suena a poco. Es la mitad del trabajo.' },
          ]} />
          <WarmUpAcademyBanner variante="tira" origen="blog:dj-residente-discoteca-precio" />
          <Invitacion color={C} titulo="Que una sala te oiga antes de conocerte" texto="Sube tus sesiones, di qué estilo pinchas y en qué ciudad." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
        { id: 'sala', titulo: 'Tengo una sala', Icon: Building2, color: '#9A3412', indice: [{ id: 'acuerdo', label: 'Qué dejar por escrito' }], contenido: <>
          <H2 id="acuerdo">Qué dejar por escrito</H2>
          <Lista color="#9A3412" filas={[
            { que: 'Noches y horas', como: 'Qué días, a qué hora empieza y a qué hora acaba. Si hay invitado, quién hace qué.' },
            { que: 'Dinero', como: 'Contrato o factura, cuánto y qué día se paga.' },
            { que: 'Exclusiva', como: 'Si no puede pinchar en otra sala de la ciudad, eso se paga. Pedirla gratis es la forma de perderlo.' },
            { que: 'Aviso', como: 'Con cuánto tiempo se puede marchar él y con cuánto puedes cambiarlo tú.' },
            { que: 'Vídeos', como: 'Si podéis usar los dos las grabaciones de la noche.' },
          ]} />
          <P>Tienes un modelo para rellenar en <A href="/plantilla-contrato-dj">la plantilla de contrato de DJ</A>.</P>
          <BlogDJEquipoPrecio contexto="residente" tituloClass="text-2xl font-black mb-4" />
          <Invitacion color="#9A3412" titulo="Escúchalos antes de llamar" texto="DJs con sus sesiones, su estilo y su tarifa. Empieza por los de tu ciudad." boton="Ver DJs" href="/contratar-dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Qué es un DJ residente?', a: 'Es el DJ fijo de una sala. Pincha allí todas las semanas o en fechas fijas, conoce al público y marca el estilo del sitio. El invitado viene una noche y se va.' },
        { q: '¿Cuánto cobra un DJ residente de discoteca?', a: `Si la sala lo contrata, el mínimo del convenio estatal de 2026 es de ${CONVENIO_DJ.residenteDia} brutos al día o ${CONVENIO_DJ.residenteMes} al mes. Una actuación suelta tiene un mínimo de ${CONVENIO_DJ.bolo}. Si factura como autónomo, el precio se pacta: la mitad de los DJs que publican tarifa en XPEAK cobra entre ${TARIFAS.p25} y ${TARIFAS.p75} € la hora.` },
        { q: '¿Qué diferencia hay entre DJ residente y DJ invitado?', a: 'El residente está siempre y construye la noche entera. El invitado hace la hora fuerte y trae a su público. Por eso el invitado suele cobrar más por sesión y el residente cobra más veces.' },
        { q: '¿Qué es el warm-up?', a: 'La apertura. Es la música de la primera hora o dos, más baja y más lenta, para que la sala se llene sin que nadie se sienta raro. Suele hacerlo el residente.' },
        { q: '¿Un DJ residente puede pinchar en otras salas?', a: 'Sí, salvo que haya firmado una exclusiva. Lo más común es que no toque en otra sala de la misma ciudad ese mismo día.' },
      ]}
      sigue={<>Sigue con <A href="/blog/cuanto-cobra-un-dj-en-espana">cuánto cobra un DJ en España</A> o con <A href="/blog/dj-para-bodas-vs-discoteca">en qué se diferencia de uno de bodas</A>.</>}
    >
      <H2 id="que-es">Qué es un DJ residente</H2>
      <P>Un DJ residente es <S>el DJ fijo de una sala</S>: pincha allí todas las semanas o en fechas fijas. Conoce a la gente, sabe qué funciona a cada hora y es quien da estilo al sitio, aunque su nombre salga pequeño en el cartel.</P>
      <P>Su noche tiene tres partes:</P>
      <Lista color={C} filas={[
        { que: 'Abrir', como: 'El warm-up. Hay poca gente y mucha barra. Música que acompañe, sin gastar los temas que el invitado trae preparados.' },
        { que: 'Ceder', como: 'Dejar la pista llena y con ganas de más, no agotada. Al invitado se le entrega la cabina, no se le compite.' },
        { que: 'Cerrar', como: 'Lo más difícil. El famoso se ha ido y la gente mira el abrigo. Aquí es donde un residente se gana el sueldo.' },
      ]} />
      <FotoGrande foto={foto('residente-3', 'Un vinilo rojo gira en una cabina oscura', '50% 45%')} pie="Si no hay invitado, la noche entera es suya." />
      <H2 id="cobra">Cuánto cobra un DJ residente</H2>
      <Cifra n={CONVENIO_DJ.residenteDia} color={C}>brutos al día. Es lo mínimo que puede pagar una sala a un residente contratado en 2026. Al mes son {CONVENIO_DJ.residenteMes}.</Cifra>
      <PreciosDj filas={PRECIOS} fuentes={['convenio', 'ibiza']}>
        No hay datos fiables por ciudad y tamaño de sala, así que no los damos. Quien va por libre pacta su precio.
      </PreciosDj>
      <H2 id="invitado">Residente o invitado</H2>
      <P>No se elige uno. El invitado llena una fecha. El residente hace que se llenen las otras cuarenta y ocho.</P>
      <Lista color={C} filas={[
        { que: 'Si abres ahora', como: 'Residente primero. Sin alguien que marque el estilo, cada invitado parece de una sala distinta.' },
        { que: 'Si ya llenas', como: 'Un invitado al mes para que hablen de ti, y el resto con los tuyos.' },
        { que: 'Si se vacía pronto', como: 'El problema casi nunca es el invitado. Mira quién cierra.' },
      ]} />
    </GuiaRevista>
  );
}
