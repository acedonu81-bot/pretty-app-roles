import { Building2, ChefHat } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import RelojDelHambre from '@/components/blog-guia/RelojDelHambre';
import { foto } from '@/components/blog-guia/fotos';
import { CAFE_EMPRESA } from '@/data/cateringEmpresa';
import { MENU_EMPRESA } from '@/data/preciosDjFuentes';

/* Precios: solo cafés de empresa y menús de Navidad publicados. De cócteles y
   barras libres no hay tarifa pública que citar, y se dice (31 dic 2026). */
const path = '/blog/catering-para-eventos-de-empresa';
const C = '#92400E';

export default function BlogCateringEmpresas() {
  return (
    <GuiaRevista
      path={path} titulo="Catering para eventos de empresa en España: tipos y precios 2027" h1="Catering para eventos de empresa en España: tipos y precios 2027"
      metaDesc="Qué catering pedir para un evento de empresa según la hora: café, comida, cóctel o cena. Precios publicados por persona y qué tiene que venir en el presupuesto."
      entradilla="De la presentación no se va a acordar nadie. De que a las dos y media no había comida, todos."
      publicada="2026-05-03" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'Catering', href: '/contratar-catering' }, { nombre: 'Eventos de empresa' }]}
      foto={foto('cateringemp-1', 'Una mano coge un bocado de una mesa blanca llena de bandejas de canapés', '35% 50%')} color={C}
      pieza={<RelojDelHambre articulo={path} />}
      indice={[{ id: 'pieza', label: 'El reloj del hambre' }, { id: 'precios', label: 'Cuánto cuesta' }, { id: 'formatos', label: 'Qué formato pedir' }]}
      pregunta="¿Lo encargas o lo sirves?"
      caminos={[
        { id: 'encargo', titulo: 'Lo encargo', Icon: Building2, color: C, indice: [{ id: 'presupuesto', label: 'Leer el presupuesto' }], contenido: <>
          <H2 id="presupuesto">Leer el presupuesto</H2>
          <P>Te llegan tres y parece que uno es mucho más barato. Mira esto antes de alegrarte:</P>
          <Lista color={C} filas={[
            { que: 'El IVA', como: 'Dentro o fuera. En comida es un 10 %, y en cien personas se nota.' },
            { que: 'Los camareros', como: 'Cuántos y cuántas horas. Si pone «servicio de entrega», lo recoges tú.' },
            { que: 'La vajilla', como: 'Loza o cartón. Y quién se lleva la basura, que en una oficina no cabe en el ascensor.' },
            { que: 'El mínimo', como: 'Muchos no salen por menos de treinta o cincuenta. Si sois veinte, pregúntalo antes de hablar del menú.' },
            { que: 'Las bajas', como: 'Hasta qué día puedes quitar gente sin pagarla. Siempre falta un diez por ciento, sobre todo si llueve.' },
          ]} />
          <Invitacion color={C} titulo="Manda la hora y cuántos sois" texto="Con eso ya te pueden decir qué harían y cuánto cuesta." boton="Ver caterings" href="/contratar-catering" />
        </> },
        { id: 'sirvo', titulo: 'Tengo un catering', Icon: ChefHat, color: '#0F766E', indice: [{ id: 'empresa', label: 'Cómo compra una empresa' }], contenido: <>
          <H2 id="empresa">Cómo compra una empresa</H2>
          <P>Quien te escribe casi nunca es quien paga. Tiene que enseñárselo a alguien, así que mándale un PDF de una página que se entienda sin ti: qué comen, cuánto por persona, qué incluye y hasta cuándo vale el precio.</P>
          <P>Si le contestas en el día, con el IVA aparte y sin «consúltanos», ya vas por delante de la mitad. Y al terminar pregunta cuándo es el siguiente: las empresas repiten fecha todos los años.</P>
          <Invitacion color="#0F766E" titulo="Que te encuentren las empresas de tu zona" boton="Crear mi perfil" href="/auth?mode=register" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta el catering para un evento de empresa?', a: `Una pausa de café en un hotel cuesta ${CAFE_EMPRESA.rango} por persona, según las tarifas de 2026 de Only You y Silken. Un menú de empresa sentado, ${MENU_EMPRESA.madrid} en Madrid y ${MENU_EMPRESA.barcelona} en Barcelona en la Navidad de 2026. Para un cóctel no hay tarifas públicas que sirvan para comparar: pide dos presupuestos con la misma hora y el mismo número de personas.` },
        { q: '¿Con cuánta antelación debo contratar el catering?', a: 'Para menos de cincuenta personas, un par de semanas. Para más de cien, de uno a dos meses. Y para un viernes de diciembre, desde septiembre.' },
        { q: '¿El catering incluye camareros?', a: 'A veces. Hay quien lleva la comida, la monta y se va, y quien se queda a servir y recoger. Que ponga cuántas personas y cuántas horas.' },
        { q: '¿Cómo pido opciones vegetarianas o sin gluten?', a: 'Con nombres, no con porcentajes. Pregunta en la inscripción y pasa la lista. Lo de sin gluten tiene que venir separado y marcado, no «esto creo que no lleva».' },
      ]}
      sigue={<>Sigue con <A href="/blog/como-organizar-fiesta-de-empresa">cómo organizar la fiesta de empresa</A> o con <A href="/blog/cuanto-cuesta-un-food-truck-para-evento">lo que cuesta un food truck</A>.</>} tag="Catering"
    >
      <P>Antes de pedir precio, mira el reloj. El catering de empresa se decide <S>por la hora a la que empieza y acaba</S>, y no por si os gustan más las croquetas o el sushi.</P>
      <H2 id="precios">Cuánto cuesta</H2>
      <Cifra n={CAFE_EMPRESA.rango} color={C}>por persona cuesta una pausa de café en un hotel, con las tarifas de 2026 de <A href={CAFE_EMPRESA.urls.silken}>Silken</A> y <A href={CAFE_EMPRESA.urls.only}>Only You</A>.</Cifra>
      <P>Fuera de los hoteles hay de todo: la <A href={CAFE_EMPRESA.urls.upf}>Universitat Pompeu Fabra</A> tiene pausas desde {CAFE_EMPRESA.desde} más IVA. Un menú sentado en un restaurante va de {MENU_EMPRESA.madrid} en <A href={MENU_EMPRESA.urlMadrid}>Madrid</A> y de {MENU_EMPRESA.barcelona} en <A href={MENU_EMPRESA.urlBarcelona}>Barcelona</A>, con precios de la Navidad de 2026.</P>
      <P>De cócteles y barras libres no te damos cifra. Nadie publica una que sirva para comparar, y las que circulan por ahí no dicen de dónde salen.</P>
      <FotoGrande foto={foto('cateringemp-2', 'Una bandeja blanca con un canapé de jamón y pepinillo y otro de gamba', '50% 60%')} pie="Calcula entre ocho y doce de estos por persona si el cóctel hace de cena." />
      <H2 id="formatos">Qué formato pedir</H2>
      <Lista color={C} filas={[
        { que: 'Café', como: 'Para reuniones de media jornada. Que haya algo salado, que a las once ya nadie quiere otro cruasán.' },
        { que: 'Comida de pie', como: 'Si solo tenéis una hora. Se habla más que sentados y se tarda la mitad.' },
        { que: 'Cóctel', como: 'De siete a nueve. Pasadas las nueve es una cena, y la gente lo sabe.' },
        { que: 'Cena sentada', como: 'Premios y aniversarios. Es lo más caro y lo más largo. Discursos entre plato y plato, no antes del primero.' },
        { que: 'Food truck', como: 'Al aire libre y con ganas de mancharse. Con más de cien personas, dos camiones.' },
      ]} />
    </GuiaRevista>
  );
}
