/**
 * Post-build prerender script.
 * For each static SEO route, creates dist/[path]/index.html with
 * the correct <title>, <meta>, <canonical> and OG tags injected.
 * No browser required — pure string replacement on the built index.html.
 *
 * Run after `vite build`:  node scripts/prerender-meta.mjs
 */
import { PAGINAS_REGION } from './city-inventory.mjs';
import { barraContacto, cabeceraFicha } from './cabecera-ficha.mjs';
import { fichaAbierta, abiertasPrimero } from './ficha-abierta.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(__dirname, '..', 'dist');
const BASE = 'https://xpeak.es';

// ─── Static meta per route ─────────────────────────────────────────────────
const ventanas = JSON.parse(fs.readFileSync(new URL('../src/config/ventanasPrueba.json', import.meta.url), 'utf8'));

const ROUTES = [
  // Landing
  {
    path: '/',
    title: 'XPEAK | Contratar DJs, Staff y Profesionales de Eventos',
    desc: 'Encuentra y contrata DJ, fotógrafo, camarero y staff para eventos y bodas en España. Profesionales verificados y Flash Booking.',
    ogTitle: 'XPEAK | Contratar DJs, Staff y Profesionales de Eventos',
    ogDesc: 'Contrata DJs, fotógrafos, staff de sala y profesionales verificados para tus eventos en España. Flash Booking para urgencias.',
    ogType: 'website',
  },
  // Category landings
  {
    path: '/contratar-dj',
    // Mismo título y descripción que TITULO_DJ/DESC_DJ de CategoryLanding.tsx (8 nov 2026).
    title: 'Contratar DJ en España: precios reales y DJs verificados | XPEAK',
    desc: 'Contratar DJ para boda, fiesta o evento de empresa en España. DJs con foto, estilos y precio por hora: pide DJ para tu fecha y habla con ellos por el chat.',
    ogTitle: 'Contratar DJ en España: precios reales y DJs verificados',
    ogDesc: 'Contratar DJ para boda, fiesta o evento de empresa en España. DJs con foto, estilos y precio por hora: pide DJ para tu fecha y habla con ellos por el chat.',
    ogType: 'website',
  },
  {
    path: '/contratar-staff',
    title: 'Contratar Staff de Eventos | XPEAK',
    desc: 'Contrata staff profesional para tus eventos: hostesses, relaciones públicas, promotores y personal de sala. Flash Booking disponible.',
    ogTitle: 'Contratar Staff de Eventos en España | XPEAK',
    ogDesc: 'Directorio de staff profesional: hostesses, RRPP, camareros de sala. Flash Booking y contratos digitales.',
    ogType: 'website',
  },
  {
    path: '/contratar-fotografo',
    title: 'Contratar Fotógrafo de Eventos | XPEAK',
    desc: 'Contrata fotógrafos y videógrafos especializados en eventos nocturnos, festivales y celebraciones. Perfiles verificados, entrega rápida.',
    ogTitle: 'Contratar Fotógrafo de Eventos en España | XPEAK',
    ogDesc: 'Fotógrafos y videógrafos verificados para clubs, festivales y eventos privados. Flash Booking disponible.',
    ogType: 'website',
  },
  {
    path: '/contratar-camareros',
    title: 'Contratar Camareros para Eventos | XPEAK',
    desc: 'Contrata camareros y personal de servicio para bodas, eventos corporativos y hostelería nocturna. Perfiles verificados, contratos automáticos.',
    ogTitle: 'Contratar Camareros para Eventos en España | XPEAK',
    ogDesc: 'Camareros y personal de hostelería verificados. Bodas, eventos corporativos y hostelería nocturna. Flash Booking disponible.',
    ogType: 'website',
  },
  {
    path: '/contratar-catering',
    title: 'Contratar Catering para Eventos | XPEAK',
    desc: 'Contrata catering y personal de servicio para bodas, eventos corporativos y celebraciones privadas en España. Perfiles verificados.',
    ogTitle: 'Contratar Catering para Eventos en España | XPEAK',
    ogDesc: 'Catering profesional para bodas y eventos. Directorio verificado. Flash Booking disponible.',
    ogType: 'website',
  },
  {
    path: '/contratar-maquillaje',
    title: 'Contratar Maquillador para Eventos | XPEAK',
    desc: 'Contrata maquilladores artísticos para eventos, shows y actuaciones en España. Perfiles verificados.',
    ogTitle: 'Contratar Maquillador para Eventos en España | XPEAK',
    ogDesc: 'Maquilladores para shows, clubs y eventos. Directorio verificado. Flash Booking disponible.',
    ogType: 'website',
  },
  {
    path: '/contratar-peluqueria',
    title: 'Peluquería a Domicilio | XPEAK',
    desc: 'Encuentra peluquera a domicilio cerca de ti en España. Corte, color, peinados de novia y recogidos, para eventos o para el día a día. Perfiles verificados.',
    ogTitle: 'Peluquería a Domicilio Cerca de Ti | XPEAK',
    ogDesc: 'Peluqueras y peluqueros a domicilio en toda España. Para bodas, eventos o el día a día. Directorio verificado.',
    ogType: 'website',
  },
  {
    path: '/contratar-promotores',
    title: 'Contratar Promotores de Eventos | XPEAK',
    desc: 'Contrata promotores, RRPP y coordinadores de acceso para clubs, festivales y eventos privados en España. Perfiles verificados.',
    ogTitle: 'Contratar Promotores de Eventos en España | XPEAK',
    ogDesc: 'Promotores y RRPP verificados para clubs y festivales. Flash Booking disponible.',
    ogType: 'website',
  },
  {
    path: '/contratar-vestuario',
    title: 'Contratar Estilista de Eventos | XPEAK',
    desc: 'Contrata diseñadores de vestuario, estilistas y técnicos de moda para shows, actuaciones y eventos en España. Perfiles verificados.',
    ogTitle: 'Contratar Estilista y Vestuario para Eventos | XPEAK',
    ogDesc: 'Estilistas y diseñadores de vestuario para shows y eventos. Directorio verificado. Flash Booking disponible.',
    ogType: 'website',
  },
  // City landings — DJ
  {
    path: '/comunion/contratar-dj',
    // Mismo título y descripción que DJ_OCASIONES en components/DjOcasionMadrid.tsx (25 nov 2026).
    title: 'DJ y discomóvil para comuniones en Madrid: precios y disponibilidad | XPEAK',
    desc: 'DJs y discomóviles para comuniones en Madrid con su precio por hora, estilos y fotos. Mira cuánto cuesta y pide presupuesto para la fecha de la comunión.',
    ogTitle: 'DJ y discomóvil para comuniones en Madrid: precios y disponibilidad',
    ogDesc: 'DJs y discomóviles para comuniones en Madrid con su precio por hora, estilos y fotos. Mira cuánto cuesta y pide presupuesto para la fecha de la comunión.',
    ogType: 'website',
  },
  {
    path: '/boda/contratar-dj',
    // Mismo título y descripción que DJ_OCASIONES en components/DjOcasionMadrid.tsx (25 nov 2026).
    title: 'DJ para bodas: precios reales, fotos y DJs por ciudad | XPEAK',
    desc: 'DJs para bodas en España con su precio por hora, estilos y fotos. Mira cuánto cuesta un DJ de boda y pide presupuesto a los que tienen tu fecha libre.',
    ogTitle: 'DJ para bodas: precios reales, fotos y DJs por ciudad',
    ogDesc: 'DJs para bodas en España con su precio por hora, estilos y fotos. Mira cuánto cuesta un DJ de boda y pide presupuesto a los que tienen tu fecha libre.',
    ogType: 'website',
  },
  {
    path: '/evento-empresa/contratar-dj',
    // Mismo título y descripción que DJ_OCASIONES en components/DjOcasionMadrid.tsx (25 nov 2026).
    title: 'DJ para eventos de empresa en Madrid: precios y disponibilidad | XPEAK',
    desc: 'DJs para cenas de empresa, afterworks, presentaciones y fiestas de Navidad en Madrid, con su precio por hora. Pide presupuesto con factura.',
    ogTitle: 'DJ para eventos de empresa en Madrid: precios y disponibilidad',
    ogDesc: 'DJs para cenas de empresa, afterworks, presentaciones y fiestas de Navidad en Madrid, con su precio por hora. Pide presupuesto con factura.',
    ogType: 'website',
  },
  {
    path: '/fiesta-privada/contratar-dj',
    // Mismo título y descripción que DJ_OCASIONES en components/DjOcasionMadrid.tsx (25 nov 2026).
    title: 'DJ para fiestas privadas en Madrid: precios y disponibilidad | XPEAK',
    desc: 'DJs para fiestas privadas en Madrid: en casa, en finca, en un ático o en un local. Mira su precio por hora y estilos y pide presupuesto.',
    ogTitle: 'DJ para fiestas privadas en Madrid: precios y disponibilidad',
    ogDesc: 'DJs para fiestas privadas en Madrid: en casa, en finca, en un ático o en un local. Mira su precio por hora y estilos y pide presupuesto.',
    ogType: 'website',
  },
  {
    path: '/cumpleanos',
    // Mismo título y descripción que Helmet en src/pages/CumpleanosHub.tsx (17 dic 2026).
    title: 'Cumpleaños en Madrid y Barcelona: DJ, fotógrafo y animador | XPEAK',
    desc: 'Contrata DJ, fotógrafo, animador o mago para tu cumpleaños en Madrid y Barcelona. Perfiles con foto y tarifa publicada. Pide presupuesto sin registrarte.',
    ogTitle: 'Cumpleaños en Madrid y Barcelona: DJ, fotógrafo y animador',
    ogDesc: 'Contrata DJ, fotógrafo, animador o mago para tu cumpleaños en Madrid y Barcelona. Perfiles con foto y tarifa publicada. Pide presupuesto sin registrarte.',
    ogType: 'website',
  },
  {
    path: '/cumpleanos/contratar-dj/barcelona',
    // Mismo título y descripción que DJ_OCASIONES (cumpleanos) adaptado a Barcelona en components/DjOcasionMadrid.tsx.
    title: 'DJ para cumpleaños en Barcelona: precios y disponibilidad | XPEAK',
    desc: 'DJs para cumpleaños en Barcelona: 18 años, 30, 40, 50 o fiesta familiar. Mira su precio por hora y estilos y pide presupuesto para tu fecha.',
    ogTitle: 'DJ para cumpleaños en Barcelona: precios y disponibilidad',
    ogDesc: 'DJs para cumpleaños en Barcelona: 18 años, 30, 40, 50 o fiesta familiar. Mira su precio por hora y estilos y pide presupuesto para tu fecha.',
    ogType: 'website',
  },
  {
    path: '/fiesta-privada/contratar-dj/barcelona',
    title: 'DJ para fiestas privadas en Barcelona: precios y disponibilidad | XPEAK',
    desc: 'DJs para fiestas privadas en Barcelona: en casa, en finca, en un ático o en un local. Mira su precio por hora y estilos y pide presupuesto.',
    ogTitle: 'DJ para fiestas privadas en Barcelona: precios y disponibilidad',
    ogDesc: 'DJs para fiestas privadas en Barcelona: en casa, en finca, en un ático o en un local. Mira su precio por hora y estilos y pide presupuesto.',
    ogType: 'website',
  },
  {
    path: '/cumpleanos/contratar-dj',
    // Mismo título y descripción que DJ_OCASIONES en components/DjOcasionMadrid.tsx (25 nov 2026).
    title: 'DJ para cumpleaños en Madrid: precios y disponibilidad | XPEAK',
    desc: 'DJs para cumpleaños en Madrid: 18 años, 30, 40, 50 o fiesta familiar. Mira su precio por hora y estilos y pide presupuesto para tu fecha.',
    ogTitle: 'DJ para cumpleaños en Madrid: precios y disponibilidad',
    ogDesc: 'DJs para cumpleaños en Madrid: 18 años, 30, 40, 50 o fiesta familiar. Mira su precio por hora y estilos y pide presupuesto para tu fecha.',
    ogType: 'website',
  },
  {
    path: '/contratar-dj/madrid',
    // Mismo título y descripción que tituloCompleto/descCompleta de CityLanding.tsx (19 oct 2026; 21 dic: «Contratar DJ en Madrid» delante, el cumpleaños va en /cumpleanos/contratar-dj).
    title: 'Contratar DJ en Madrid: precios, fotos y sesiones reales | XPEAK',
    desc: 'DJs y discos móviles de Madrid con foto, precio por hora y las sesiones que suben ellos mismos. Para cumpleaños, fiestas, bodas y empresas. Pedirlo es gratis.',
    ogTitle: 'Contratar DJ en Madrid: precios, fotos y sesiones reales',
    ogDesc: 'DJs y discos móviles de Madrid con foto, precio por hora y las sesiones que suben ellos mismos. Para cumpleaños, fiestas, bodas y empresas. Pedirlo es gratis.',
    ogType: 'website',
  },
  {
    path: '/contratar-dj/barcelona',
    // Mismo título y descripción que tituloCompleto/descCompleta de CityLanding.tsx (3 nov 2026).
    title: 'DJ en Barcelona para bodas, fiestas y empresas: precios y disponibilidad | XPEAK',
    desc: 'DJs en Barcelona con su precio por hora, estilos y fotos. Pide presupuesto para tu boda, cumpleaños, fiesta de empresa o evento privado.',
    ogTitle: 'DJ en Barcelona para bodas, fiestas y empresas: precios y disponibilidad',
    ogDesc: 'DJs en Barcelona con su precio por hora, estilos y fotos. Pide presupuesto para tu boda, cumpleaños, fiesta de empresa o evento privado.',
    ogType: 'website',
  },
  {
    path: '/contratar-dj/valencia',
    title: 'Contratar DJ en Valencia | XPEAK | DJs verificados',
    desc: 'Contrata DJs profesionales en Valencia para clubs, festivales, bodas y eventos privados. Flash Booking para urgencias.',
    ogTitle: 'Contratar DJ en Valencia | XPEAK',
    ogDesc: 'Directorio de DJs verificados en Valencia. Flash Booking, contratos digitales.',
    ogType: 'website',
  },
  {
    path: '/contratar-dj/sevilla',
    title: 'Contratar DJ en Sevilla | XPEAK | DJs verificados',
    desc: 'Contrata DJs profesionales en Sevilla para clubs, festivales, bodas y eventos privados. Flash Booking para urgencias.',
    ogTitle: 'Contratar DJ en Sevilla | XPEAK',
    ogDesc: 'Directorio de DJs verificados en Sevilla. Flash Booking, contratos digitales.',
    ogType: 'website',
  },
  // City landings — Camareros
  {
    path: '/contratar-camareros/madrid',
    title: 'Contratar Camareros en Madrid | XPEAK | Personal de hostelería verificado',
    desc: 'Contrata camareros y personal de hostelería en Madrid para bodas, eventos corporativos y hostelería nocturna. Flash Booking disponible.',
    ogTitle: 'Contratar Camareros en Madrid | XPEAK',
    ogDesc: 'Camareros verificados en Madrid. Flash Booking para cubrir eventos urgentes.',
    ogType: 'website',
  },
  {
    path: '/contratar-camareros/barcelona',
    title: 'Contratar Camareros en Barcelona | XPEAK | Personal de hostelería verificado',
    desc: 'Contrata camareros y personal de hostelería en Barcelona para bodas, eventos corporativos y hostelería nocturna. Flash Booking disponible.',
    ogTitle: 'Contratar Camareros en Barcelona | XPEAK',
    ogDesc: 'Camareros verificados en Barcelona. Flash Booking para cubrir eventos urgentes.',
    ogType: 'website',
  },
  // City landings — Fotógrafo
  {
    path: '/contratar-fotografo/madrid',
    title: 'Contratar Fotógrafo en Madrid | XPEAK | Fotógrafos de eventos verificados',
    desc: 'Contrata fotógrafos profesionales en Madrid para bodas, eventos nocturnos y corporativos. Pack foto+vídeo disponible. Flash Booking.',
    ogTitle: 'Contratar Fotógrafo en Madrid | XPEAK',
    ogDesc: 'Fotógrafos verificados en Madrid para bodas y eventos. Flash Booking disponible.',
    ogType: 'website',
  },
  {
    path: '/contratar-fotografo/barcelona',
    title: 'Contratar Fotógrafo en Barcelona | XPEAK | Fotógrafos de eventos verificados',
    desc: 'Contrata fotógrafos profesionales en Barcelona para bodas, eventos nocturnos y corporativos. Pack foto+vídeo disponible. Flash Booking.',
    ogTitle: 'Contratar Fotógrafo en Barcelona | XPEAK',
    ogDesc: 'Fotógrafos verificados en Barcelona para bodas y eventos. Flash Booking disponible.',
    ogType: 'website',
  },
  // City landings — Catering
  {
    path: '/contratar-catering/madrid',
    title: 'Contratar Catering en Madrid | XPEAK | Catering para bodas y eventos',
    desc: 'Contrata catering profesional en Madrid para bodas, eventos corporativos y celebraciones privadas. Menús personalizados.',
    ogTitle: 'Contratar Catering en Madrid | XPEAK',
    ogDesc: 'Catering profesional en Madrid para bodas y eventos. Menús personalizados.',
    ogType: 'website',
  },
  {
    path: '/contratar-catering/barcelona',
    title: 'Contratar Catering en Barcelona | XPEAK | Catering para bodas y eventos',
    desc: 'Contrata catering profesional en Barcelona para bodas, eventos corporativos y celebraciones privadas. Menús personalizados.',
    ogTitle: 'Contratar Catering en Barcelona | XPEAK',
    ogDesc: 'Catering profesional en Barcelona para bodas y eventos. Menús personalizados.',
    ogType: 'website',
  },
  // Disco móvil — genérica + ciudades
  {
    path: '/contratar-disco-movil',
    title: 'Alquiler de Disco Móvil con DJ: Bodas y Fiestas | XPEAK',
    desc: 'Alquiler de disco móvil profesional para bodas, comuniones y fiestas privadas en España. DJ + sonido + luces + efectos incluidos. Flash Booking.',
    ogTitle: 'Contratar Disco Móvil en España | XPEAK',
    ogDesc: 'DJ con equipo completo para bodas, comuniones y fiestas privadas. Flash Booking disponible.',
    ogType: 'website',
  },
  {
    path: '/contratar-disco-movil/madrid',
    title: 'Contratar Disco Móvil en Madrid | XPEAK | DJ con equipo para bodas',
    desc: 'Contrata disco móvil en Madrid: DJ profesional con equipo de sonido, luces y efectos para bodas, comuniones y fiestas privadas. Flash Booking.',
    ogTitle: 'Contratar Disco Móvil en Madrid | XPEAK',
    ogDesc: 'Disco móvil profesional en Madrid para bodas y eventos. Equipo completo incluido.',
    ogType: 'website',
  },
  {
    path: '/contratar-disco-movil/barcelona',
    title: 'Contratar Disco Móvil en Barcelona | XPEAK | DJ con equipo para bodas',
    desc: 'Contrata disco móvil en Barcelona: DJ profesional con equipo de sonido, luces y efectos para bodas, comuniones y fiestas privadas. Flash Booking.',
    ogTitle: 'Contratar Disco Móvil en Barcelona | XPEAK',
    ogDesc: 'Disco móvil profesional en Barcelona para bodas y eventos. Equipo completo incluido.',
    ogType: 'website',
  },
  {
    path: '/contratar-disco-movil/valencia',
    title: 'Contratar Disco Móvil en Valencia | XPEAK | DJ con equipo para bodas',
    desc: 'Contrata disco móvil en Valencia: DJ profesional con equipo de sonido, luces y efectos para bodas, comuniones y fiestas privadas. Flash Booking.',
    ogTitle: 'Contratar Disco Móvil en Valencia | XPEAK',
    ogDesc: 'Disco móvil profesional en Valencia para bodas y eventos. Equipo completo incluido.',
    ogType: 'website',
  },
  {
    path: '/contratar-disco-movil/sevilla',
    title: 'Contratar Disco Móvil en Sevilla | XPEAK | DJ con equipo para bodas',
    desc: 'Contrata disco móvil en Sevilla: DJ profesional con equipo de sonido, luces y efectos para bodas, comuniones y fiestas privadas. Flash Booking.',
    ogTitle: 'Contratar Disco Móvil en Sevilla | XPEAK',
    ogDesc: 'Disco móvil profesional en Sevilla para bodas y eventos. Equipo completo incluido.',
    ogType: 'website',
  },
  // City landings — Staff
  {
    path: '/contratar-staff/madrid',
    title: 'Contratar Staff de Eventos en Madrid | XPEAK | Hostesses y RRPP verificados',
    desc: 'Contrata staff profesional en Madrid: hostesses, RRPP, promotores y personal de sala para clubs y eventos. Flash Booking disponible.',
    ogTitle: 'Contratar Staff de Eventos en Madrid | XPEAK',
    ogDesc: 'Staff verificado en Madrid. Hostesses, RRPP y promotores. Flash Booking disponible.',
    ogType: 'website',
  },
  {
    path: '/contratar-staff/barcelona',
    title: 'Contratar Staff de Eventos en Barcelona | XPEAK | Hostesses y RRPP verificados',
    desc: 'Contrata staff profesional en Barcelona: hostesses, RRPP, promotores y personal de sala para clubs y eventos. Flash Booking disponible.',
    ogTitle: 'Contratar Staff de Eventos en Barcelona | XPEAK',
    ogDesc: 'Staff verificado en Barcelona. Hostesses, RRPP y promotores. Flash Booking disponible.',
    ogType: 'website',
  },
  // Blogs
  {
    // Faltaba: el post existía (App.tsx + blogPosts.ts + sitemap) pero sin
    // entrada aquí no se generaba dist/…/index.html y Vercel lo servía con 404.
    path: '/blog/peluqueria-domicilio-eventos-precio',
    title: 'Peluquería a domicilio para eventos: precios 2027 | XPEAK',
    desc: 'Cuánto cobra una peluquera a domicilio para bodas, eventos corporativos y el día a día en España 2027. Precios por servicio y qué incluye cada paquete.',
    ogTitle: 'Peluquería a domicilio para eventos: precios 2027',
    ogDesc: 'Cuánto cobra una peluquera a domicilio para bodas y eventos en España 2027. Precios por servicio y qué incluye cada paquete.',
    ogType: 'article',
  },
  {
    path: '/blog/cuanto-cobra-un-dj-en-espana',
    title: '¿Cuánto cobra un DJ en 2027? Tabla por hora, boda y ciudad | XPEAK',
    desc: '¿Cuánto cobra un DJ? Depende de las horas, la ciudad y la experiencia. Mira la tabla con precios reales y qué incluye cada tarifa antes de contratar.',
    ogTitle: '¿Cuánto cobra un DJ en 2027? Tabla por hora, boda y ciudad',
    ogDesc: '¿Cuánto cobra un DJ? Depende de las horas, la ciudad y la experiencia. Mira la tabla con precios reales y qué incluye cada tarifa antes de contratar.',
    ogType: 'article',
  },
  {
    path: '/blog/mejores-plataformas-contratar-dj-espana',
    title: 'Plataformas para contratar un DJ para tu fiesta o cumpleaños (2027) | XPEAK',
    desc: 'Dónde contratar un DJ para un cumpleaños o una fiesta: directorios, portales de bodas, agencias, redes y recomendaciones. Precios y en qué fijarte.',
    ogTitle: 'Plataformas para contratar un DJ para tu fiesta (2027)',
    ogDesc: 'Directorios, agencias, redes o recomendaciones: qué opción encaja con tu cumpleaños y cuánto cuesta.',
    ogType: 'article',
  },
  {
    path: '/blog/limpieza-despues-de-un-evento',
    title: 'Limpieza después de un evento: qué incluye y cómo pedir presupuesto (2027) | XPEAK',
    desc: 'Cuánto cuesta la hora de limpieza según las tarifas publicadas, qué se recoge antes, durante y después de un evento y qué datos dar para que te den precio.',
    ogTitle: 'Limpieza después de un evento: qué incluye y cómo pedir presupuesto (2027)',
    ogDesc: 'Cuánto cuesta la hora de limpieza según las tarifas publicadas, qué se recoge antes, durante y después de un evento y qué datos dar para que te den precio.',
    ogType: 'article',
  },
  {
    path: '/blog/cuanto-cobra-un-camarero-de-eventos',
    title: 'Cuánto cobra un camarero de eventos por horas en España (2027) | XPEAK',
    desc: 'Guía completa de precios de camareros para eventos en España 2027: bodas, empresas y fiestas privadas. Cuánto cobran y cuántos necesitas contratar.',
    ogTitle: 'Cuánto cobra un camarero de eventos en España 2027 | XPEAK',
    ogDesc: 'Tarifas de camareros para eventos en España. Bodas, corporativo y hostelería nocturna. Guía completa 2027.',
    ogType: 'article',
  },
  {
    path: '/blog/cuantos-camareros-necesito-para-mi-boda',
    title: 'Cuántos camareros necesito para mi boda: guía definitiva 2027 | XPEAK',
    desc: 'Para una cena sentada, un camarero cada 10-15 invitados; en el cóctel, uno cada 25-35. Cuántos salen para 60, 100, 150 y 200 personas y lo que cuestan.',
    ogTitle: 'Cuántos camareros necesito para mi boda 2027 | XPEAK',
    ogDesc: 'Para una cena sentada, un camarero cada 10-15 invitados; en el cóctel, uno cada 25-35. Cuántos salen para 60, 100, 150 y 200 personas y lo que cuestan.',
    ogType: 'article',
  },
  {
    path: '/blog/dj-para-bodas-vs-discoteca',
    title: 'DJ de boda y DJ de discoteca: diferencias 2027 | XPEAK',
    desc: 'Un DJ de boda habla por el micro, trae su equipo y pone de todo. El de discoteca mezcla un estilo con el equipo de la sala. Diferencias y precios de 2027.',
    ogTitle: 'DJ de boda y DJ de discoteca: diferencias 2027 | XPEAK',
    ogDesc: 'Un DJ de boda habla por el micro, trae su equipo y pone de todo. El de discoteca mezcla un estilo con el equipo de la sala. Diferencias y precios de 2027.',
    ogType: 'article',
  },
  {
    path: '/blog/cuanto-cuesta-una-boda-en-espana',
    title: '¿Cuánto cuesta una boda en España en 2027? Presupuesto completo | XPEAK',
    desc: 'Una boda en España cuesta de media 32.355 € según Raisin. Cuánto vale la música, qué preguntar en cada partida y cinco formas de gastar menos.',
    ogTitle: '¿Cuánto cuesta una boda en España en 2027? Guía completa',
    ogDesc: 'Una boda en España cuesta de media 32.355 € según Raisin. Cuánto vale la música, qué preguntar en cada partida y cinco formas de gastar menos.',
    ogType: 'article',
  },
  // DJ por ciudad — adicionales
  { path: '/contratar-dj/malaga',    title: 'Contratar DJ en Málaga | XPEAK | DJs verificados',    desc: 'Contrata DJs profesionales en Málaga para clubs, festivales, bodas y eventos privados. Flash Booking para urgencias.',                     ogTitle: 'Contratar DJ en Málaga | XPEAK',    ogDesc: 'Directorio de DJs verificados en Málaga. Flash Booking, contratos digitales.',    ogType: 'website' },
  { path: '/contratar-dj/bilbao',    title: 'Contratar DJ en Bilbao | XPEAK | DJs verificados',    desc: 'Contrata DJs profesionales en Bilbao para clubs, festivales, bodas y eventos privados. Flash Booking para urgencias.',                     ogTitle: 'Contratar DJ en Bilbao | XPEAK',    ogDesc: 'Directorio de DJs verificados en Bilbao. Flash Booking, contratos digitales.',    ogType: 'website' },
  { path: '/contratar-dj/zaragoza',  title: 'Contratar DJ en Zaragoza | XPEAK | DJs verificados',  desc: 'Contrata DJs profesionales en Zaragoza para clubs, festivales, bodas y eventos privados. Flash Booking para urgencias.',                   ogTitle: 'Contratar DJ en Zaragoza | XPEAK',  ogDesc: 'Directorio de DJs verificados en Zaragoza. Flash Booking, contratos digitales.',  ogType: 'website' },
  { path: '/contratar-dj/murcia',    title: 'Contratar DJ en Murcia | XPEAK | DJs verificados',    desc: 'Contrata DJs profesionales en Murcia para clubs, festivales, bodas y eventos privados. Flash Booking para urgencias.',                     ogTitle: 'Contratar DJ en Murcia | XPEAK',    ogDesc: 'Directorio de DJs verificados en Murcia. Flash Booking, contratos digitales.',    ogType: 'website' },
  { path: '/contratar-dj/palma',     title: 'Contratar DJ en Palma | XPEAK | DJs verificados',     desc: 'Contrata DJs profesionales en Palma de Mallorca para clubs, eventos privados y bodas. Flash Booking para urgencias.',                    ogTitle: 'Contratar DJ en Palma | XPEAK',     ogDesc: 'Directorio de DJs verificados en Palma de Mallorca. Flash Booking, contratos digitales.', ogType: 'website' },
  { path: '/contratar-dj/ibiza',     title: 'Contratar DJ en Ibiza | XPEAK | DJs verificados',     desc: 'Contrata DJs profesionales en Ibiza para clubs internacionales, fiestas privadas y eventos exclusivos. Flash Booking para urgencias.',   ogTitle: 'Contratar DJ en Ibiza | XPEAK',     ogDesc: 'Directorio de DJs verificados en Ibiza. Flash Booking para clubs y eventos VIP.',  ogType: 'website' },

  // Camareros por ciudad — adicionales
  { path: '/contratar-camareros/valencia', title: 'Contratar Camareros en Valencia | XPEAK | Personal de hostelería verificado',  desc: 'Contrata camareros y personal de hostelería en Valencia para bodas, eventos corporativos y hostelería nocturna. Flash Booking disponible.',  ogTitle: 'Contratar Camareros en Valencia | XPEAK',  ogDesc: 'Camareros verificados en Valencia. Flash Booking para cubrir eventos urgentes.',  ogType: 'website' },
  { path: '/contratar-camareros/sevilla',  title: 'Contratar Camareros en Sevilla | XPEAK | Personal de hostelería verificado',   desc: 'Contrata camareros y personal de hostelería en Sevilla para bodas, eventos corporativos y hostelería nocturna. Flash Booking disponible.',   ogTitle: 'Contratar Camareros en Sevilla | XPEAK',   ogDesc: 'Camareros verificados en Sevilla. Flash Booking para cubrir eventos urgentes.',   ogType: 'website' },
  { path: '/contratar-camareros/malaga',   title: 'Contratar Camareros en Málaga | XPEAK | Personal de hostelería verificado',    desc: 'Contrata camareros y personal de hostelería en Málaga para bodas, eventos corporativos y hostelería nocturna. Flash Booking disponible.',    ogTitle: 'Contratar Camareros en Málaga | XPEAK',    ogDesc: 'Camareros verificados en Málaga. Flash Booking para cubrir eventos urgentes.',    ogType: 'website' },
  { path: '/contratar-camareros/bilbao',   title: 'Contratar Camareros en Bilbao | XPEAK | Personal de hostelería verificado',    desc: 'Contrata camareros y personal de hostelería en Bilbao para bodas, eventos corporativos y hostelería nocturna. Flash Booking disponible.',    ogTitle: 'Contratar Camareros en Bilbao | XPEAK',    ogDesc: 'Camareros verificados en Bilbao. Flash Booking para cubrir eventos urgentes.',    ogType: 'website' },
  { path: '/contratar-camareros/zaragoza', title: 'Contratar Camareros en Zaragoza | XPEAK | Personal de hostelería verificado', desc: 'Contrata camareros y personal de hostelería en Zaragoza para bodas, eventos corporativos y hostelería nocturna. Flash Booking disponible.', ogTitle: 'Contratar Camareros en Zaragoza | XPEAK', ogDesc: 'Camareros verificados en Zaragoza. Flash Booking para cubrir eventos urgentes.', ogType: 'website' },
  { path: '/contratar-camareros/murcia',   title: 'Contratar Camareros en Murcia | XPEAK | Personal de hostelería verificado',   desc: 'Contrata camareros y personal de hostelería en Murcia para bodas, eventos corporativos y hostelería nocturna. Flash Booking disponible.',   ogTitle: 'Contratar Camareros en Murcia | XPEAK',   ogDesc: 'Camareros verificados en Murcia. Flash Booking para cubrir eventos urgentes.',   ogType: 'website' },
  { path: '/contratar-camareros/palma',    title: 'Contratar Camareros en Palma | XPEAK | Personal de hostelería verificado',    desc: 'Contrata camareros y personal de hostelería en Palma de Mallorca para bodas y eventos privados. Flash Booking disponible.',                   ogTitle: 'Contratar Camareros en Palma | XPEAK',    ogDesc: 'Camareros verificados en Palma. Flash Booking para cubrir eventos urgentes.',    ogType: 'website' },
  { path: '/contratar-camareros/ibiza',    title: 'Contratar Camareros en Ibiza | XPEAK | Personal de hostelería verificado',    desc: 'Contrata camareros y personal de hostelería en Ibiza para eventos privados, fiestas VIP y clubs exclusivos. Flash Booking disponible.',        ogTitle: 'Contratar Camareros en Ibiza | XPEAK',    ogDesc: 'Camareros verificados en Ibiza. Flash Booking para eventos VIP y clubs.',        ogType: 'website' },

  // Staff por ciudad — adicionales
  { path: '/contratar-staff/valencia',  title: 'Contratar Staff de Eventos en Valencia | XPEAK | Hostesses y RRPP verificados',  desc: 'Contrata staff profesional en Valencia: hostesses, RRPP, promotores y personal de sala para clubs y eventos. Flash Booking disponible.',  ogTitle: 'Contratar Staff de Eventos en Valencia | XPEAK',  ogDesc: 'Staff verificado en Valencia. Hostesses, RRPP y promotores. Flash Booking disponible.',  ogType: 'website' },
  { path: '/contratar-staff/sevilla',   title: 'Contratar Staff de Eventos en Sevilla | XPEAK | Hostesses y RRPP verificados',   desc: 'Contrata staff profesional en Sevilla: hostesses, RRPP, promotores y personal de sala para clubs y eventos. Flash Booking disponible.',   ogTitle: 'Contratar Staff de Eventos en Sevilla | XPEAK',   ogDesc: 'Staff verificado en Sevilla. Hostesses, RRPP y promotores. Flash Booking disponible.',   ogType: 'website' },
  { path: '/contratar-staff/malaga',    title: 'Contratar Staff de Eventos en Málaga | XPEAK | Hostesses y RRPP verificados',    desc: 'Contrata staff profesional en Málaga: hostesses, RRPP, promotores y personal de sala para clubs y eventos. Flash Booking disponible.',    ogTitle: 'Contratar Staff de Eventos en Málaga | XPEAK',    ogDesc: 'Staff verificado en Málaga. Hostesses, RRPP y promotores. Flash Booking disponible.',    ogType: 'website' },
  { path: '/contratar-staff/bilbao',    title: 'Contratar Staff de Eventos en Bilbao | XPEAK | Hostesses y RRPP verificados',    desc: 'Contrata staff profesional en Bilbao: hostesses, RRPP, promotores y personal de sala para clubs y eventos. Flash Booking disponible.',    ogTitle: 'Contratar Staff de Eventos en Bilbao | XPEAK',    ogDesc: 'Staff verificado en Bilbao. Hostesses, RRPP y promotores. Flash Booking disponible.',    ogType: 'website' },
  { path: '/contratar-staff/zaragoza',  title: 'Contratar Staff de Eventos en Zaragoza | XPEAK | Hostesses y RRPP verificados',  desc: 'Contrata staff profesional en Zaragoza: hostesses, RRPP, promotores y personal de sala para clubs y eventos. Flash Booking disponible.',  ogTitle: 'Contratar Staff de Eventos en Zaragoza | XPEAK',  ogDesc: 'Staff verificado en Zaragoza. Hostesses, RRPP y promotores. Flash Booking disponible.',  ogType: 'website' },
  { path: '/contratar-staff/murcia',    title: 'Contratar Staff de Eventos en Murcia | XPEAK | Hostesses y RRPP verificados',    desc: 'Contrata staff profesional en Murcia: hostesses, RRPP, promotores y personal de sala para clubs y eventos. Flash Booking disponible.',    ogTitle: 'Contratar Staff de Eventos en Murcia | XPEAK',    ogDesc: 'Staff verificado en Murcia. Hostesses, RRPP y promotores. Flash Booking disponible.',    ogType: 'website' },
  { path: '/contratar-staff/palma',     title: 'Contratar Staff de Eventos en Palma | XPEAK | Hostesses y RRPP verificados',     desc: 'Contrata staff profesional en Palma de Mallorca: hostesses, RRPP, promotores y personal de sala para clubs y eventos. Flash Booking disponible.',     ogTitle: 'Contratar Staff de Eventos en Palma | XPEAK',     ogDesc: 'Staff verificado en Palma. Hostesses, RRPP y promotores para clubs y eventos.',     ogType: 'website' },
  { path: '/contratar-staff/ibiza',     title: 'Contratar Staff de Eventos en Ibiza | XPEAK | Hostesses y RRPP verificados',     desc: 'Contrata staff de primer nivel en Ibiza: hostesses VIP, relaciones públicas y promotores para clubs y eventos exclusivos. Flash Booking disponible.',     ogTitle: 'Contratar Staff de Eventos en Ibiza | XPEAK',     ogDesc: 'Staff VIP verificado en Ibiza. Hostesses, RRPP y promotores para clubs exclusivos.',     ogType: 'website' },

  // Promotores por ciudad — adicionales
  { path: '/contratar-promotores/coruna',   title: 'Contratar Promotores en A Coruña | XPEAK | RRPP y promotores verificados', desc: 'Contrata promotores, RRPP y coordinadores de acceso en A Coruña para clubs, festivales y eventos privados. Perfiles verificados.', ogTitle: 'Contratar Promotores en A Coruña | XPEAK', ogDesc: 'Promotores y RRPP verificados en A Coruña. Flash Booking disponible.', ogType: 'website' },
  { path: '/contratar-promotores/madrid',   title: 'Contratar Promotores en Madrid | XPEAK | RRPP y promotores verificados',   desc: 'Contrata promotores, RRPP y coordinadores de acceso en Madrid para clubs, festivales y eventos privados. Perfiles verificados.',   ogTitle: 'Contratar Promotores en Madrid | XPEAK',   ogDesc: 'Promotores y RRPP verificados en Madrid. Flash Booking disponible.',   ogType: 'website' },
  { path: '/contratar-promotores/barcelona', title: 'Contratar Promotores en Barcelona | XPEAK | RRPP y promotores verificados', desc: 'Contrata promotores, RRPP y coordinadores de acceso en Barcelona para clubs, festivales y eventos privados. Perfiles verificados.', ogTitle: 'Contratar Promotores en Barcelona | XPEAK', ogDesc: 'Promotores y RRPP verificados en Barcelona. Flash Booking disponible.', ogType: 'website' },
  { path: '/contratar-promotores/valencia', title: 'Contratar Promotores en Valencia | XPEAK | RRPP y promotores verificados',  desc: 'Contrata promotores, RRPP y coordinadores de acceso en Valencia para clubs, festivales y eventos privados. Perfiles verificados.',  ogTitle: 'Contratar Promotores en Valencia | XPEAK',  ogDesc: 'Promotores y RRPP verificados en Valencia. Flash Booking disponible.',  ogType: 'website' },
  { path: '/contratar-promotores/sevilla',  title: 'Contratar Promotores en Sevilla | XPEAK | RRPP y promotores verificados',   desc: 'Contrata promotores, RRPP y coordinadores de acceso en Sevilla para clubs, festivales y eventos privados. Perfiles verificados.',   ogTitle: 'Contratar Promotores en Sevilla | XPEAK',   ogDesc: 'Promotores y RRPP verificados en Sevilla. Flash Booking disponible.',   ogType: 'website' },
  { path: '/contratar-promotores/malaga',   title: 'Contratar Promotores en Málaga | XPEAK | RRPP y promotores verificados',    desc: 'Contrata promotores, RRPP y coordinadores de acceso en Málaga para clubs, festivales y eventos privados. Perfiles verificados.',    ogTitle: 'Contratar Promotores en Málaga | XPEAK',    ogDesc: 'Promotores y RRPP verificados en Málaga. Flash Booking disponible.',    ogType: 'website' },

  // Fotógrafo por ciudad — adicionales
  { path: '/contratar-fotografo/valencia', title: 'Contratar Fotógrafo en Valencia | XPEAK | Fotógrafos de eventos verificados', desc: 'Contrata fotógrafos profesionales en Valencia para bodas, eventos nocturnos y corporativos. Pack foto+vídeo disponible. Flash Booking.', ogTitle: 'Contratar Fotógrafo en Valencia | XPEAK', ogDesc: 'Fotógrafos verificados en Valencia para bodas y eventos. Flash Booking disponible.', ogType: 'website' },
  { path: '/contratar-fotografo/sevilla',  title: 'Contratar Fotógrafo en Sevilla | XPEAK | Fotógrafos de eventos verificados',  desc: 'Contrata fotógrafos profesionales en Sevilla para bodas, eventos nocturnos y corporativos. Pack foto+vídeo disponible. Flash Booking.',  ogTitle: 'Contratar Fotógrafo en Sevilla | XPEAK',  ogDesc: 'Fotógrafos verificados en Sevilla para bodas y eventos. Flash Booking disponible.',  ogType: 'website' },
  { path: '/contratar-fotografo/malaga',   title: 'Contratar Fotógrafo en Málaga | XPEAK | Fotógrafos de eventos verificados',   desc: 'Contrata fotógrafos profesionales en Málaga para bodas, eventos nocturnos y corporativos. Pack foto+vídeo disponible. Flash Booking.',   ogTitle: 'Contratar Fotógrafo en Málaga | XPEAK',   ogDesc: 'Fotógrafos verificados en Málaga para bodas y eventos. Flash Booking disponible.',   ogType: 'website' },
  { path: '/contratar-fotografo/bilbao',   title: 'Contratar Fotógrafo en Bilbao | XPEAK | Fotógrafos de eventos verificados',   desc: 'Contrata fotógrafos profesionales en Bilbao para bodas, eventos nocturnos y corporativos. Pack foto+vídeo disponible. Flash Booking.',   ogTitle: 'Contratar Fotógrafo en Bilbao | XPEAK',   ogDesc: 'Fotógrafos verificados en Bilbao para bodas y eventos. Flash Booking disponible.',   ogType: 'website' },
  { path: '/contratar-fotografo/zaragoza', title: 'Contratar Fotógrafo en Zaragoza | XPEAK | Fotógrafos de eventos verificados', desc: 'Contrata fotógrafos profesionales en Zaragoza para bodas, eventos nocturnos y corporativos. Pack foto+vídeo disponible. Flash Booking.', ogTitle: 'Contratar Fotógrafo en Zaragoza | XPEAK', ogDesc: 'Fotógrafos verificados en Zaragoza para bodas y eventos. Flash Booking disponible.', ogType: 'website' },
  { path: '/contratar-fotografo/murcia',   title: 'Contratar Fotógrafo en Murcia | XPEAK | Fotógrafos de eventos verificados',   desc: 'Contrata fotógrafos profesionales en Murcia para bodas, eventos nocturnos y corporativos. Pack foto+vídeo disponible. Flash Booking.',   ogTitle: 'Contratar Fotógrafo en Murcia | XPEAK',   ogDesc: 'Fotógrafos verificados en Murcia para bodas y eventos. Flash Booking disponible.',   ogType: 'website' },
  { path: '/contratar-fotografo/palma',    title: 'Contratar Fotógrafo en Palma | XPEAK | Fotógrafos de eventos verificados',    desc: 'Contrata fotógrafos profesionales en Palma de Mallorca para bodas y eventos exclusivos. Pack foto+vídeo disponible. Flash Booking.',    ogTitle: 'Contratar Fotógrafo en Palma | XPEAK',    ogDesc: 'Fotógrafos verificados en Palma para bodas y eventos. Flash Booking disponible.',    ogType: 'website' },
  { path: '/contratar-fotografo/ibiza',    title: 'Contratar Fotógrafo en Ibiza | XPEAK | Fotógrafos de eventos verificados',    desc: 'Contrata fotógrafos profesionales en Ibiza para eventos exclusivos, clubs y fiestas privadas. Especialistas en fotografía nocturna.',    ogTitle: 'Contratar Fotógrafo en Ibiza | XPEAK',    ogDesc: 'Fotógrafos verificados en Ibiza para eventos y clubs. Flash Booking disponible.',    ogType: 'website' },

  // Catering por ciudad — adicionales
  { path: '/contratar-catering/valencia', title: 'Contratar Catering en Valencia | XPEAK | Catering para bodas y eventos', desc: 'Contrata catering profesional en Valencia para bodas, eventos corporativos y celebraciones privadas. Menús personalizados.', ogTitle: 'Contratar Catering en Valencia | XPEAK', ogDesc: 'Catering profesional en Valencia para bodas y eventos. Menús personalizados.', ogType: 'website' },
  { path: '/contratar-catering/sevilla',  title: 'Contratar Catering en Sevilla | XPEAK | Catering para bodas y eventos',  desc: 'Contrata catering profesional en Sevilla para bodas, eventos corporativos y celebraciones privadas. Menús personalizados.',  ogTitle: 'Contratar Catering en Sevilla | XPEAK',  ogDesc: 'Catering profesional en Sevilla para bodas y eventos. Menús personalizados.',  ogType: 'website' },
  { path: '/contratar-catering/malaga',   title: 'Contratar Catering en Málaga | XPEAK | Catering para bodas y eventos',   desc: 'Contrata catering profesional en Málaga para bodas, eventos corporativos y celebraciones privadas. Menús personalizados.',   ogTitle: 'Contratar Catering en Málaga | XPEAK',   ogDesc: 'Catering profesional en Málaga para bodas y eventos. Menús personalizados.',   ogType: 'website' },
  { path: '/contratar-catering/bilbao',   title: 'Contratar Catering en Bilbao | XPEAK | Catering para bodas y eventos',   desc: 'Contrata catering profesional en Bilbao para bodas, eventos corporativos y celebraciones privadas. Menús personalizados.',   ogTitle: 'Contratar Catering en Bilbao | XPEAK',   ogDesc: 'Catering profesional en Bilbao para bodas y eventos. Menús personalizados.',   ogType: 'website' },
  { path: '/contratar-catering/zaragoza', title: 'Contratar Catering en Zaragoza | XPEAK | Catering para bodas y eventos', desc: 'Contrata catering profesional en Zaragoza para bodas, eventos corporativos y celebraciones privadas. Menús personalizados.', ogTitle: 'Contratar Catering en Zaragoza | XPEAK', ogDesc: 'Catering profesional en Zaragoza para bodas y eventos. Menús personalizados.', ogType: 'website' },
  { path: '/contratar-catering/murcia',   title: 'Contratar Catering en Murcia | XPEAK | Catering para bodas y eventos',   desc: 'Contrata catering profesional en Murcia para bodas, eventos corporativos y celebraciones privadas. Menús personalizados.',   ogTitle: 'Contratar Catering en Murcia | XPEAK',   ogDesc: 'Catering profesional en Murcia para bodas y eventos. Menús personalizados.',   ogType: 'website' },
  { path: '/contratar-catering/palma',    title: 'Contratar Catering en Palma | XPEAK | Catering para bodas y eventos',    desc: 'Contrata catering profesional en Palma de Mallorca para bodas y eventos exclusivos. Menús personalizados.',                    ogTitle: 'Contratar Catering en Palma | XPEAK',    ogDesc: 'Catering profesional en Palma para bodas y eventos. Menús personalizados.',    ogType: 'website' },
  { path: '/contratar-catering/ibiza',    title: 'Contratar Catering en Ibiza | XPEAK | Catering para bodas y eventos',    desc: 'Contrata catering de lujo en Ibiza para bodas, eventos privados exclusivos y fiestas VIP. Menús personalizados.',             ogTitle: 'Contratar Catering en Ibiza | XPEAK',    ogDesc: 'Catering de lujo en Ibiza para eventos privados y bodas. Menús personalizados.',    ogType: 'website' },

  // Disco móvil por ciudad — adicionales
  { path: '/contratar-disco-movil/malaga',   title: 'Contratar Disco Móvil en Málaga | XPEAK | DJ con equipo para bodas',   desc: 'Contrata disco móvil en Málaga: DJ con sonido, luces y efectos para bodas, comuniones y fiestas privadas. Flash Booking.',   ogTitle: 'Contratar Disco Móvil en Málaga | XPEAK',   ogDesc: 'Disco móvil profesional en Málaga para bodas y eventos. Equipo completo.',   ogType: 'website' },
  { path: '/contratar-disco-movil/bilbao',   title: 'Contratar Disco Móvil en Bilbao | XPEAK | DJ con equipo para bodas',   desc: 'Contrata disco móvil en Bilbao: DJ con sonido, luces y efectos para bodas, comuniones y fiestas privadas. Flash Booking.',   ogTitle: 'Contratar Disco Móvil en Bilbao | XPEAK',   ogDesc: 'Disco móvil profesional en Bilbao para bodas y eventos. Equipo completo.',   ogType: 'website' },
  { path: '/contratar-disco-movil/zaragoza', title: 'Contratar Disco Móvil en Zaragoza | XPEAK | DJ con equipo para bodas', desc: 'Contrata disco móvil en Zaragoza: DJ con sonido, luces y efectos para bodas, comuniones y fiestas privadas. Flash Booking.', ogTitle: 'Contratar Disco Móvil en Zaragoza | XPEAK', ogDesc: 'Disco móvil profesional en Zaragoza para bodas y eventos. Equipo completo.', ogType: 'website' },
  { path: '/contratar-disco-movil/murcia',   title: 'Contratar Disco Móvil en Murcia | XPEAK | DJ con equipo para bodas',   desc: 'Contrata disco móvil en Murcia: DJ con sonido, luces y efectos para bodas, comuniones y fiestas privadas. Flash Booking.',   ogTitle: 'Contratar Disco Móvil en Murcia | XPEAK',   ogDesc: 'Disco móvil profesional en Murcia para bodas y eventos. Equipo completo.',   ogType: 'website' },
  { path: '/contratar-disco-movil/palma',    title: 'Contratar Disco Móvil en Palma | XPEAK | DJ con equipo para bodas',    desc: 'Contrata disco móvil en Palma de Mallorca: DJ con sonido, luces y efectos para bodas y fiestas privadas. Flash Booking.',    ogTitle: 'Contratar Disco Móvil en Palma | XPEAK',    ogDesc: 'Disco móvil profesional en Palma para bodas y eventos. Equipo completo.',    ogType: 'website' },
  { path: '/contratar-disco-movil/ibiza',    title: 'Contratar Disco Móvil en Ibiza | XPEAK | DJ con equipo para bodas',    desc: 'Contrata disco móvil en Ibiza: DJ con equipo profesional de sonido y luces para bodas y eventos privados exclusivos. Flash Booking.', ogTitle: 'Contratar Disco Móvil en Ibiza | XPEAK',    ogDesc: 'Disco móvil profesional en Ibiza para bodas y eventos exclusivos.',         ogType: 'website' },

  // Blog — todos los posts
  { path: '/blog', title: 'Blog XPEAK: Guías para contratar profesionales de eventos en España', desc: 'Guías y consejos para contratar DJs, camareros, fotógrafos y staff para eventos en España. Precios, ratios y todo lo que necesitas saber.', ogTitle: 'Blog XPEAK: Guías para eventos en España', ogDesc: 'Guías y consejos para contratar profesionales de eventos en España. Precios y ratios.', ogType: 'website' },
  { path: '/blog/staff-de-discoteca-funciones-y-salario', title: 'Staff de discoteca: funciones, sueldos y cómo contratar (2027) | XPEAK',           desc: 'Qué hace cada puesto de una discoteca y su sueldo mínimo en 2026 según el convenio estatal: barra, sala, puerta, relaciones públicas y DJ residente.',            ogTitle: 'Staff de discoteca: funciones y sueldos 2027',     ogDesc: 'Funciones y sueldos mínimos de 2026 según el convenio de discotecas: barra, sala, puerta, relaciones públicas y DJ.',               ogType: 'article' },
  { path: '/blog/catering-para-eventos-de-empresa',    title: 'Catering para eventos de empresa en España: tipos y precios 2027 | XPEAK',             desc: 'Qué catering pedir para un evento de empresa según la hora: café, comida, cóctel o cena. Precios publicados por persona y qué tiene que venir en el presupuesto.',              ogTitle: 'Catering para eventos de empresa en España: tipos y precios 2027',   ogDesc: 'Qué catering pedir para un evento de empresa según la hora: café, comida, cóctel o cena. Precios publicados por persona y qué tiene que venir en el presupuesto.',                       ogType: 'article' },
  { path: '/blog/cuanto-cuesta-un-food-truck-para-evento', title: '¿Cuánto cuesta un food truck para un evento? Precios 2027 | XPEAK', desc: 'Cuánto cuesta un food truck para una boda o un evento: desde 13,50 € por persona con comida y servicio. Precios con su fuente, la cuenta para 100 y qué se paga aparte.', ogTitle: '¿Cuánto cuesta un food truck para tu evento? Precios 2027', ogDesc: 'Cuánto cuesta un food truck para una boda o un evento: 789 € de media en Madrid y 595 € en Valencia. Precios con su fuente y qué se paga aparte.', ogType: 'article' },
  { path: '/blog/donde-publicar-food-truck-eventos', title: 'Dónde publicar tu food truck para conseguir eventos (2027) | XPEAK', desc: 'Dónde anunciar un food truck para que te llamen de bodas y empresas: qué cobra cada sitio, si pagas por contacto o por mes, y cómo saber si te sale a cuenta.', ogTitle: 'Dónde publicar tu food truck para conseguir eventos (2027)', ogDesc: 'Dónde anunciar un food truck para que te llamen de bodas y empresas: qué cobra cada sitio, si pagas por contacto o por mes, y cómo saber si te sale a cuenta.', ogType: 'article' },
  { path: '/blog/disco-movil-para-comuniones',         title: 'Disco móvil para comuniones: precios y qué incluye en 2027 | XPEAK',                  desc: 'Precio de una disco móvil para comuniones por horas, con su fuente, qué suele incluir y cómo elegir el DJ correcto para tu comunión.',                       ogTitle: 'Disco móvil para comuniones: precios 2027',        ogDesc: 'Precio por horas de una disco móvil para comuniones y qué suele incluir.',           ogType: 'article' },
  { path: '/blog/promotores-de-eventos-que-hacen',     title: 'Promotores de eventos: qué hacen y cuánto cobran en España (2027) | XPEAK',           desc: 'Qué hace un promotor de eventos, qué tipos hay, cuánto cobra en una discoteca según el convenio de 2026 y cómo contar de verdad a quién ha traído cada uno.',          ogTitle: 'Promotores de eventos: qué hacen y cuánto cobran en España (2027)', ogDesc: 'Qué hace un promotor de eventos, qué tipos hay, cuánto cobra en una discoteca según el convenio de 2026 y cómo contar de verdad a quién ha traído cada uno.',               ogType: 'article' },
  { path: '/blog/maquillaje-nupcial-precio-guia',      title: 'Maquillaje de novia: precio en 27 salones (2027) | XPEAK',  desc: 'El maquillaje de novia cuesta de 65 a 145 € en la mitad de los 27 salones consultados. La prueba va aparte: de 40 a 120 €. Qué incluye y cómo elegir.',                ogTitle: 'Maquillaje de novia: precio en 27 salones (2027)',    ogDesc: 'El maquillaje de novia cuesta de 65 a 145 € en la mitad de los 27 salones consultados, sin la prueba.',             ogType: 'article' },
  { path: '/blog/dj-para-cumpleanos-precio', title: 'DJ para cumpleaños: precio 2027 por horas y qué incluye | XPEAK', desc: 'Cuánto cuesta un DJ para un cumpleaños en 2027: precio por horas, solo o con altavoces y luces, qué preguntar y en qué orden va la música de la noche.', ogTitle: 'DJ para cumpleaños: precio 2027 por horas y qué incluye', ogDesc: 'Cuánto cuesta un DJ para un cumpleaños en 2027: precio por horas, solo o con altavoces y luces, qué preguntar y en qué orden va la música de la noche.', ogType: 'article' },
  { path: '/blog/como-organizar-evento-corporativo', title: 'Organizar un evento de empresa: servicios, precios y plazos 2027 | XPEAK', desc: 'Los servicios que necesita un evento de empresa, uno a uno, con precios de 2027, el orden para contratarlos y lo que dice la ley sobre desgravarlo.', ogTitle: 'Organizar un evento de empresa: servicios, precios y plazos 2027', ogDesc: 'Los servicios que necesita un evento de empresa, uno a uno, con precios de 2027, el orden para contratarlos y lo que dice la ley sobre desgravarlo.', ogType: 'article' },
  { path: '/blog/musica-para-bodas-guia', title: 'Música para bodas 2027: DJ, grupo o lista, con precios | XPEAK', desc: 'DJ, grupo, cuarteto o tu propia lista: cuánto cuesta cada uno en 2027, para qué rato de la boda sirve y qué dejar hablado antes de contratar.', ogTitle: 'Música para bodas 2027: DJ, grupo o lista, con precios', ogDesc: 'DJ, grupo, cuarteto o tu propia lista: cuánto cuesta cada uno en 2027, para qué rato de la boda sirve y qué dejar hablado antes de contratar.', ogType: 'article' },
  { path: '/blog/fotografia-eventos-nocturnos', title: 'Fotografía de eventos nocturnos: ajustes y precio en 2027 | XPEAK', desc: 'Qué velocidad, ISO y objetivo usar en una fiesta, un concierto o una discoteca, cuándo usar el flash y lo que se paga por una noche de fotos.', ogTitle: 'Fotografía de eventos nocturnos: ajustes y precio en 2027', ogDesc: 'Qué velocidad, ISO y objetivo usar en una fiesta, un concierto o una discoteca, cuándo usar el flash y lo que se paga por una noche de fotos.', ogType: 'article' },

  // Directorio genérico de profesionales. Sin esta entrada, /descubrir nunca
  // se prerenderizaba y caía en el catch-all de vercel.json que sirve
  // index.html pero fuerza status 404 — Google y cualquier verificador de
  // enlaces (detectado el 21 sep vía mail-tester al enlazarla desde un email)
  // la trataban como página inexistente aunque el contenido cargase bien en
  // el navegador.
  { path: '/navidad', title: 'Especial Navidad: DJs, sonido, luces y catering para tu evento | XPEAK', desc: 'Para una cena de empresa, una fiesta de Navidad o Nochevieja en España: DJs, disco móvil, alquiler de sonido e iluminación, catering, camareros, magos y más. Perfiles reales y contacto directo.', ogTitle: 'Especial Navidad: personal y servicios para tu evento | XPEAK', ogDesc: 'DJs, sonido, luces y catering para tu cena de empresa, fiesta de Navidad o Nochevieja.', ogType: 'website' },
  { path: '/descubrir', title: 'Descubre profesionales para tu evento | XPEAK', desc: 'Directorio de DJs, camareros, fotógrafos y más profesionales para eventos en España. Compara perfiles verificados y contrata desde un mismo carrito.', ogTitle: 'Descubre profesionales para tu evento | XPEAK', ogDesc: 'Directorio de profesionales para eventos en España: DJs, camareros, fotógrafos y más.', ogType: 'website' },
  // Tablón público de la Comunidad. Sin esta entrada responde 404 (ver /descubrir).
  { path: '/comunidad', title: 'Comunidad XPEAK: trabajos, colaboraciones, equipo y eventos', desc: 'El tablón de la gente de los eventos: trabajos, colaboraciones entre profesionales, equipo y material en venta o alquiler, y eventos de este finde.', ogTitle: 'Comunidad XPEAK: trabajos, colaboraciones, equipo y eventos', ogDesc: 'El tablón de la gente de los eventos en España.', ogType: 'website' },
  // Página pública de baja de emails, enlazada desde el footer de TODOS los
  // correos del sistema (List-Unsubscribe). Mismo bug que /descubrir: sin
  // prerender caía en el catch-all 404 de vercel.json, restando puntos de
  // SpamAssassin en cada email enviado (detectado el 21 sep vía mail-tester).
  { path: '/baja-emails', title: 'Baja de emails | XPEAK', desc: 'Cancela la suscripción a los correos de XPEAK.', ogTitle: 'Baja de emails | XPEAK', ogDesc: 'Cancela la suscripción a los correos de XPEAK.', ogType: 'website' },
  // Landing de captación de DJs para Google Ads (20 dic 2026). Sin esta entrada responde 404
  // (ver /descubrir) y Google Ads rechaza los anuncios cuyo destino devuelve 404. Lleva noindex
  // desde la propia página (Helmet) y no está en el sitemap.
  { path: '/para-djs', title: 'Recibe solicitudes de eventos como DJ en toda España | XPEAK', desc: 'Crea tu ficha de DJ, enseña tus sesiones y recibe solicitudes de cumpleaños, bodas y fiestas en tu ciudad, estés donde estés de España. Sin permanencia.', ogTitle: 'Recibe solicitudes de eventos como DJ | XPEAK', ogDesc: 'Crea tu ficha de DJ, enseña tus sesiones y recibe solicitudes en tu ciudad, estés donde estés de España. Sin permanencia.', ogType: 'website' },
  { path: '/pedir', title: 'Pide DJ o animación gratis | XPEAK', desc: 'DJs y animación para tu fiesta. Gratis y sin registro.', ogTitle: 'Pide DJ o animación gratis | XPEAK', ogDesc: 'DJs y animación para tu fiesta. Gratis y sin registro.', ogType: 'website' },
  { path: '/solicitud-confirmada', title: 'Solicitud confirmada | XPEAK', desc: 'Confirma tu solicitud a los profesionales de XPEAK.', ogTitle: 'Solicitud confirmada | XPEAK', ogDesc: 'Confirma tu solicitud a los profesionales de XPEAK.', ogType: 'website',
    bodyHtml: cuerpoPaginaCorreo('<p style="margin:0;font-size:0.875rem;line-height:1.25rem;color:#374151">Enviando tu solicitud…</p>') },
  { path: '/acceso', title: 'Entrar a mis conversaciones | XPEAK', desc: 'Entra a tus conversaciones con los profesionales de XPEAK.', ogTitle: 'Entrar a mis conversaciones | XPEAK', ogDesc: 'Entra a tus conversaciones con los profesionales de XPEAK.', ogType: 'website',
    bodyHtml: cuerpoPaginaCorreo('<h1 style="margin:0 0 0.75rem;font-size:1.25rem;line-height:1.75rem;font-weight:900">Tus conversaciones te esperan</h1>'
      + '<p style="margin:0 0 2rem;font-size:0.875rem;line-height:1.25rem;color:#374151">Pulsa para entrar. No necesitas contraseña.</p>'
      + '<button type="button" disabled style="width:100%;padding:1rem 1.5rem;border:0;border-radius:0.75rem;font:inherit;font-size:1rem;line-height:1.5rem;font-weight:900;background:#D4AF37;color:#111;opacity:0.6">Cargando…</button>') },
  { path: '/responder', title: 'Responder | XPEAK', desc: 'Responde al profesional que ha contestado a tu solicitud en XPEAK.', ogTitle: 'Responder | XPEAK', ogDesc: 'Responde al profesional que ha contestado a tu solicitud en XPEAK.', ogType: 'website',
    bodyHtml: cuerpoPaginaCorreo('<p style="margin:0;font-size:0.875rem;line-height:1.25rem;color:#374151">Cargando…</p>') },
  { path: '/valorar', title: 'Valorar | XPEAK', desc: 'Valora al profesional que contrataste para tu fiesta en XPEAK.', ogTitle: 'Valorar | XPEAK', ogDesc: 'Valora al profesional que contrataste para tu fiesta en XPEAK.', ogType: 'website',
    bodyHtml: cuerpoPaginaCorreo('<p style="margin:0;font-size:0.875rem;line-height:1.25rem;color:#374151">Cargando…</p>') },
  { path: '/confirmar-evento', title: 'Confirmar evento | XPEAK', desc: 'Confirma que un profesional trabajó en tu evento.', ogTitle: 'Confirmar evento | XPEAK', ogDesc: 'Confirma que un profesional trabajó en tu evento.', ogType: 'website' },
  { path: '/acuerdo-cerrado', title: '¿Se cerró el acuerdo? | XPEAK', desc: 'Cuéntanos si se cerró el acuerdo de tu evento.', ogTitle: '¿Se cerró el acuerdo? | XPEAK', ogDesc: 'Cuéntanos si se cerró el acuerdo de tu evento.', ogType: 'website' },

  // Precios
  // Debe coincidir con el <Helmet> de src/pages/Precios.tsx (rama LANZADO). Antes la
  // descripción no daba precios y Google ponía de snippet una FAQ del contrato (29 nov 2026).
  { path: '/precios', title: 'Precios XPEAK: planes para profesionales de eventos desde 6,99 €/mes', desc: 'Planes para DJs, fotógrafos, camareros y staff: Profesional 6,99 €/mes y Premium 14,99 €/mes, IVA incluido y sin permanencia. Perfil verificado y contrato digital.', ogTitle: 'Precios XPEAK: desde 6,99 €/mes', ogDesc: 'Profesional 6,99 €/mes y Premium 14,99 €/mes, IVA incluido y sin permanencia.', ogType: 'website' },
  { path: '/blog/precio-azafatas-eventos-espana',  title: 'Precio azafatas para eventos 2027: de 14,50 a 23,75 €/hora | XPEAK', desc: 'Una azafata de eventos cobra de 14,50 a 23,75 € la hora. Cuánto sale una jornada, qué marca la ley, qué incluye el precio y cómo contratar.', ogTitle: 'Precio azafatas eventos España 2027 | XPEAK Blog', ogDesc: 'Una azafata de eventos cobra de 14,50 a 23,75 € la hora. Cuánto sale una jornada, qué marca la ley, qué incluye el precio y cómo contratar.', ogType: 'article' },
  { path: '/blog/precio-bailarin-instructor-salsa-bachata', title: 'Precio de un profesor de salsa o bachata y de un bailarín, 2027 | XPEAK', desc: 'Cuánto cuesta una clase de salsa o bachata, un taller para una fiesta y una actuación de baile en 2027, con contratos y escuelas que publican su precio.', ogTitle: 'Precio de un profesor de salsa o bachata y de un bailarín, 2027', ogDesc: 'Cuánto cuesta una clase de salsa o bachata, un taller para una fiesta y una actuación de baile en 2027, con contratos y escuelas que publican su precio.', ogType: 'article' },
  { path: '/blog/precio-azafatas-madrid', title: 'Precio de azafatas en Madrid 2027: ferias, actos y street marketing | XPEAK', desc: 'Precio de una azafata en Madrid en 2027 por hora, por jornada y para una feria en IFEMA, con contratos reales, y la cuenta de una campaña de street marketing.', ogTitle: 'Precio de azafatas en Madrid 2027: ferias, actos y street marketing', ogDesc: 'Precio de una azafata en Madrid en 2027 por hora, por jornada y para una feria en IFEMA, con contratos reales, y la cuenta de una campaña de street marketing.', ogType: 'article' },
  { path: '/blog/precio-azafatas-barcelona', title: 'Precio azafatas para eventos en Barcelona 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos, Fira de Barcelona y congresos. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Barcelona 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para Fira de Barcelona y eventos corporativos.', ogType: 'article' },
  { path: '/blog/precio-azafatas-valencia', title: 'Precio azafatas para eventos en Valencia 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos y ferias en Valencia. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Valencia 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos y ferias en Valencia.', ogType: 'article' },
  { path: '/blog/precio-azafatas-sevilla', title: 'Precio azafatas para eventos en Sevilla 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos, FIBES y ferias en Sevilla. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Sevilla 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para FIBES y eventos corporativos en Sevilla.', ogType: 'article' },
  { path: '/blog/precio-azafatas-bilbao', title: 'Precio azafatas para eventos en Bilbao 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos, BEC y ferias en Bilbao. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Bilbao 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para BEC y eventos corporativos en Bilbao.', ogType: 'article' },
  { path: '/blog/precio-azafatas-malaga', title: 'Precio azafatas para eventos en Málaga 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos y ferias en Málaga. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Málaga 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos corporativos y ferias en Málaga.', ogType: 'article' },
  { path: '/blog/precio-azafatas-zaragoza', title: 'Precio azafatas para eventos en Zaragoza 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos y ferias en Zaragoza. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Zaragoza 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para ferias y eventos corporativos en Zaragoza.', ogType: 'article' },
  { path: '/blog/precio-azafatas-palma', title: 'Precio azafatas para eventos en Palma 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos, bodas de lujo y ferias en Palma de Mallorca. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Palma de Mallorca 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para bodas de lujo y eventos náuticos en Mallorca.', ogType: 'article' },
  { path: '/blog/precio-azafatas-ibiza', title: 'Precio azafatas para eventos en Ibiza 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos, clubes y fiestas privadas en Ibiza. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Ibiza 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para clubes, villas y eventos privados en Ibiza.', ogType: 'article' },
  { path: '/blog/precio-azafatas-alicante', title: 'Azafatas para eventos en Alicante: precio 2027 y cuántas pedir | XPEAK', desc: 'Cuánto cuesta una azafata para eventos, ferias y bodas en Alicante en 2027, qué idiomas pedir en la costa, cuántas hacen falta y cómo aguantar el calor.', ogTitle: 'Azafatas para eventos en Alicante: precio 2027 y cuántas pedir', ogDesc: 'Cuánto cuesta una azafata para eventos, ferias y bodas en Alicante en 2027, qué idiomas pedir en la costa, cuántas hacen falta y cómo aguantar el calor.', ogType: 'article' },
  { path: '/blog/precio-azafatas-granada', title: 'Precio azafatas para eventos en Granada 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos, congresos y bodas en Granada. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Granada 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para congresos, bodas y eventos culturales en Granada.', ogType: 'article' },
  { path: '/blog/precio-azafatas-murcia', title: 'Precio azafatas para eventos en Murcia 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos, ferias y bodas en fincas de la huerta en Murcia. Guía 2027.', ogTitle: 'Precio azafatas eventos Murcia 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para bodas en la huerta murciana y eventos corporativos.', ogType: 'article' },
  { path: '/blog/precio-azafatas-cordoba', title: 'Precio azafatas para eventos en Córdoba 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos, congresos y bodas en cortijos en Córdoba. Guía 2027.', ogTitle: 'Precio azafatas eventos Córdoba 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para el Festival de los Patios, bodas y eventos en Córdoba.', ogType: 'article' },
  { path: '/blog/precio-azafatas-valladolid', title: 'Precio azafatas para eventos en Valladolid 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos, la Feria de Valladolid y bodas en fincas de Castilla. Guía 2027.', ogTitle: 'Precio azafatas eventos Valladolid 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para el recinto ferial y bodas en fincas de Castilla en Valladolid.', ogType: 'article' },
  { path: '/blog/precio-azafatas-sansebastian', title: 'Precio azafatas para eventos en San Sebastián 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos, el Zinemaldia y bodas en San Sebastián. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos San Sebastián 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para el Zinemaldia y eventos de alta gama en San Sebastián.', ogType: 'article' },
  { path: '/blog/precio-azafatas-santander', title: 'Precio azafatas para eventos en Santander 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos institucionales, congresos y bodas en la costa de Santander. Guía 2027.', ogTitle: 'Precio azafatas eventos Santander 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para congresos, eventos institucionales y bodas en la costa de Santander.', ogType: 'article' },
  { path: '/blog/precio-azafatas-coruna', title: 'Precio azafatas para eventos en A Coruña 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos corporativos, bodas en pazos y ferias en A Coruña. Guía 2027.', ogTitle: 'Precio azafatas eventos A Coruña 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos corporativos y bodas en pazos en A Coruña.', ogType: 'article' },
  { path: '/blog/precio-azafatas-tenerife', title: 'Precio azafatas para eventos en Tenerife 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos corporativos y bodas de lujo en Tenerife. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Tenerife 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para bodas de lujo y eventos corporativos en Tenerife.', ogType: 'article' },
  { path: '/blog/precio-azafatas-laspalmas', title: 'Precio azafatas para eventos en Las Palmas 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos corporativos y turismo internacional en Las Palmas. Guía 2027.', ogTitle: 'Precio azafatas eventos Las Palmas 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos corporativos y turismo internacional en Las Palmas.', ogType: 'article' },
  { path: '/blog/precio-azafatas-vigo', title: 'Precio azafatas para eventos en Vigo 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos corporativos y bodas en pazos en Vigo. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Vigo 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos corporativos del sector motor y bodas en Vigo.', ogType: 'article' },
  { path: '/blog/precio-azafatas-santiago', title: 'Azafatas para eventos en Santiago: precio 2027 y acreditaciones | XPEAK', desc: 'Cuánto cuesta una azafata de congresos en Santiago de Compostela en 2027, cuántas hacen falta en la mesa de acreditación y qué cambia si llueve.', ogTitle: 'Azafatas para eventos en Santiago: precio 2027 y acreditaciones', ogDesc: 'Cuánto cuesta una azafata de congresos en Santiago de Compostela en 2027, cuántas hacen falta en la mesa de acreditación y qué cambia si llueve.', ogType: 'article' },
  { path: '/blog/precio-azafatas-gijon', title: 'Precio azafatas para eventos en Gijón 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos corporativos y bodas en sidrerías en Gijón. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Gijón 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos de verano y bodas en sidrerías en Gijón.', ogType: 'article' },
  { path: '/blog/precio-azafatas-oviedo', title: 'Precio azafatas para eventos en Oviedo 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos institucionales y bodas en el casco histórico de Oviedo. Guía 2027.', ogTitle: 'Precio azafatas eventos Oviedo 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos institucionales y bodas en Oviedo.', ogType: 'article' },
  { path: '/blog/precio-azafatas-vitoria', title: 'Precio azafatas para eventos en Vitoria-Gasteiz 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos institucionales del Gobierno Vasco y bodas en Vitoria-Gasteiz. Guía 2027.', ogTitle: 'Precio azafatas eventos Vitoria-Gasteiz 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos institucionales y bodas en Vitoria-Gasteiz.', ogType: 'article' },
  { path: '/blog/precio-azafatas-pamplona', title: 'Precio azafatas para eventos en Pamplona 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos, San Fermín y bodas en fincas de Navarra en Pamplona. Guía 2027.', ogTitle: 'Precio azafatas eventos Pamplona 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para San Fermín y bodas en fincas de Navarra en Pamplona.', ogType: 'article' },
  { path: '/blog/precio-azafatas-logrono', title: 'Precio azafatas para eventos en Logroño 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para catas de bodega y bodas en Logroño. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Logroño 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para catas de bodega y eventos vitivinícolas en Logroño.', ogType: 'article' },
  { path: '/blog/precio-azafatas-salamanca', title: 'Precio azafatas para eventos en Salamanca 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos, actos universitarios y bodas en Salamanca. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Salamanca 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para actos universitarios y bodas en Salamanca.', ogType: 'article' },
  { path: '/blog/precio-azafatas-toledo', title: 'Precio azafatas para eventos en Toledo 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para bodas en espacios históricos y eventos corporativos en Toledo. Guía 2027.', ogTitle: 'Precio azafatas eventos Toledo 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para bodas históricas y eventos corporativos en Toledo.', ogType: 'article' },
  { path: '/blog/precio-azafatas-albacete', title: 'Precio azafatas para eventos en Albacete 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para la Feria de Albacete, bodas y eventos corporativos. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Albacete 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para la Feria de Albacete y eventos locales.', ogType: 'article' },
  { path: '/blog/precio-azafatas-marbella', title: 'Precio azafatas para eventos en Marbella 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para bodas de lujo y eventos en Puerto Banús, Marbella. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Marbella 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para Puerto Banús, villas y bodas de lujo en Marbella.', ogType: 'article' },
  { path: '/blog/precio-azafatas-benidorm', title: 'Precio azafatas para eventos en Benidorm 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos en hoteles y temporada turística en Benidorm. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Benidorm 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos hoteleros y turísticos en Benidorm.', ogType: 'article' },
  { path: '/blog/precio-azafatas-sitges', title: 'Precio azafatas para eventos en Sitges 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos en Sitges. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Sitges 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos en Sitges.', ogType: 'article' },
  { path: '/blog/precio-azafatas-tarragona', title: 'Precio azafatas para eventos en Tarragona 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos y congresos en Tarragona. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Tarragona 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos y congresos en Tarragona.', ogType: 'article' },
  { path: '/blog/precio-azafatas-lleida', title: 'Precio azafatas para eventos en Lleida 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para ferias, eventos y bodas en Lleida: tarifa por hora, jornada completa y mínimo legal, con su fuente.', ogTitle: 'Precio azafatas eventos Lleida 2027 | XPEAK Blog', ogDesc: 'Cuánto cobran las azafatas para ferias, eventos y bodas en Lleida: tarifa por hora, jornada completa y mínimo legal, con su fuente.', ogType: 'article' },
  { path: '/blog/precio-azafatas-girona', title: 'Precio azafatas para eventos en Girona 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos en Girona. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Girona 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos en Girona.', ogType: 'article' },
  { path: '/blog/precio-azafatas-badalona', title: 'Precio azafatas para eventos en Badalona 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos en Badalona. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Badalona 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos en Badalona.', ogType: 'article' },
  { path: '/blog/precio-azafatas-caceres', title: 'Precio azafatas para eventos en Cáceres 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos, ferias y congresos en Cáceres. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Cáceres 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos y ferias en Cáceres.', ogType: 'article' },
  { path: '/blog/precio-azafatas-segovia', title: 'Precio azafatas para eventos en Segovia 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos y bodas en Segovia. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Segovia 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos y bodas en Segovia.', ogType: 'article' },
  { path: '/blog/precio-azafatas-avila', title: 'Precio azafatas para eventos en Ávila 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos institucionales y culturales en Ávila. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Ávila 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos institucionales y culturales en Ávila.', ogType: 'article' },
  { path: '/blog/precio-azafatas-huesca', title: 'Precio azafatas para eventos en Huesca 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos y ferias en Huesca. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Huesca 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos y ferias en Huesca.', ogType: 'article' },
  { path: '/blog/precio-azafatas-cuenca', title: 'Precio azafatas para eventos en Cuenca 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos y bodas con encanto en Cuenca. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Cuenca 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos y bodas en Cuenca.', ogType: 'article' },
  { path: '/blog/precio-azafatas-estepona', title: 'Precio azafatas para eventos en Estepona 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para bodas en villas y eventos hoteleros en Estepona. Guía 2027.', ogTitle: 'Precio azafatas eventos Estepona 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para bodas en villas y eventos hoteleros en Estepona.', ogType: 'article' },
  { path: '/blog/precio-azafatas-fuengirola', title: 'Precio azafatas para eventos en Fuengirola 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos hoteleros y turismo familiar en Fuengirola. Guía 2027.', ogTitle: 'Precio azafatas eventos Fuengirola 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos hoteleros y turismo familiar en Fuengirola.', ogType: 'article' },
  { path: '/blog/precio-azafatas-torremolinos', title: 'Precio azafatas para eventos en Torremolinos 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos en hoteles y clubs de playa en Torremolinos. Guía 2027.', ogTitle: 'Precio azafatas eventos Torremolinos 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos en hoteles y clubs de playa en Torremolinos.', ogType: 'article' },
  { path: '/blog/precio-azafatas-benalmadena', title: 'Precio azafatas para eventos en Benalmádena 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos en Puerto Marina y hoteles de Benalmádena. Guía 2027.', ogTitle: 'Precio azafatas eventos Benalmádena 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos en Puerto Marina y hoteles de Benalmádena.', ogType: 'article' },
  { path: '/blog/precio-azafatas-jerez', title: 'Precio azafatas para eventos en Jerez 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para catas de bodega, Feria de Jerez y eventos ecuestres. Guía 2027.', ogTitle: 'Precio azafatas eventos Jerez 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para catas de bodega, Feria de Jerez y eventos ecuestres.', ogType: 'article' },
  { path: '/blog/precio-azafatas-hospitalet', title: "Precio azafatas para eventos en L'Hospitalet 2027 | XPEAK", desc: "Cuánto cobran las azafatas para ferias en Fira Gran Via y eventos corporativos en L'Hospitalet. Guía 2027.", ogTitle: "Precio azafatas eventos L'Hospitalet 2027 | XPEAK Blog", ogDesc: "Tarifas de azafatas para ferias en Gran Via y eventos corporativos en L'Hospitalet.", ogType: 'article' },
  { path: '/blog/precio-azafatas-sabadell', title: 'Precio azafatas para eventos en Sabadell 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos corporativos y ferias en Sabadell. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Sabadell 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos corporativos en Sabadell.', ogType: 'article' },
  { path: '/blog/precio-azafatas-terrassa', title: 'Precio azafatas para eventos en Terrassa 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos culturales, institucionales y bodas en Terrassa. Guía 2027.', ogTitle: 'Precio azafatas eventos Terrassa 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos culturales e institucionales en Terrassa.', ogType: 'article' },
  { path: '/blog/precio-azafatas-manresa', title: 'Precio azafatas para eventos en Manresa 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos y bodas en Manresa, Catalunya Central. Guía 2027.', ogTitle: 'Precio azafatas eventos Manresa 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos y bodas en Manresa.', ogType: 'article' },
  { path: '/blog/precio-azafatas-mataro', title: 'Precio azafatas para eventos en Mataró 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos y bodas de costa en Mataró, Maresme. Guía 2027.', ogTitle: 'Precio azafatas eventos Mataró 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos y bodas de costa en Mataró.', ogType: 'article' },
  { path: '/blog/precio-azafatas-getafe', title: 'Precio azafatas para eventos en Getafe 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos corporativos en Getafe. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Getafe 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos corporativos en Getafe.', ogType: 'article' },
  { path: '/blog/precio-azafatas-alcorcon', title: 'Precio azafatas para eventos en Alcorcón 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos en Alcorcón. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Alcorcón 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos en Alcorcón.', ogType: 'article' },
  { path: '/blog/precio-azafatas-leganes', title: 'Precio azafatas para eventos en Leganés 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos académicos y corporativos en Leganés. Guía 2027.', ogTitle: 'Precio azafatas eventos Leganés 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos académicos y corporativos en Leganés.', ogType: 'article' },
  { path: '/blog/precio-azafatas-mostoles', title: 'Precio azafatas para eventos en Móstoles 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos en Móstoles. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Móstoles 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos en Móstoles.', ogType: 'article' },
  { path: '/blog/precio-azafatas-fuenlabrada', title: 'Precio azafatas para eventos en Fuenlabrada 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos corporativos en Fuenlabrada. Guía 2027.', ogTitle: 'Precio azafatas eventos Fuenlabrada 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos corporativos en Fuenlabrada.', ogType: 'article' },
  { path: '/blog/precio-azafatas-castellon', title: 'Precio azafatas para eventos en Castellón 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos en Castellón. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Castellón 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos en Castellón.', ogType: 'article' },
  { path: '/blog/precio-azafatas-elche', title: 'Precio azafatas para eventos en Elche 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos en Elche. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Elche 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos en Elche.', ogType: 'article' },
  { path: '/blog/precio-azafatas-gandia', title: 'Precio azafatas para eventos en Gandía 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos de playa en Gandía. Guía 2027.', ogTitle: 'Precio azafatas eventos Gandía 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos de playa en Gandía.', ogType: 'article' },
  { path: '/blog/precio-azafatas-denia', title: 'Precio azafatas para eventos en Dénia 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos en Dénia. Precios con su fuente y su fecha.', ogTitle: 'Precio azafatas eventos Dénia 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos en Dénia.', ogType: 'article' },
  { path: '/blog/precio-azafatas-torrevieja', title: 'Precio azafatas para eventos en Torrevieja 2027 | XPEAK', desc: 'Cuánto cobran las azafatas para eventos en Torrevieja. Guía 2027.', ogTitle: 'Precio azafatas eventos Torrevieja 2027 | XPEAK Blog', ogDesc: 'Tarifas de azafatas para eventos en Torrevieja.', ogType: 'article' },
  { path: '/blog/camareros-eventos-madrid', title: 'Camareros para eventos en Madrid: precio por hora y de noche en 2027 | XPEAK', desc: 'Cuánto cuesta un camarero para un evento en Madrid en 2027, cuánto suma la noche según el convenio y cómo vuelve el equipo cuando cierra el Metro.', ogTitle: 'Camareros para eventos en Madrid: precio por hora y de noche en 2027', ogDesc: 'Cuánto cuesta un camarero para un evento en Madrid en 2027, cuánto suma la noche según el convenio y cómo vuelve el equipo cuando cierra el Metro.', ogType: 'article' },
  { path: '/blog/camareros-eventos-barcelona', title: 'Camareros para eventos en Barcelona: precio 2027 y cuántos | XPEAK', desc: 'Cuánto cobra un camarero de eventos en Barcelona en 2027, cuántos hacen falta para tu cóctel o tu boda y qué trabajo no se ve hasta que falta gente.', ogTitle: 'Camareros para eventos en Barcelona: precio 2027 y cuántos', ogDesc: 'Cuánto cobra un camarero de eventos en Barcelona en 2027, cuántos hacen falta para tu cóctel o tu boda y qué trabajo no se ve hasta que falta gente.', ogType: 'article' },
  { path: '/blog/camareros-eventos-valencia', title: 'Precio camareros para eventos en Valencia 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas y eventos corporativos en Valencia. Precios con su fuente y su fecha.', ogTitle: 'Precio camareros eventos Valencia 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos corporativos en Valencia.', ogType: 'article' },
  { path: '/blog/camareros-eventos-sevilla', title: 'Camareros y cocteleros para eventos en Sevilla: precio 2027 | XPEAK', desc: 'Cuánto cuesta un camarero o un coctelero en Sevilla en 2027 y qué sábados de primavera cuesta más encontrarlos: Feria, comuniones y Rocío.', ogTitle: 'Camareros y cocteleros para eventos en Sevilla: precio 2027', ogDesc: 'Cuánto cuesta un camarero o un coctelero en Sevilla en 2027 y qué sábados de primavera cuesta más encontrarlos: Feria, comuniones y Rocío.', ogType: 'article' },
  { path: '/blog/camareros-eventos-bilbao', title: 'Precio camareros para eventos en Bilbao 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas y eventos corporativos en Bilbao. Precios con su fuente y su fecha.', ogTitle: 'Precio camareros eventos Bilbao 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos corporativos en Bilbao.', ogType: 'article' },
  { path: '/blog/camareros-eventos-malaga', title: 'Precio camareros para eventos en Málaga 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas y eventos en Málaga y la Costa del Sol. Precios con su fuente y su fecha.', ogTitle: 'Precio camareros eventos Málaga 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos en Málaga y la Costa del Sol.', ogType: 'article' },
  { path: '/blog/camareros-eventos-zaragoza', title: 'Precio camareros para eventos en Zaragoza 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas y eventos corporativos en Zaragoza. Precios con su fuente y su fecha.', ogTitle: 'Precio camareros eventos Zaragoza 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos corporativos en Zaragoza.', ogType: 'article' },
  { path: '/blog/camareros-eventos-palma', title: 'Precio camareros para eventos en Palma 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas de lujo y eventos privados en Mallorca. Precios con su fuente y su fecha.', ogTitle: 'Precio camareros eventos Palma de Mallorca 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas de lujo y eventos náuticos en Mallorca.', ogType: 'article' },
  { path: '/blog/camareros-eventos-ibiza', title: 'Precio camareros para eventos en Ibiza 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para fiestas privadas, villas y yates en Ibiza. Precios con su fuente y su fecha.', ogTitle: 'Precio camareros eventos Ibiza 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para villas, yates y clubes en Ibiza.', ogType: 'article' },
  { path: '/blog/camareros-eventos-alicante', title: 'Precio camareros para eventos en Alicante 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas en la Costa Blanca y eventos en Alicante. Guía 2027.', ogTitle: 'Precio camareros eventos Alicante 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas en la Costa Blanca y eventos corporativos.', ogType: 'article' },
  { path: '/blog/camareros-eventos-granada', title: 'Precio camareros para eventos en Granada 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas en el Albaicín y eventos en Granada. Precios con su fuente y su fecha.', ogTitle: 'Precio camareros eventos Granada 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos en Granada.', ogType: 'article' },
  { path: '/blog/camareros-eventos-murcia', title: 'Precio camareros para eventos en Murcia 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas en fincas de la huerta y eventos en Murcia. Guía 2027.', ogTitle: 'Precio camareros eventos Murcia 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas en la huerta murciana y eventos corporativos.', ogType: 'article' },
  { path: '/blog/camareros-eventos-cordoba', title: 'Camareros para eventos en Córdoba: precio 2027 | XPEAK', desc: 'Cuánto cobra un camarero de eventos en Córdoba en 2027, cuántos hacen falta para servir en un patio y por qué mayo hay que reservarlo con meses.', ogTitle: 'Camareros para eventos en Córdoba: precio 2027', ogDesc: 'Cuánto cobra un camarero de eventos en Córdoba en 2027, cuántos hacen falta para servir en un patio y por qué mayo hay que reservarlo con meses.', ogType: 'article' },
  { path: '/blog/camareros-eventos-valladolid', title: 'Precio camareros para eventos en Valladolid 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas en fincas de Castilla y eventos en Valladolid. Guía 2027.', ogTitle: 'Precio camareros eventos Valladolid 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas en fincas de Castilla y eventos corporativos.', ogType: 'article' },
  { path: '/blog/camareros-eventos-sansebastian', title: 'Precio camareros para eventos en San Sebastián 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas junto a la Concha y eventos del Zinemaldia. Guía 2027.', ogTitle: 'Precio camareros eventos San Sebastián 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos del Zinemaldia en San Sebastián.', ogType: 'article' },
  { path: '/blog/camareros-eventos-santander', title: 'Precio camareros para eventos en Santander 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas en fincas de la costa cántabra y eventos en Santander. Guía 2027.', ogTitle: 'Precio camareros eventos Santander 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas en la costa cántabra y eventos corporativos.', ogType: 'article' },
  { path: '/blog/camareros-eventos-coruna', title: 'Precio camareros para eventos en A Coruña 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas en pazos y eventos corporativos en A Coruña. Guía 2027.', ogTitle: 'Precio camareros eventos A Coruña 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas en pazos y eventos corporativos en A Coruña.', ogType: 'article' },
  { path: '/blog/camareros-eventos-tenerife', title: 'Precio camareros para eventos en Tenerife 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas de lujo y eventos corporativos en Tenerife. Guía 2027.', ogTitle: 'Precio camareros eventos Tenerife 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas de lujo y eventos corporativos en Tenerife.', ogType: 'article' },
  { path: '/blog/camareros-eventos-laspalmas', title: 'Precio camareros para eventos en Las Palmas 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas y eventos corporativos en Las Palmas. Guía 2027.', ogTitle: 'Precio camareros eventos Las Palmas 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos corporativos en Las Palmas.', ogType: 'article' },
  { path: '/blog/camareros-eventos-vigo', title: 'Precio camareros para eventos en Vigo 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas en las Rías Baixas y eventos en Vigo. Guía 2027.', ogTitle: 'Precio camareros eventos Vigo 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas en las Rías Baixas y eventos corporativos en Vigo.', ogType: 'article' },
  { path: '/blog/camareros-eventos-santiago', title: 'Precio camareros para eventos en Santiago 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas en el casco histórico y eventos en Santiago. Guía 2027.', ogTitle: 'Precio camareros eventos Santiago 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos universitarios en Santiago de Compostela.', ogType: 'article' },
  { path: '/blog/camareros-eventos-gijon', title: 'Camareros para eventos en Gijón: precio 2027 y quién escancia | XPEAK', desc: 'Cuánto cuesta un camarero para bodas y eventos en Gijón en 2027, cuántos hacen falta si hay sidra y qué preguntar antes de contratarlos.', ogTitle: 'Camareros para eventos en Gijón: precio 2027 y quién escancia', ogDesc: 'Cuánto cuesta un camarero para bodas y eventos en Gijón en 2027, cuántos hacen falta si hay sidra y qué preguntar antes de contratarlos.', ogType: 'article' },
  { path: '/blog/camareros-eventos-oviedo', title: 'Precio camareros para eventos en Oviedo 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas en el casco histórico y eventos corporativos en Oviedo. Guía 2027.', ogTitle: 'Precio camareros eventos Oviedo 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos corporativos en Oviedo.', ogType: 'article' },
  { path: '/blog/camareros-eventos-vitoria', title: 'Precio camareros para eventos en Vitoria-Gasteiz 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas y eventos institucionales en Vitoria-Gasteiz. Guía 2027.', ogTitle: 'Precio camareros eventos Vitoria-Gasteiz 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos institucionales en Vitoria-Gasteiz.', ogType: 'article' },
  { path: '/blog/camareros-eventos-pamplona', title: 'Precio camareros para eventos en Pamplona 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para San Fermín y bodas en fincas de Navarra en Pamplona. Guía 2027.', ogTitle: 'Precio camareros eventos Pamplona 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para San Fermín y bodas en Navarra.', ogType: 'article' },
  { path: '/blog/camareros-eventos-logrono', title: 'Precio camareros para eventos en Logroño 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para catas de bodega y bodas en Logroño. Guía 2027.', ogTitle: 'Precio camareros eventos Logroño 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para catas de bodega y eventos vitivinícolas en Logroño.', ogType: 'article' },
  { path: '/blog/camareros-eventos-salamanca', title: 'Precio camareros para eventos en Salamanca 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas en fincas charras y eventos en Salamanca. Guía 2027.', ogTitle: 'Precio camareros eventos Salamanca 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos en Salamanca.', ogType: 'article' },
  { path: '/blog/camareros-eventos-toledo', title: 'Precio camareros para eventos en Toledo 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas en el casco histórico y eventos en Toledo. Guía 2027.', ogTitle: 'Precio camareros eventos Toledo 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas históricas en Toledo.', ogType: 'article' },
  { path: '/blog/camareros-eventos-albacete', title: 'Precio camareros para eventos en Albacete 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas, la Feria de Albacete y eventos corporativos. Guía 2027.', ogTitle: 'Precio camareros eventos Albacete 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para la Feria de Albacete y bodas locales.', ogType: 'article' },
  { path: '/blog/camareros-eventos-marbella', title: 'Precio camareros para eventos en Marbella 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas de lujo en villas y hoteles 5* de Marbella. Guía 2027.', ogTitle: 'Precio camareros eventos Marbella 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas de lujo en Marbella.', ogType: 'article' },
  { path: '/blog/camareros-eventos-benidorm', title: 'Precio camareros para eventos en Benidorm 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para eventos hoteleros y bodas en Benidorm. Precios con su fuente y su fecha.', ogTitle: 'Precio camareros eventos Benidorm 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para eventos hoteleros en Benidorm.', ogType: 'article' },
  { path: '/blog/camareros-eventos-sitges', title: 'Precio camareros para eventos en Sitges 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas y eventos en Sitges. Precios con su fuente y su fecha.', ogTitle: 'Precio camareros eventos Sitges 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos en Sitges.', ogType: 'article' },
  { path: '/blog/camareros-eventos-tarragona', title: 'Precio camareros para eventos en Tarragona 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas y eventos en Tarragona. Precios con su fuente y su fecha.', ogTitle: 'Precio camareros eventos Tarragona 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos en Tarragona.', ogType: 'article' },
  { path: '/blog/camareros-eventos-lleida', title: 'Precio camareros para eventos en Lleida 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas y eventos en Lleida. Precios con su fuente y su fecha.', ogTitle: 'Precio camareros eventos Lleida 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos en Lleida.', ogType: 'article' },
  { path: '/blog/camareros-eventos-girona', title: 'Precio camareros para eventos en Girona 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas y eventos en Girona. Precios con su fuente y su fecha.', ogTitle: 'Precio camareros eventos Girona 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos en Girona.', ogType: 'article' },
  { path: '/blog/camareros-eventos-badalona', title: 'Precio camareros para eventos en Badalona 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas y eventos en Badalona. Precios con su fuente y su fecha.', ogTitle: 'Precio camareros eventos Badalona 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos en Badalona.', ogType: 'article' },
  { path: '/blog/camareros-eventos-caceres', title: 'Precio camareros para eventos en Cáceres 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para eventos y bodas en Cáceres. Precios con su fuente y su fecha.', ogTitle: 'Precio camareros eventos Cáceres 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para eventos y bodas en Cáceres.', ogType: 'article' },
  { path: '/blog/camareros-eventos-segovia', title: 'Precio camareros para eventos en Segovia 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas en fincas y eventos en Segovia. Guía 2027.', ogTitle: 'Precio camareros eventos Segovia 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos en Segovia.', ogType: 'article' },
  { path: '/blog/camareros-eventos-avila', title: 'Precio camareros para eventos en Ávila 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para eventos y bodas en Ávila. Precios con su fuente y su fecha.', ogTitle: 'Precio camareros eventos Ávila 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para eventos y bodas en Ávila.', ogType: 'article' },
  { path: '/blog/camareros-eventos-huesca', title: 'Precio camareros para eventos en Huesca 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas en el Somontano y eventos en Huesca. Guía 2027.', ogTitle: 'Precio camareros eventos Huesca 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos en Huesca.', ogType: 'article' },
  { path: '/blog/camareros-eventos-cuenca', title: 'Precio camareros para eventos en Cuenca 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas con encanto y eventos en Cuenca. Guía 2027.', ogTitle: 'Precio camareros eventos Cuenca 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos en Cuenca.', ogType: 'article' },
  { path: '/blog/camareros-eventos-estepona', title: 'Precio camareros para eventos en Estepona 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas en villas y eventos hoteleros en Estepona. Guía 2027.', ogTitle: 'Precio camareros eventos Estepona 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos hoteleros en Estepona.', ogType: 'article' },
  { path: '/blog/camareros-eventos-fuengirola', title: 'Precio camareros para eventos en Fuengirola 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para eventos hoteleros y celebraciones en Fuengirola. Guía 2027.', ogTitle: 'Precio camareros eventos Fuengirola 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para eventos hoteleros en Fuengirola.', ogType: 'article' },
  { path: '/blog/camareros-eventos-torremolinos', title: 'Precio camareros para eventos en Torremolinos 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para eventos en hoteles y clubs de playa en Torremolinos. Guía 2027.', ogTitle: 'Precio camareros eventos Torremolinos 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para eventos en hoteles y clubs de playa en Torremolinos.', ogType: 'article' },
  { path: '/blog/camareros-eventos-benalmadena', title: 'Precio camareros para eventos en Benalmádena 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para eventos en Puerto Marina y hoteles de Benalmádena. Guía 2027.', ogTitle: 'Precio camareros eventos Benalmádena 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para eventos en Puerto Marina y hoteles de Benalmádena.', ogType: 'article' },
  { path: '/blog/camareros-eventos-jerez', title: 'Precio camareros para eventos en Jerez 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas de bodega y la Feria de Jerez. Guía 2027.', ogTitle: 'Precio camareros eventos Jerez 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas de bodega y Feria de Jerez.', ogType: 'article' },
  { path: '/blog/camareros-eventos-hospitalet', title: "Precio camareros para eventos en L'Hospitalet 2027 | XPEAK", desc: "Cuánto cobran los camareros y bartenders para eventos corporativos en L'Hospitalet de Llobregat. Guía 2027.", ogTitle: "Precio camareros eventos L'Hospitalet 2027 | XPEAK Blog", ogDesc: "Tarifas de camareros y bartenders para eventos corporativos en L'Hospitalet.", ogType: 'article' },
  { path: '/blog/camareros-eventos-sabadell', title: 'Precio camareros para eventos en Sabadell 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para eventos corporativos en Sabadell. Precios con su fuente y su fecha.', ogTitle: 'Precio camareros eventos Sabadell 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para eventos corporativos en Sabadell.', ogType: 'article' },
  { path: '/blog/camareros-eventos-terrassa', title: 'Precio camareros para eventos en Terrassa 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas en fincas del Vallès en Terrassa. Guía 2027.', ogTitle: 'Precio camareros eventos Terrassa 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos en Terrassa.', ogType: 'article' },
  { path: '/blog/camareros-eventos-manresa', title: 'Camareros para bodas y fiestas en Manresa y el Bages: precio 2027 | XPEAK', desc: 'Cuánto cuesta un camarero para una boda o una fiesta en Manresa y el Bages en 2027, cuántos necesitas y por qué importa dónde está la cocina.', ogTitle: 'Camareros para bodas y fiestas en Manresa y el Bages: precio 2027', ogDesc: 'Cuánto cuesta un camarero para una boda o una fiesta en Manresa y el Bages en 2027, cuántos necesitas y por qué importa dónde está la cocina.', ogType: 'article' },
  { path: '/blog/camareros-eventos-mataro', title: 'Precio camareros para eventos en Mataró 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas de playa y eventos en Mataró. Guía 2027.', ogTitle: 'Precio camareros eventos Mataró 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas de playa y eventos en Mataró.', ogType: 'article' },
  { path: '/blog/camareros-eventos-getafe', title: 'Precio camareros para eventos en Getafe 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas y eventos corporativos en Getafe. Guía 2027.', ogTitle: 'Precio camareros eventos Getafe 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos en Getafe.', ogType: 'article' },
  { path: '/blog/camareros-eventos-alcorcon', title: 'Precio camareros para eventos en Alcorcón 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas y eventos en Alcorcón. Guía 2027.', ogTitle: 'Precio camareros eventos Alcorcón 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos en Alcorcón.', ogType: 'article' },
  { path: '/blog/camareros-eventos-leganes', title: 'Precio camareros para eventos en Leganés 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas y eventos en Leganés. Guía 2027.', ogTitle: 'Precio camareros eventos Leganés 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos en Leganés.', ogType: 'article' },
  { path: '/blog/camareros-eventos-mostoles', title: 'Precio camareros para eventos en Móstoles 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas y eventos en Móstoles. Guía 2027.', ogTitle: 'Precio camareros eventos Móstoles 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos en Móstoles.', ogType: 'article' },
  { path: '/blog/camareros-eventos-fuenlabrada', title: 'Precio camareros para eventos en Fuenlabrada 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas y eventos corporativos en Fuenlabrada. Guía 2027.', ogTitle: 'Precio camareros eventos Fuenlabrada 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos en Fuenlabrada.', ogType: 'article' },
  { path: '/blog/camareros-eventos-castellon', title: 'Precio camareros para eventos en Castellón 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas y eventos en Castellón. Guía 2027.', ogTitle: 'Precio camareros eventos Castellón 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos en Castellón.', ogType: 'article' },
  { path: '/blog/camareros-eventos-elche', title: 'Camareros para eventos en Elche: precio 2027 y la Nit de l’Albà | XPEAK', desc: 'Cuánto cobra un camarero de eventos en Elche en 2027, cuántos hacen falta y cómo se organiza una cena la noche del 13 de agosto, hora a hora.', ogTitle: 'Camareros para eventos en Elche: precio 2027 y la Nit de l’Albà', ogDesc: 'Cuánto cobra un camarero de eventos en Elche en 2027, cuántos hacen falta y cómo se organiza una cena la noche del 13 de agosto, hora a hora.', ogType: 'article' },
  { path: '/blog/camareros-eventos-gandia', title: 'Precio camareros para eventos en Gandía 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas de playa en Gandía. Guía 2027.', ogTitle: 'Precio camareros eventos Gandía 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas de playa en Gandía.', ogType: 'article' },
  { path: '/blog/camareros-eventos-denia', title: 'Precio camareros para eventos en Dénia 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas y eventos en Dénia. Guía 2027.', ogTitle: 'Precio camareros eventos Dénia 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos en Dénia.', ogType: 'article' },
  { path: '/blog/camareros-eventos-torrevieja', title: 'Precio camareros para eventos en Torrevieja 2027 | XPEAK', desc: 'Cuánto cobran los camareros y bartenders para bodas y eventos en Torrevieja. Guía 2027.', ogTitle: 'Precio camareros eventos Torrevieja 2027 | XPEAK Blog', ogDesc: 'Tarifas de camareros y bartenders para bodas y eventos en Torrevieja.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-madrid', title: 'Precio del maquillaje de novia en Madrid 2027: 20 salones comparados | XPEAK', desc: 'Lo que cobran veinte salones de Madrid por maquillar a una novia en 2027, cuánto cuesta la prueba, qué va aparte y qué preguntar antes de reservar.', ogTitle: 'Precio del maquillaje de novia en Madrid 2027: 20 salones comparados', ogDesc: 'Lo que cobran veinte salones de Madrid por maquillar a una novia en 2027, cuánto cuesta la prueba, qué va aparte y qué preguntar antes de reservar.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-barcelona', title: 'Maquilladora en Barcelona: precio 2027 de novia y de evento | XPEAK', desc: 'Cuánto cuesta el maquillaje de novia, la prueba y el de invitada en Barcelona en 2027, con precios publicados por salones, y cuándo ponerte pestañas postizas.', ogTitle: 'Maquilladora en Barcelona: precio 2027 de novia y de evento', ogDesc: 'Cuánto cuesta el maquillaje de novia, la prueba y el de invitada en Barcelona en 2027, con precios publicados por salones, y cuándo ponerte pestañas postizas.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-valencia', title: 'Maquillaje para eventos en Valencia: precio 2027 y Fallas | XPEAK', desc: 'Cuánto cuesta una maquilladora para una boda o un evento en Valencia en 2027, a qué hora pedirla en Fallas y qué aguanta con la humedad de julio.', ogTitle: 'Maquillaje para eventos en Valencia: precio 2027 y Fallas', ogDesc: 'Cuánto cuesta una maquilladora para una boda o un evento en Valencia en 2027, a qué hora pedirla en Fallas y qué aguanta con la humedad de julio.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-sevilla', title: 'Precio maquilladora para eventos en Sevilla 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas y eventos en Sevilla, incluida la Feria de Abril. Guía 2027.', ogTitle: 'Precio maquilladora eventos Sevilla 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos en Sevilla.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-bilbao', title: 'Precio maquilladora para eventos en Bilbao 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas y eventos corporativos en Bilbao. Precios con su fuente y su fecha.', ogTitle: 'Precio maquilladora eventos Bilbao 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos corporativos en Bilbao.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-malaga', title: 'Precio maquilladora para eventos en Málaga 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas y eventos en Málaga y la Costa del Sol. Precios con su fuente y su fecha.', ogTitle: 'Precio maquilladora eventos Málaga 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos en Málaga y la Costa del Sol.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-zaragoza', title: 'Precio maquilladora para eventos en Zaragoza 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas y eventos corporativos en Zaragoza. Precios con su fuente y su fecha.', ogTitle: 'Precio maquilladora eventos Zaragoza 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos corporativos en Zaragoza.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-palma', title: 'Precio maquilladora para eventos en Palma 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas de lujo en villas y fincas de Mallorca. Precios con su fuente y su fecha.', ogTitle: 'Precio maquilladora eventos Palma de Mallorca 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas de lujo y eventos en Mallorca.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-ibiza', title: 'Maquilladora en Ibiza para bodas y eventos: precio y horarios 2027 | XPEAK', desc: 'Cuánto cuesta una maquilladora en Ibiza para bodas y eventos en 2027 y a qué hora citarla según el mes, la puesta de sol y cuántas personas se maquillan.', ogTitle: 'Maquilladora en Ibiza para bodas y eventos: precio y horarios 2027', ogDesc: 'Cuánto cuesta una maquilladora en Ibiza para bodas y eventos en 2027 y a qué hora citarla según el mes, la puesta de sol y cuántas personas se maquillan.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-alicante', title: 'Precio maquilladora para eventos en Alicante 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas en la Costa Blanca y eventos en Alicante. Guía 2027.', ogTitle: 'Precio maquilladora eventos Alicante 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas en la Costa Blanca y eventos corporativos.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-granada', title: 'Precio maquilladora para eventos en Granada 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas en el Albaicín y eventos en Granada. Precios con su fuente y su fecha.', ogTitle: 'Precio maquilladora eventos Granada 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos en Granada.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-murcia', title: 'Precio maquilladora para eventos en Murcia 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas en fincas de la huerta y eventos en Murcia. Guía 2027.', ogTitle: 'Precio maquilladora eventos Murcia 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas en la huerta murciana y eventos corporativos.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-cordoba', title: 'Precio maquilladora para eventos en Córdoba 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas en cortijos y eventos en Córdoba, incluido el Festival de los Patios. Guía 2027.', ogTitle: 'Precio maquilladora eventos Córdoba 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas en cortijos y el Festival de los Patios en Córdoba.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-valladolid', title: 'Precio maquilladora para eventos en Valladolid 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas en fincas de Castilla y eventos corporativos en Valladolid. Guía 2027.', ogTitle: 'Precio maquilladora eventos Valladolid 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas en fincas de Castilla y eventos corporativos.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-sansebastian', title: 'Precio maquilladora para eventos en San Sebastián 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas junto a la Concha y el Zinemaldia en San Sebastián. Guía 2027.', ogTitle: 'Precio maquilladora eventos San Sebastián 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y el Zinemaldia en San Sebastián.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-santander', title: 'Precio maquilladora para eventos en Santander 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas en fincas de la costa cántabra y eventos en Santander. Guía 2027.', ogTitle: 'Precio maquilladora eventos Santander 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas en la costa cántabra y eventos corporativos.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-coruna', title: 'Precio maquilladora para eventos en A Coruña 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas en pazos y eventos corporativos en A Coruña. Guía 2027.', ogTitle: 'Precio maquilladora eventos A Coruña 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas en pazos y eventos corporativos en A Coruña.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-tenerife', title: 'Precio maquilladora para eventos en Tenerife 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas de lujo y eventos corporativos en Tenerife. Guía 2027.', ogTitle: 'Precio maquilladora eventos Tenerife 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas de lujo y eventos corporativos en Tenerife.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-laspalmas', title: 'Precio maquilladora para eventos en Las Palmas 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas y eventos corporativos en Las Palmas. Guía 2027.', ogTitle: 'Precio maquilladora eventos Las Palmas 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos corporativos en Las Palmas.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-vigo', title: 'Precio maquilladora para eventos en Vigo 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas en las Rías Baixas y eventos en Vigo. Guía 2027.', ogTitle: 'Precio maquilladora eventos Vigo 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas en las Rías Baixas y eventos corporativos en Vigo.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-santiago', title: 'Precio maquilladora para eventos en Santiago 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas en el casco histórico y eventos en Santiago. Guía 2027.', ogTitle: 'Precio maquilladora eventos Santiago 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos universitarios en Santiago de Compostela.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-gijon', title: 'Precio maquilladora para eventos en Gijón 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas en sidrerías y eventos con vistas al mar en Gijón. Guía 2027.', ogTitle: 'Precio maquilladora eventos Gijón 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos en Gijón.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-oviedo', title: 'Precio maquilladora para eventos en Oviedo 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas en el casco histórico y eventos corporativos en Oviedo. Guía 2027.', ogTitle: 'Precio maquilladora eventos Oviedo 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos corporativos en Oviedo.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-vitoria', title: 'Precio maquilladora para eventos en Vitoria-Gasteiz 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas y eventos institucionales en Vitoria-Gasteiz. Guía 2027.', ogTitle: 'Precio maquilladora eventos Vitoria-Gasteiz 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos institucionales en Vitoria-Gasteiz.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-pamplona', title: 'Precio maquilladora para eventos en Pamplona 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas en fincas de Navarra y eventos en Pamplona, con el pico de San Fermín. Guía 2027.', ogTitle: 'Precio maquilladora eventos Pamplona 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas en fincas de Navarra y eventos en Pamplona.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-logrono', title: 'Precio maquilladora para eventos en Logroño 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas en bodegas riojanas y catas de vino en Logroño. Guía 2027.', ogTitle: 'Precio maquilladora eventos Logroño 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas en bodegas riojanas y eventos vitivinícolas en Logroño.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-salamanca', title: 'Precio maquilladora para eventos en Salamanca 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas en fincas charras y eventos en Salamanca. Precios con su fuente y su fecha.', ogTitle: 'Precio maquilladora eventos Salamanca 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos en Salamanca.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-toledo', title: 'Precio maquilladora para eventos en Toledo 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas en el casco histórico y eventos en Toledo. Precios con su fuente y su fecha.', ogTitle: 'Precio maquilladora eventos Toledo 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas en el casco histórico de Toledo.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-albacete', title: 'Precio maquilladora para eventos en Albacete 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas, la Feria de Albacete y eventos corporativos. Guía 2027.', ogTitle: 'Precio maquilladora eventos Albacete 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos en Albacete.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-marbella', title: 'Maquillaje para eventos en Marbella: precio 2027 y la prueba | XPEAK', desc: 'Cuánto cuesta una maquilladora en Marbella en 2027, con precios de salones de la zona, cómo acertar el tono si vas a tomar el sol y qué aguanta el calor.', ogTitle: 'Maquillaje para eventos en Marbella: precio 2027 y la prueba', ogDesc: 'Cuánto cuesta una maquilladora en Marbella en 2027, con precios de salones de la zona, cómo acertar el tono si vas a tomar el sol y qué aguanta el calor.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-benidorm', title: 'Maquilladora en Benidorm: precio 2027, peinado y viento | XPEAK', desc: 'Cuánto cuesta el maquillaje para una boda o una fiesta en Benidorm en 2027, cómo sujetar el pelo si es en una azotea con viento y qué pedir en el hotel.', ogTitle: 'Maquilladora en Benidorm: precio 2027, peinado y viento', ogDesc: 'Cuánto cuesta el maquillaje para una boda o una fiesta en Benidorm en 2027, cómo sujetar el pelo si es en una azotea con viento y qué pedir en el hotel.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-sitges', title: 'Precio maquilladora para eventos en Sitges 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas y eventos en Sitges. Precios con su fuente y su fecha.', ogTitle: 'Precio maquilladora eventos Sitges 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos en Sitges.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-tarragona', title: 'Maquilladora para bodas y banquetes en Tarragona: precio 2027 | XPEAK', desc: 'Cuánto cuesta una maquilladora para una boda en Tarragona en 2027, qué cambia en la playa o en la Part Alta y cómo se maquillaba una novia romana.', ogTitle: 'Maquilladora para bodas y banquetes en Tarragona: precio 2027', ogDesc: 'Cuánto cuesta una maquilladora para una boda en Tarragona en 2027, qué cambia en la playa o en la Part Alta y cómo se maquillaba una novia romana.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-lleida', title: 'Precio maquilladora para eventos en Lleida 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas y eventos en Lleida. Guía 2027.', ogTitle: 'Precio maquilladora eventos Lleida 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos en Lleida.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-girona', title: 'Precio maquilladora para eventos en Girona 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas y eventos en Girona. Guía 2027.', ogTitle: 'Precio maquilladora eventos Girona 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos en Girona.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-badalona', title: 'Precio maquilladora para eventos en Badalona 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas y eventos corporativos en Badalona. Guía 2027.', ogTitle: 'Precio maquilladora eventos Badalona 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos en Badalona.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-caceres', title: 'Precio maquilladora para eventos en Cáceres 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas y eventos institucionales en Cáceres. Guía 2027.', ogTitle: 'Precio maquilladora eventos Cáceres 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos en Cáceres.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-segovia', title: 'Precio maquilladora para eventos en Segovia 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas en fincas y eventos en Segovia. Precios con su fuente y su fecha.', ogTitle: 'Precio maquilladora eventos Segovia 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos en Segovia.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-avila', title: 'Precio maquilladora para eventos en Ávila 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas y eventos institucionales en Ávila. Guía 2027.', ogTitle: 'Precio maquilladora eventos Ávila 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos en Ávila.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-huesca', title: 'Precio maquilladora para eventos en Huesca 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas en el Somontano y eventos en Huesca. Guía 2027.', ogTitle: 'Precio maquilladora eventos Huesca 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos en Huesca.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-cuenca', title: 'Precio maquilladora para eventos en Cuenca 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas con encanto y eventos en Cuenca. Precios con su fuente y su fecha.', ogTitle: 'Precio maquilladora eventos Cuenca 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos en Cuenca.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-estepona', title: 'Precio maquilladora para eventos en Estepona 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas en villas y eventos en Estepona. Precios con su fuente y su fecha.', ogTitle: 'Precio maquilladora eventos Estepona 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas en villas y eventos en Estepona.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-fuengirola', title: 'Precio maquilladora para eventos en Fuengirola 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas y eventos hoteleros en Fuengirola. Precios con su fuente y su fecha.', ogTitle: 'Precio maquilladora eventos Fuengirola 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos hoteleros en Fuengirola.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-torremolinos', title: 'Maquilladora en Torremolinos: precio 2027 y qué pedirle | XPEAK', desc: 'Cuánto cuesta una maquilladora para bodas y eventos en Torremolinos en 2027, con precios de salones de la costa, y qué llevar para no brillar en las fotos.', ogTitle: 'Maquilladora en Torremolinos: precio 2027 y qué pedirle', ogDesc: 'Cuánto cuesta una maquilladora para bodas y eventos en Torremolinos en 2027, con precios de salones de la costa, y qué llevar para no brillar en las fotos.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-benalmadena', title: 'Precio maquilladora para eventos en Benalmádena 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas y eventos en Puerto Marina y hoteles de Benalmádena. Guía 2027.', ogTitle: 'Precio maquilladora eventos Benalmádena 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos en Puerto Marina y hoteles de Benalmádena.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-jerez', title: 'Precio maquilladora para eventos en Jerez 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas en bodegas y la Feria de Jerez. Precios con su fuente y su fecha.', ogTitle: 'Precio maquilladora eventos Jerez 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas en bodegas y Feria de Jerez.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-hospitalet', title: "Precio maquilladora para eventos en L'Hospitalet 2027 | XPEAK", desc: "Cuánto cobra una maquilladora para bodas y eventos en L'Hospitalet de Llobregat. Precios con su fuente y su fecha.", ogTitle: "Precio maquilladora eventos L'Hospitalet 2027 | XPEAK Blog", ogDesc: "Tarifas de maquilladoras para bodas y eventos en L'Hospitalet.", ogType: 'article' },
  { path: '/blog/maquillaje-eventos-sabadell', title: 'Precio maquilladora para eventos en Sabadell 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas y eventos corporativos en Sabadell. Precios con su fuente y su fecha.', ogTitle: 'Precio maquilladora eventos Sabadell 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos corporativos en Sabadell.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-terrassa', title: 'Maquilladora en Terrassa: precio 2027 y cómo elegir color | XPEAK', desc: 'Cuánto cuesta una maquilladora para bodas y eventos en Terrassa en 2027, cómo elegir los colores con una idea clara y qué tener en cuenta si es en una masía.', ogTitle: 'Maquilladora en Terrassa: precio 2027 y cómo elegir color', ogDesc: 'Cuánto cuesta una maquilladora para bodas y eventos en Terrassa en 2027, cómo elegir los colores con una idea clara y qué tener en cuenta si es en una masía.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-manresa', title: 'Precio maquilladora para eventos en Manresa 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas en fincas del Bages en Manresa. Precios con su fuente y su fecha.', ogTitle: 'Precio maquilladora eventos Manresa 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos en Manresa.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-mataro', title: 'Precio maquilladora para eventos en Mataró 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas de playa y eventos en Mataró. Precios con su fuente y su fecha.', ogTitle: 'Precio maquilladora eventos Mataró 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas de playa y eventos en Mataró.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-getafe', title: 'Precio maquilladora para eventos en Getafe 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas y eventos corporativos en Getafe. Guía 2027.', ogTitle: 'Precio maquilladora eventos Getafe 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos en Getafe.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-alcorcon', title: 'Precio maquilladora para eventos en Alcorcón 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas y eventos en Alcorcón. Guía 2027.', ogTitle: 'Precio maquilladora eventos Alcorcón 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos en Alcorcón.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-leganes', title: 'Precio maquilladora para eventos en Leganés 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas y eventos en Leganés. Guía 2027.', ogTitle: 'Precio maquilladora eventos Leganés 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos en Leganés.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-mostoles', title: 'Precio maquilladora para eventos en Móstoles 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas y eventos en Móstoles. Guía 2027.', ogTitle: 'Precio maquilladora eventos Móstoles 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos en Móstoles.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-fuenlabrada', title: 'Precio maquilladora para eventos en Fuenlabrada 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas y eventos corporativos en Fuenlabrada. Guía 2027.', ogTitle: 'Precio maquilladora eventos Fuenlabrada 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos en Fuenlabrada.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-castellon', title: 'Precio maquilladora para eventos en Castellón 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas y eventos en Castellón. Guía 2027.', ogTitle: 'Precio maquilladora eventos Castellón 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos en Castellón.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-elche', title: 'Precio maquilladora para eventos en Elche 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas y eventos en Elche. Guía 2027.', ogTitle: 'Precio maquilladora eventos Elche 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos en Elche.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-gandia', title: 'Precio maquilladora para eventos en Gandía 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas y eventos de playa en Gandía. Precios con su fuente y su fecha.', ogTitle: 'Precio maquilladora eventos Gandía 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos de playa en Gandía.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-denia', title: 'Precio maquilladora para eventos en Dénia 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas y eventos en Dénia. Guía 2027.', ogTitle: 'Precio maquilladora eventos Dénia 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos en Dénia.', ogType: 'article' },
  { path: '/blog/maquillaje-eventos-torrevieja', title: 'Precio maquilladora para eventos en Torrevieja 2027 | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas y eventos en Torrevieja. Precios con su fuente y su fecha.', ogTitle: 'Precio maquilladora eventos Torrevieja 2027 | XPEAK Blog', ogDesc: 'Tarifas de maquilladoras para bodas y eventos en Torrevieja.', ogType: 'article' },
  { path: '/blog/contratar-barman-evento-privado',  title: 'Contratar barman para evento privado: precios y qué incluye en España (2027) | XPEAK', desc: 'Cuánto cuesta contratar un barman para una fiesta privada, con tarifas publicadas: de 30 a 45 € la hora. Qué trae, cuántos hacen falta y cuándo basta un camarero.', ogTitle: 'Contratar barman evento privado: precios 2027 | XPEAK Blog', ogDesc: 'Cuánto cuesta un barman para una fiesta privada, qué trae y cuántos hacen falta.', ogType: 'article' },
  { path: '/blog/dj-boda-civil-precio-canciones', title: 'DJ para boda civil: precio y canciones por momento en 2027 | XPEAK', desc: 'Cuánto cuesta un DJ para una boda civil en 2027 y qué canción poner en la entrada, la firma, la salida y el cóctel. Mide cuánto tardáis en el pasillo.', ogTitle: 'DJ para boda civil: precio y canciones por momento en 2027', ogDesc: 'Cuánto cuesta un DJ para una boda civil en 2027 y qué canción poner en la entrada, la firma, la salida y el cóctel. Mide cuánto tardáis en el pasillo.', ogType: 'article' },
  { path: '/blog/precio-catering-ibiza', title: 'Catering en Ibiza: cuánto cuesta por persona (2027) | XPEAK', desc: 'Precios publicados de catering en Ibiza, de 85 € a 200 € por persona según formato, con su fuente. Qué incluye cada uno y qué preguntar antes de pedir presupuesto.', ogTitle: 'Catering en Ibiza: precio por persona 2027 | XPEAK Blog', ogDesc: 'Precios de catering en Ibiza por persona, con la fuente de cada cifra.', ogType: 'article' },
  { path: '/blog/catering-boda-precio-por-persona', title: 'Precio del banquete de boda por persona en 2027, con ejemplos | XPEAK', desc: 'Cuánto cuesta el banquete de una boda por persona, con el precio que publican tres hoteles, lo que incluye cada menú y cuándo compensa la barra libre.', ogTitle: 'Precio del banquete de boda por persona en 2027, con ejemplos', ogDesc: 'Cuánto cuesta el banquete de una boda por persona, con el precio que publican tres hoteles, lo que incluye cada menú y cuándo compensa la barra libre.', ogType: 'article' },
  { path: '/blog/videografo-bodas-precio',          title: 'Videógrafo para bodas: precio y qué incluye el vídeo en España (2027) | XPEAK', desc: 'Cuánto cobra un videógrafo de bodas en España, con tarifas publicadas por tres estudios: de 480 a 2.900 €. Qué incluye cada una y qué cambia frente a las fotos.', ogTitle: 'Videógrafo bodas: precio 2027 | XPEAK Blog', ogDesc: 'Lo que cobran tres estudios de vídeo de boda en España y qué incluye cada precio.', ogType: 'article' },
  { path: '/blog/tendencias-bodas', title: 'Tendencias de bodas 2027 en España, con datos | XPEAK', desc: 'Flash directo, plata en vez de dorado, barras donde eliges tú y pista como en un club. Las tendencias de bodas de 2027 con sus datos, precios y fechas clave.', ogTitle: 'Tendencias de bodas 2027: qué buscan las parejas', ogDesc: 'Flash directo, plata en vez de dorado, barras donde eliges tú y pista como en un club. Las tendencias de bodas de 2027 con sus datos, precios y fechas clave.', ogType: 'article' },
  { path: '/blog/animadores-infantiles-comuniones-cumpleanos', title: 'Animadores infantiles para comuniones y cumpleaños: precios 2027 | XPEAK', desc: 'Cuánto cuesta un animador infantil en 2027 según las tarifas que publican las empresas, cuántos hacen falta según los niños y qué cambia en una comunión.', ogTitle: 'Animadores infantiles para comuniones y cumpleaños: precios 2027', ogDesc: 'Cuánto cuesta un animador infantil en 2027 según las tarifas que publican las empresas, cuántos hacen falta según los niños y qué cambia en una comunión.', ogType: 'article' },
  { path: '/blog/como-organizar-fiesta-empresa', title: 'Organizar una fiesta de empresa: qué hacer primero (2027) | XPEAK', desc: 'Siete pasos para organizar una fiesta de empresa sin volver atrás: fecha, presupuesto, sitio, avisos, alergias, menú y música. Con precios y calendario.', ogTitle: 'Organizar una fiesta de empresa: qué hacer primero (2027)', ogDesc: 'Siete pasos para organizar una fiesta de empresa sin volver atrás: fecha, presupuesto, sitio, avisos, alergias, menú y música. Con precios y calendario.', ogType: 'article' },

  // Nuevos artículos (keywords gap)
  { path: '/blog/dj-para-comunion-precio', title: 'DJ para comunión: precio 2027 y qué música poner | XPEAK', desc: 'Cuánto cuesta un DJ para una comunión en 2027, cuántas horas hacen falta y qué hacer cuando los niños piden canciones con la letra subida de tono.', ogTitle: 'DJ para comunión: precio 2027 y qué música poner', ogDesc: 'Cuánto cuesta un DJ para una comunión en 2027, cuántas horas hacen falta y qué hacer cuando los niños piden canciones con la letra subida de tono.', ogType: 'article' },
  { path: '/blog/fotografo-para-comunion-precio', title: 'Reportaje de comunión: precio en 2027 y qué fotos pedir | XPEAK', desc: 'Cuánto cuesta un reportaje de comunión en 2027 en España, Madrid y Barcelona, qué incluye, cuándo hacer las fotos y cómo sacar bien la de toda la familia.', ogTitle: 'Reportaje de comunión: precio en 2027 y qué fotos pedir', ogDesc: 'Cuánto cuesta un reportaje de comunión en 2027 en España, Madrid y Barcelona, qué incluye, cuándo hacer las fotos y cómo sacar bien la de toda la familia.', ogType: 'article' },
  { path: '/blog/contrato-dj-que-debe-incluir',   title: 'Contrato DJ: qué debe incluir 2027 | XPEAK', desc: 'Qué debe llevar un contrato de DJ: horas, equipo, IVA, señal, cancelación y suplente. Con frases para copiar, cuándo es obligatorio por ley y una plantilla.', ogTitle: 'Contrato DJ: cláusulas y checklist 2027 | XPEAK Blog', ogDesc: 'Qué debe llevar un contrato de DJ: horas, equipo, IVA, señal, cancelación y suplente. Con frases para copiar, cuándo es obligatorio por ley y una plantilla.', ogType: 'article' },
  { path: '/blog/codigo-buenas-practicas-dj', title: 'Código de buenas prácticas del DJ: diez normas para 2027 | XPEAK', desc: 'Diez normas para trabajar bien como DJ: ganancia, música legal, facturas, respeto a los compañeros y el ruido que permite la ley. Con el decálogo de AEDYP.', ogTitle: 'Código de buenas prácticas del DJ: diez normas para 2027', ogDesc: 'Diez normas para trabajar bien como DJ: ganancia, música legal, facturas, respeto a los compañeros y el ruido que permite la ley. Con el decálogo de AEDYP.', ogType: 'article' },

  // Hub pages
  { path: '/blog/dj-para-eventos',       title: 'DJ para eventos España: guía completa 2027 | XPEAK', desc: 'Todo sobre contratar DJ para bodas, cumpleaños, fiestas privadas y eventos corporativos en España. Precios reales y tipos de DJ.', ogTitle: 'DJ para eventos España: guía completa 2027 | XPEAK', ogDesc: 'Precios, tipos de DJ y cómo contratar para cualquier evento en España.', ogType: 'article' },
  { path: '/blog/profesionales-bodas',   title: 'Profesionales para bodas España: guía 2027 | XPEAK', desc: 'Guías para contratar DJ, música en directo, fotógrafo, camareros, catering y maquillaje para tu boda, con lo que cuesta la música y qué preguntar.', ogTitle: 'Profesionales para bodas España: guía completa 2027 | XPEAK', ogDesc: 'Guías para contratar DJ, música en directo, fotógrafo, camareros, catering y maquillaje para tu boda, con lo que cuesta la música y qué preguntar.', ogType: 'article' },
  { path: '/blog/staff-para-eventos',    title: 'Staff para eventos España: camareros y personal 2027 | XPEAK', desc: 'Guía completa sobre contratación de staff para eventos en España. Precios de camareros, azafatas, bármanes y promotores. Ratios reales 2027.', ogTitle: 'Staff para eventos España: guía completa 2027 | XPEAK', ogDesc: 'Camareros, azafatas, bármanes y promotores para eventos. Precios y ratios reales.', ogType: 'article' },

  // Static pages
  {
    path: '/como-funciona',
    title: 'Cómo funciona XPEAK: verificación, solicitudes y costes',
    desc: 'Cómo verifica XPEAK a los profesionales de eventos, cómo llegan las solicitudes y presupuestos y cuánto cuesta: sin comisión sobre el precio pactado.',
    ogTitle: 'Cómo funciona XPEAK',
    ogDesc: 'Verificación de profesionales, solicitudes y presupuestos, y costes reales en XPEAK.',
    ogType: 'website',
  },
  {
    path: '/sobre-nosotros',
    title: 'Sobre XPEAK: directorio de profesionales para fiestas y eventos en España',
    desc: 'XPEAK es un directorio de DJs, magos, animadores, fotógrafos y otros profesionales para cumpleaños, bodas, fiestas y eventos en España. Quiénes somos y cómo trabajamos.',
    ogTitle: 'Sobre XPEAK',
    ogDesc: 'Directorio de profesionales para cumpleaños, bodas, fiestas y eventos en España.',
    ogType: 'website',
  },
  {
    path: '/autor/daniel',
    title: 'Daniel, Fundador de XPEAK | Autor',
    desc: 'Daniel es el fundador de XPEAK y autor de las guías del blog: precios, contratos y tendencias del sector de eventos en España.',
    ogTitle: 'Daniel: Fundador de XPEAK',
    ogDesc: 'Autor de las guías del blog de XPEAK sobre precios y contratación de profesionales de eventos.',
    ogType: 'profile',
  },
  {
    path: '/soporte',
    title: 'Soporte | XPEAK: Ayuda y contacto',
    desc: '¿Necesitas ayuda con XPEAK? Contacta con nuestro equipo de soporte por email y resolvemos tu duda lo antes posible.',
    ogTitle: 'Soporte XPEAK',
    ogDesc: 'Estamos aquí para ayudarte con cualquier duda sobre XPEAK.',
    ogType: 'website',
  },
  {
    path: '/aviso-legal',
    title: 'Aviso Legal | XPEAK',
    desc: 'Aviso legal e información corporativa de XPEAK, directorio de profesionales para fiestas y eventos en España.',
    ogTitle: 'Aviso Legal | XPEAK',
    ogDesc: 'Información legal de XPEAK.',
    ogType: 'website',
  },
  {
    path: '/condiciones-suscripcion',
    title: 'Condiciones de suscripción | XPEAK',
    desc: 'Condiciones de contratación de los planes de pago de XPEAK: precios con IVA, renovación, cancelación y desistimiento.',
    ogTitle: 'Condiciones de suscripción | XPEAK',
    ogDesc: 'Condiciones de los planes de pago de XPEAK.',
    ogType: 'website',
  },
  // Invitaciones de pago: solo con el interruptor encendido (src/invitaciones/activo.ts).
  ...(process.env.VITE_INVITACIONES === '1' ? [{
    path: '/invitaciones',
    noindex: process.env.VITE_INVITACIONES_ANUNCIADAS !== '1',
    title: 'Invitaciones digitales con confirmación por WhatsApp | XPEAK',
    desc: 'Crea la invitación de tu cumpleaños o fiesta, mándala por WhatsApp y mira quién viene. Once diseños animados, sin apps ni registros. ' + (process.env.VITE_INVITACIONES_COBRAR === '1' ? '9,99 € por evento.' : 'Gratis.'),
    ogTitle: 'Tu fiesta empieza en la invitación',
    ogDesc: 'Elige un diseño, mándalo por WhatsApp y mira quién viene.',
    ogType: 'website',
  }, {
    path: '/invitaciones/cumpleanos',
    noindex: process.env.VITE_INVITACIONES_ANUNCIADAS !== '1',
    title: `Invitaciones de cumpleaños${process.env.VITE_INVITACIONES_COBRAR === '1' ? '' : ' gratis'} para WhatsApp | XPEAK`,
    desc: 'Invitaciones de cumpleaños para adultos y niños. Pon el nombre y la edad, mándala por WhatsApp y mira quién viene. Sin instalar nada.',
    ogTitle: 'Invitaciones de cumpleaños para WhatsApp',
    ogDesc: 'Pon el nombre y la edad, mándala por WhatsApp y mira quién viene.',
    ogType: 'website',
  }, {
    path: '/condiciones-invitaciones',
    noindex: true,
    title: 'Condiciones de las invitaciones | XPEAK',
    desc: 'Condiciones de las invitaciones digitales de XPEAK: qué incluyen, cuánto duran y qué pasa con los datos de los invitados.',
    ogTitle: 'Condiciones de las invitaciones | XPEAK',
    ogDesc: 'Condiciones de las invitaciones de XPEAK.',
    ogType: 'website',
  }] : []),

  // ── Local SEO — /dj-madrid, /camareros-barcelona, etc. ────────────────────
  // DJs por ciudad
  { path: '/dj-madrid',    title: 'DJs en Madrid: Contratar DJ para tu evento | XPEAK', desc: 'Encuentra DJs profesionales en Madrid. Tech House, Techno, Comercial, Reggaeton. Tarifas desde 60€/h. Flash Booking para urgencias.', ogTitle: 'DJs en Madrid: Contratar DJ | XPEAK', ogDesc: 'DJs verificados en Madrid para clubs, bodas y eventos. Tarifas desde 60€/h. Flash Booking disponible.', ogType: 'website' },
  { path: '/dj-barcelona', title: 'DJs en Barcelona: Contratar DJ para tu evento | XPEAK', desc: 'Encuentra DJs profesionales en Barcelona. Tech House, Techno, Deep House y más. Tarifas desde 80€/h. Flash Booking para urgencias.', ogTitle: 'DJs en Barcelona: Contratar DJ | XPEAK', ogDesc: 'DJs verificados en Barcelona para clubs, bodas y eventos. Tarifas desde 80€/h. Flash Booking disponible.', ogType: 'website' },
  { path: '/dj-sevilla',   title: 'DJs en Sevilla: Contratar DJ para tu evento | XPEAK', desc: 'Encuentra DJs profesionales en Sevilla. Afro House, Comercial, Reggaeton y más. Tarifas desde 40€/h. Flash Booking para urgencias.', ogTitle: 'DJs en Sevilla: Contratar DJ | XPEAK', ogDesc: 'DJs verificados en Sevilla para clubs, bodas y eventos. Tarifas desde 40€/h. Flash Booking disponible.', ogType: 'website' },
  { path: '/dj-valencia',  title: 'DJs en Valencia: Contratar DJ para tu evento | XPEAK', desc: 'Encuentra DJs profesionales en Valencia. Deep House, Comercial y más. Tarifas desde 50€/h. Flash Booking para urgencias.', ogTitle: 'DJs en Valencia: Contratar DJ | XPEAK', ogDesc: 'DJs verificados en Valencia para clubs, bodas y eventos. Tarifas desde 50€/h. Flash Booking disponible.', ogType: 'website' },
  { path: '/dj-malaga',    title: 'DJs en Málaga: Contratar DJ para tu evento | XPEAK', desc: 'Encuentra DJs profesionales en Málaga y la Costa del Sol. Tarifas desde 35€/h. Flash Booking para urgencias.', ogTitle: 'DJs en Málaga: Contratar DJ | XPEAK', ogDesc: 'DJs verificados en Málaga para clubs, bodas y eventos. Flash Booking disponible.', ogType: 'website' },
  { path: '/dj-bilbao',    title: 'DJs en Bilbao: Contratar DJ para tu evento | XPEAK', desc: 'Encuentra DJs profesionales en Bilbao. Techno, Deep House y más. Tarifas desde 50€/h. Flash Booking para urgencias.', ogTitle: 'DJs en Bilbao: Contratar DJ | XPEAK', ogDesc: 'DJs verificados en Bilbao para clubs, bodas y eventos. Flash Booking disponible.', ogType: 'website' },

  // Camareros por ciudad
  { path: '/camareros-madrid',    title: 'Camareros en Madrid: Personal de sala para eventos | XPEAK', desc: 'Camareros y barmans profesionales en Madrid para bodas, eventos de empresa y fiestas privadas. Desde 16€/h. Flash Booking disponible.', ogTitle: 'Camareros en Madrid para eventos | XPEAK', ogDesc: 'Personal de sala verificado en Madrid. Bodas, eventos corporativos y fiestas privadas. Flash Booking.', ogType: 'website' },
  { path: '/camareros-barcelona', title: 'Camareros en Barcelona: Personal de sala para eventos | XPEAK', desc: 'Camareros y barmans profesionales en Barcelona para bodas y eventos. Desde 16€/h. Flash Booking disponible.', ogTitle: 'Camareros en Barcelona para eventos | XPEAK', ogDesc: 'Personal de sala verificado en Barcelona. Bodas y eventos corporativos. Flash Booking disponible.', ogType: 'website' },
  { path: '/camareros-sevilla',   title: 'Camareros en Sevilla: Personal de sala para eventos | XPEAK', desc: 'Camareros y barmans profesionales en Sevilla para bodas y eventos. Desde 14€/h. Flash Booking disponible.', ogTitle: 'Camareros en Sevilla para eventos | XPEAK', ogDesc: 'Personal de sala verificado en Sevilla. Bodas y eventos. Flash Booking disponible.', ogType: 'website' },
  { path: '/camareros-valencia',  title: 'Camareros en Valencia: Personal de sala para eventos | XPEAK', desc: 'Camareros y barmans profesionales en Valencia para bodas y eventos. Desde 15€/h. Flash Booking disponible.', ogTitle: 'Camareros en Valencia para eventos | XPEAK', ogDesc: 'Personal de sala verificado en Valencia. Bodas y eventos. Flash Booking disponible.', ogType: 'website' },
  { path: '/camareros-malaga',    title: 'Camareros en Málaga: Personal de sala para eventos | XPEAK', desc: 'Camareros y barmans profesionales en Málaga para bodas y eventos. Desde 14€/h. Flash Booking disponible.', ogTitle: 'Camareros en Málaga para eventos | XPEAK', ogDesc: 'Personal de sala verificado en Málaga. Bodas y eventos. Flash Booking disponible.', ogType: 'website' },
  { path: '/camareros-bilbao',    title: 'Camareros en Bilbao: Personal de sala para eventos | XPEAK', desc: 'Camareros y barmans profesionales en Bilbao para bodas y eventos. Desde 15€/h. Flash Booking disponible.', ogTitle: 'Camareros en Bilbao para eventos | XPEAK', ogDesc: 'Personal de sala verificado en Bilbao. Bodas y eventos. Flash Booking disponible.', ogType: 'website' },

  // Fotógrafo por ciudad
  { path: '/fotografo-madrid',    title: 'Fotógrafos en Madrid: Fotografía de eventos y bodas | XPEAK', desc: 'Fotógrafos profesionales en Madrid para bodas, eventos nocturnos y corporativos. Portfolio verificado. Desde 300€/evento. Flash Booking.', ogTitle: 'Fotógrafos en Madrid para eventos y bodas | XPEAK', ogDesc: 'Fotógrafos verificados en Madrid. Portfolio real, entrega rápida. Flash Booking disponible.', ogType: 'website' },
  { path: '/fotografo-barcelona', title: 'Fotógrafos en Barcelona: Fotografía de eventos y bodas | XPEAK', desc: 'Fotógrafos profesionales en Barcelona para bodas, eventos nocturnos y corporativos. Portfolio verificado. Flash Booking.', ogTitle: 'Fotógrafos en Barcelona para eventos y bodas | XPEAK', ogDesc: 'Fotógrafos verificados en Barcelona. Portfolio real, entrega rápida. Flash Booking disponible.', ogType: 'website' },
  { path: '/fotografo-sevilla',   title: 'Fotógrafos en Sevilla: Fotografía de eventos y bodas | XPEAK', desc: 'Fotógrafos profesionales en Sevilla para bodas, eventos y corporativos. Portfolio verificado. Flash Booking.', ogTitle: 'Fotógrafos en Sevilla para eventos y bodas | XPEAK', ogDesc: 'Fotógrafos verificados en Sevilla. Portfolio real, entrega rápida. Flash Booking disponible.', ogType: 'website' },
  { path: '/fotografo-valencia',  title: 'Fotógrafos en Valencia: Fotografía de eventos y bodas | XPEAK', desc: 'Fotógrafos profesionales en Valencia para bodas, eventos y corporativos. Portfolio verificado. Flash Booking.', ogTitle: 'Fotógrafos en Valencia para eventos y bodas | XPEAK', ogDesc: 'Fotógrafos verificados en Valencia. Portfolio real, entrega rápida. Flash Booking disponible.', ogType: 'website' },
  { path: '/fotografo-malaga',    title: 'Fotógrafos en Málaga: Fotografía de eventos y bodas | XPEAK', desc: 'Fotógrafos profesionales en Málaga y la Costa del Sol para bodas y eventos. Portfolio verificado. Flash Booking.', ogTitle: 'Fotógrafos en Málaga para eventos y bodas | XPEAK', ogDesc: 'Fotógrafos verificados en Málaga. Portfolio real, entrega rápida. Flash Booking disponible.', ogType: 'website' },
  { path: '/fotografo-bilbao',    title: 'Fotógrafos en Bilbao: Fotografía de eventos y bodas | XPEAK', desc: 'Fotógrafos profesionales en Bilbao para bodas, eventos y corporativos. Portfolio verificado. Flash Booking.', ogTitle: 'Fotógrafos en Bilbao para eventos y bodas | XPEAK', ogDesc: 'Fotógrafos verificados en Bilbao. Portfolio real, entrega rápida. Flash Booking disponible.', ogType: 'website' },

  // Maquillaje por ciudad
  { path: '/maquillaje-madrid',    title: 'Maquilladoras en Madrid: Maquillaje para bodas y eventos | XPEAK', desc: 'Maquilladoras profesionales en Madrid para bodas, fotografía y eventos. Prueba nupcial incluida. Desde 95€. Flash Booking disponible.', ogTitle: 'Maquilladoras en Madrid para bodas | XPEAK', ogDesc: 'Maquilladoras verificadas en Madrid. Nupcial, artístico y editorial. Flash Booking disponible.', ogType: 'website' },
  { path: '/maquillaje-barcelona', title: 'Maquilladoras en Barcelona: Maquillaje para bodas y eventos | XPEAK', desc: 'Maquilladoras profesionales en Barcelona para bodas, fotografía y eventos. Prueba nupcial incluida. Flash Booking disponible.', ogTitle: 'Maquilladoras en Barcelona para bodas | XPEAK', ogDesc: 'Maquilladoras verificadas en Barcelona. Nupcial, artístico y editorial. Flash Booking disponible.', ogType: 'website' },
  { path: '/maquillaje-sevilla',   title: 'Maquilladoras en Sevilla: Maquillaje para bodas y eventos | XPEAK', desc: 'Maquilladoras profesionales en Sevilla para bodas y eventos. Prueba nupcial incluida. Flash Booking disponible.', ogTitle: 'Maquilladoras en Sevilla para bodas | XPEAK', ogDesc: 'Maquilladoras verificadas en Sevilla. Nupcial y artístico. Flash Booking disponible.', ogType: 'website' },
  { path: '/maquillaje-valencia',  title: 'Maquilladoras en Valencia: Maquillaje para bodas y eventos | XPEAK', desc: 'Maquilladoras profesionales en Valencia para bodas y eventos. Prueba nupcial incluida. Flash Booking disponible.', ogTitle: 'Maquilladoras en Valencia para bodas | XPEAK', ogDesc: 'Maquilladoras verificadas en Valencia. Nupcial y artístico. Flash Booking disponible.', ogType: 'website' },
  { path: '/maquillaje-malaga',    title: 'Maquilladoras en Málaga: Maquillaje para bodas y eventos | XPEAK', desc: 'Maquilladoras profesionales en Málaga para bodas y eventos. Prueba nupcial incluida. Flash Booking disponible.', ogTitle: 'Maquilladoras en Málaga para bodas | XPEAK', ogDesc: 'Maquilladoras verificadas en Málaga. Nupcial y artístico. Flash Booking disponible.', ogType: 'website' },
  { path: '/maquillaje-bilbao',    title: 'Maquilladoras en Bilbao: Maquillaje para bodas y eventos | XPEAK', desc: 'Maquilladoras profesionales en Bilbao para bodas y eventos. Prueba nupcial incluida. Flash Booking disponible.', ogTitle: 'Maquilladoras en Bilbao para bodas | XPEAK', ogDesc: 'Maquilladoras verificadas en Bilbao. Nupcial y artístico. Flash Booking disponible.', ogType: 'website' },

  // Staff por ciudad
  { path: '/staff-madrid',    title: 'Staff de eventos en Madrid: Hostesses y RRPP | XPEAK', desc: 'Staff profesional en Madrid para discotecas, festivales y eventos: hostesses, RRPP, promotores y coordinadores. Desde 15€/h. Flash Booking.', ogTitle: 'Staff de eventos en Madrid: Hostesses y RRPP | XPEAK', ogDesc: 'Staff verificado en Madrid. Hostesses, RRPP y coordinadores para clubs y festivales. Flash Booking.', ogType: 'website' },
  { path: '/staff-barcelona', title: 'Staff de eventos en Barcelona: Hostesses y RRPP | XPEAK', desc: 'Staff profesional en Barcelona para discotecas y eventos: hostesses, RRPP, promotores. Desde 15€/h. Flash Booking.', ogTitle: 'Staff de eventos en Barcelona: Hostesses y RRPP | XPEAK', ogDesc: 'Staff verificado en Barcelona. Hostesses, RRPP y coordinadores. Flash Booking disponible.', ogType: 'website' },
  { path: '/staff-sevilla',   title: 'Staff de eventos en Sevilla: Hostesses y RRPP | XPEAK', desc: 'Staff profesional en Sevilla para discotecas y eventos: hostesses, RRPP, promotores. Flash Booking.', ogTitle: 'Staff de eventos en Sevilla: Hostesses y RRPP | XPEAK', ogDesc: 'Staff verificado en Sevilla. Hostesses, RRPP y promotores. Flash Booking disponible.', ogType: 'website' },
  { path: '/staff-valencia',  title: 'Staff de eventos en Valencia: Hostesses y RRPP | XPEAK', desc: 'Staff profesional en Valencia para discotecas y eventos: hostesses, RRPP, promotores. Flash Booking.', ogTitle: 'Staff de eventos en Valencia: Hostesses y RRPP | XPEAK', ogDesc: 'Staff verificado en Valencia. Hostesses, RRPP y promotores. Flash Booking disponible.', ogType: 'website' },
  { path: '/staff-malaga',    title: 'Staff de eventos en Málaga: Hostesses y RRPP | XPEAK', desc: 'Staff profesional en Málaga para discotecas y eventos: hostesses, RRPP, promotores. Flash Booking.', ogTitle: 'Staff de eventos en Málaga: Hostesses y RRPP | XPEAK', ogDesc: 'Staff verificado en Málaga. Hostesses, RRPP y promotores. Flash Booking disponible.', ogType: 'website' },
  { path: '/staff-bilbao',    title: 'Staff de eventos en Bilbao: Hostesses y RRPP | XPEAK', desc: 'Staff profesional en Bilbao para discotecas y eventos: hostesses, RRPP, promotores. Flash Booking.', ogTitle: 'Staff de eventos en Bilbao: Hostesses y RRPP | XPEAK', ogDesc: 'Staff verificado en Bilbao. Hostesses, RRPP y promotores. Flash Booking disponible.', ogType: 'website' },

  // Blog nuevo
  { path: '/blog/wedding-planner-precio-espana', title: 'Wedding Planner: precio y qué hace en España (2027) | XPEAK', desc: 'Cuánto cobra un wedding planner en España, con fuentes: de 600 a 1.000 € por el día de la boda y de 2.500 a 6.000 € por todo. Qué hace y cuándo compensa.', ogTitle: 'Wedding Planner: precio y qué hace en España 2027 | XPEAK Blog', ogDesc: 'Precios reales de wedding planners en España. Coordinación del día vs planificación integral. Guía completa.', ogType: 'article' },
  { path: '/blog/como-contratar-personal-para-un-evento', title: 'Cómo contratar personal para un evento en 2027: coste y papeles | XPEAK', desc: 'A quién necesitas para un evento, cuánto cobran camareros y DJ en 2027, cuándo hace falta contrato y alta, y qué dejar por escrito antes del día.', ogTitle: 'Cómo contratar personal para un evento en 2027: coste y papeles', ogDesc: 'A quién necesitas para un evento, cuánto cobran camareros y DJ en 2027, cuándo hace falta contrato y alta, y qué dejar por escrito antes del día.', ogType: 'article' },
  { path: '/blog/dj-residente-discoteca-precio', title: 'Qué es un DJ residente y cuánto cobra en 2027 | XPEAK', desc: 'Un DJ residente es el que pincha siempre en la misma sala. Qué hace antes y después del invitado, cuánto cobra según el convenio de 2026 y qué poner en el acuerdo.', ogTitle: 'Qué es un DJ residente y cuánto cobra en 2027', ogDesc: 'Un DJ residente es el que pincha siempre en la misma sala. Qué hace antes y después del invitado, cuánto cobra según el convenio de 2026 y qué poner en el acuerdo.', ogType: 'article' },
  { path: '/blog/catering-comuniones-precio-persona', title: 'Menú de comunión: precio por persona en 2027 y la cuenta para 50 | XPEAK', desc: 'Precio medio de un menú de comunión en 2027, por persona y para 50, con los menús de seis sitios reales, el infantil y lo que se paga aparte.', ogTitle: 'Menú de comunión: precio por persona en 2027 y la cuenta para 50', ogDesc: 'Precio medio de un menú de comunión en 2027, por persona y para 50, con los menús de seis sitios reales, el infantil y lo que se paga aparte.', ogType: 'article' },

  // ── Perfiles demo ────────────────────────────────────────────────────────
  { path: '/p/luna-deep',     title: 'Luna Deep: DJ Deep House & Melodic en Madrid | XPEAK',      desc: 'Perfil de Luna Deep, DJ referente del deep house en Madrid. Sesiones melódicas con vinilo y producción propia. 11 años de experiencia. Contrata online.',  ogTitle: 'Luna Deep: DJ Deep House Madrid | XPEAK',      ogDesc: 'DJ referente del deep house en Madrid. Vinilo y producción propia. Contrata online en XPEAK.',      ogType: 'profile' },
  { path: '/p/mc-rafaga',     title: 'MC Ráfaga: DJ Urbano & Reggaetón en Barcelona | XPEAK',     desc: 'Perfil de MC Ráfaga, DJ urbano especializado en reggaetón y música latina en Barcelona. 6 años de experiencia. Contrata online en XPEAK.',                ogTitle: 'MC Ráfaga: DJ Urbano Barcelona | XPEAK',        ogDesc: 'DJ urbano y reggaetón en Barcelona. El más solicitado de la ciudad. Contrata en XPEAK.',           ogType: 'profile' },
  { path: '/p/sara-beats',    title: 'Sara Beats: DJ Comercial & Top Hits en Sevilla | XPEAK',    desc: 'Perfil de Sara Beats, DJ versátil especializada en música comercial y top hits en Sevilla. Bodas, eventos y discotecas. Contrata online.',                 ogTitle: 'Sara Beats: DJ Comercial Sevilla | XPEAK',      ogDesc: 'DJ versátil para bodas y eventos en Sevilla. Comercial, Top 40. Contrata online en XPEAK.',        ogType: 'profile' },
  { path: '/p/carla-vega',    title: 'Carla Vega: Azafata VIP & Hostess en Madrid | XPEAK',       desc: 'Perfil de Carla Vega, azafata profesional con experiencia en clubs de alto standing en Madrid. Protocolo, multilingüe EN/FR. Contrata online.',          ogTitle: 'Carla Vega: Hostess VIP Madrid | XPEAK',        ogDesc: 'Azafata VIP en Madrid. Protocolo y multilingüe EN/FR. Experiencia en clubs de alto standing.',    ogType: 'profile' },
  { path: '/p/marcos-rios',   title: 'Marcos Ríos: Camarero VIP & Flair Bartender en Madrid | XPEAK', desc: 'Perfil de Marcos Ríos, barman con espectáculo en Madrid. Coctelería molecular y flair para eventos exclusivos. Certificado WSET. Contrata online.',  ogTitle: 'Marcos Ríos: Flair Bartender Madrid | XPEAK',   ogDesc: 'Barman con espectáculo en Madrid. Coctelería molecular y flair. Certificado WSET.',                ogType: 'profile' },
  { path: '/p/patricia-sanz', title: 'Patricia Sanz: RRPP & Relaciones Públicas en Madrid | XPEAK', desc: 'Perfil de Patricia Sanz, la RRPP más conectada de Madrid. 10 años de experiencia en gestión de listas y networking VIP. Contrata online.',         ogTitle: 'Patricia Sanz: RRPP Madrid | XPEAK',            ogDesc: 'RRPP premium en Madrid. Gestión de listas, networking VIP. 10 años de experiencia.',               ogType: 'profile' },
  { path: '/p/nadia-glamour', title: 'Nadia Glamour: Maquilladora de Eventos & FX en Madrid | XPEAK', desc: 'Perfil de Nadia Glamour, maquilladora artística especializada en looks de noche y efectos especiales en Madrid. FX Pro, Bodypaint UV. Contrata.',  ogTitle: 'Nadia Glamour: Maquilladora de Noche Madrid | XPEAK', ogDesc: 'Maquilladora artística en Madrid. Looks de noche, FX y Bodypaint UV. Contrata online.',       ogType: 'profile' },
  { path: '/p/ivan-stylez',   title: 'Iván Stylez: Peluquero de Autor & Estilista en Madrid | XPEAK', desc: 'Perfil de Iván Stylez, estilista capilar de autor con experiencia en desfiles y eventos nocturnos en Madrid. Color Expert. Contrata online.',     ogTitle: 'Iván Stylez: Peluquero de Autor Madrid | XPEAK', ogDesc: 'Estilista capilar de autor en Madrid. Color Expert, extensiones y peinado de evento.',              ogType: 'profile' },
  { path: '/p/alicia-moon',   title: 'Alicia Moon: Estilista Integral Nocturna en Madrid | XPEAK', desc: 'Perfil de Alicia Moon, estilista de imagen nocturna en Madrid. Vestuario, asesoría de estilo y personal shopping con luxury brands. Contrata online.', ogTitle: 'Alicia Moon: Estilista Nocturna Madrid | XPEAK', ogDesc: 'Estilismo integral nocturno en Madrid. Vestuario, asesoría de imagen y luxury brands.',              ogType: 'profile' },
  { path: '/p/diego-noir',    title: 'Diego Noir: Estilista Moda Nocturna & Streetwear en Madrid | XPEAK', desc: 'Perfil de Diego Noir, estilista de moda nocturna y streetwear en Madrid. Diseño custom de outfits para artistas y clubs. Contrata online.',  ogTitle: 'Diego Noir: Moda Nocturna Madrid | XPEAK',      ogDesc: 'Estilista de moda nocturna y streetwear en Madrid. Diseño custom para artistas.',                  ogType: 'profile' },
  { path: '/p/carlos-flash',  title: 'Carlos Flash: Fotógrafo de Eventos Nocturnos en Madrid | XPEAK', desc: 'Perfil de Carlos Flash, fotógrafo especializado en eventos nocturnos y fiestas en Madrid. Entrega en 24h. Canon R5. Contrata online en XPEAK.',  ogTitle: 'Carlos Flash: Fotógrafo Eventos Madrid | XPEAK', ogDesc: 'Fotógrafo de eventos nocturnos en Madrid. Entrega 24h. Equipo Canon R5. Contrata online.',          ogType: 'profile' },
  { path: '/p/marta-lens',    title: 'Marta Lens: Videógrafa & Aftermovies en Madrid | XPEAK',    desc: 'Perfil de Marta Lens, videógrafa especializada en aftermovies cinematográficos para salas y festivales en Madrid. 4K Cinema, Drone. Contrata online.',  ogTitle: 'Marta Lens: Videógrafa Madrid | XPEAK',         ogDesc: 'Aftermovies cinematográficos en Madrid. 4K Cinema y drone. Para salas y festivales.',              ogType: 'profile' },
  { path: '/p/zoe-viral',     title: 'Zoe Viral: Creadora de Contenido UGC & TikTok en Madrid | XPEAK', desc: 'Perfil de Zoe Viral, creadora de contenido viral para clubs y eventos nocturnos en Madrid. +200K seguidores en TikTok y Reels. Contrata online.', ogTitle: 'Zoe Viral: Creadora Contenido Madrid | XPEAK',  ogDesc: 'Contenido viral para clubs en Madrid. +200K seguidores. TikTok, Reels y UGC Creator.',              ogType: 'profile' },
  { path: '/p/alex-neon',     title: 'Álex Neon: Diseñador Gráfico & Flyers para Eventos en Madrid | XPEAK', desc: 'Perfil de Álex Neon, diseñador gráfico especializado en identidad visual para salas y promotoras en Madrid. Flyers, branding, cartelería. Contrata.', ogTitle: 'Álex Neon: Diseñador Flyers Madrid | XPEAK', ogDesc: 'Identidad visual para salas y promotoras en Madrid. Flyers, branding y cartelería.', ogType: 'profile' },
  { path: '/p/paula-motion',  title: 'Paula Motion: Motion Graphics & Visuales LED en Madrid | XPEAK', desc: 'Perfil de Paula Motion, diseñadora de motion graphics para pantallas LED en salas y festivales de Madrid. After Effects y LED Mapping. Contrata.',  ogTitle: 'Paula Motion: Motion Graphics Madrid | XPEAK',  ogDesc: 'Motion graphics para pantallas LED en salas y festivales de Madrid. After Effects y VDMX.',        ogType: 'profile' },
  { path: '/p/ruben-vj',      title: 'Rubén VJ: Video Jockey & Visuales Live en Madrid | XPEAK',   desc: 'Perfil de Rubén VJ, video jockey con setup propio en Madrid. Proyecciones inmersivas sincronizadas con el DJ. Resolume y VDMX. Contrata online.',     ogTitle: 'Rubén VJ: Video Jockey Madrid | XPEAK',         ogDesc: 'VJ con setup propio en Madrid. Proyecciones inmersivas sincronizadas con el DJ. Resolume/VDMX.',  ogType: 'profile' },
  { path: '/p/laura-promo',   title: 'Laura Promo: Brand Ambassador & Street Team en Madrid | XPEAK', desc: 'Perfil de Laura Promo, promotora profesional con experiencia en acciones de guerrilla y street marketing en Madrid. Flyering y registro in-situ.',  ogTitle: 'Laura Promo: Brand Ambassador Madrid | XPEAK',  ogDesc: 'Promotora profesional en Madrid. Street team, flyering y registro in-situ. Experiencia real.',    ogType: 'profile' },
  { path: '/p/javi-street',   title: 'Javi Street: Promotor & Soporte de Marca en Madrid | XPEAK', desc: 'Perfil de Javi Street, promotor de marca en eventos nocturnos en Madrid. QR Campaigns, activaciones y gestión de stands. Contrata online en XPEAK.',  ogTitle: 'Javi Street: Promotor Eventos Madrid | XPEAK',  ogDesc: 'Soporte de marca en eventos nocturnos en Madrid. QR Campaigns, activaciones y stands.',            ogType: 'profile' },

  // ── Directorio público ────────────────────────────────────────────────────
  {
    path: '/directorio/dj',
    title: 'Contratar DJ para eventos en España: Directorio XPEAK',
    desc: 'Directorio de DJs para bodas, comuniones y eventos en España. Perfiles verificados, precios reales y contacto directo.',
    ogTitle: 'Directorio de DJs para eventos | XPEAK',
    ogDesc: 'Encuentra y contrata DJs para tu evento. Perfiles reales, precios visibles, contacto directo.',
    ogType: 'website',
  },
  {
    path: '/directorio/djs-emergentes',
    title: 'Cantera XPEAK: DJs emergentes para eventos',
    desc: 'Cantera XPEAK: DJs emergentes en España con proyección. El equipo de XPEAK escucha sus sesiones y los sube al directorio profesional cuando su nivel lo demuestra.',
    ogTitle: 'Cantera XPEAK | DJs emergentes',
    ogDesc: 'DJs que empiezan y tienen proyección, revisados por XPEAK. Contacta por mensaje para conocer su trabajo.',
    ogType: 'website',
  },
  {
    path: '/directorio/fotografo',
    title: 'Contratar fotógrafo para eventos en España: Directorio XPEAK',
    desc: 'Directorio de fotógrafos para bodas y eventos en España. Portfolios reales, precios visibles, contacto directo.',
    ogTitle: 'Directorio de fotógrafos para eventos | XPEAK',
    ogDesc: 'Encuentra fotógrafos para tu boda o evento. Portfolios reales y precios visibles.',
    ogType: 'website',
  },
  {
    path: '/directorio/staff',
    title: 'Contratar camareros para eventos en España: Directorio XPEAK',
    desc: 'Directorio de camareros y personal de sala para eventos en España. Perfiles reales, precios por jornada.',
    ogTitle: 'Directorio de camareros para eventos | XPEAK',
    ogDesc: 'Encuentra camareros para tu evento. Perfiles reales y precios por jornada.',
    ogType: 'website',
  },
  {
    path: '/directorio/azafata',
    title: 'Contratar azafatas para eventos en España: Directorio XPEAK',
    desc: 'Directorio de azafatas para eventos en España. Perfiles reales, disponibilidad y precios por jornada.',
    ogTitle: 'Directorio de azafatas para eventos | XPEAK',
    ogDesc: 'Encuentra azafatas de imagen y hostess para tu evento. Perfiles reales, contacto directo.',
    ogType: 'website',
  },
  {
    path: '/directorio/maquillaje',
    title: 'Contratar maquilladora o peluquera a domicilio: Directorio XPEAK',
    desc: 'Directorio de maquilladoras y peluqueras para bodas, comuniones y eventos en España. También peluquera a domicilio para el día a día. Portfolios y precios reales.',
    ogTitle: 'Directorio de maquilladoras y peluqueras | XPEAK',
    ogDesc: 'Encuentra maquilladora o peluquera para tu boda o evento. Portfolios reales y contacto directo.',
    ogType: 'website',
  },
  {
    path: '/directorio/promotores',
    title: 'Contratar promotores y RRPP para eventos: Directorio XPEAK',
    desc: 'Directorio de promotores y RRPP para clubs y eventos en España. Perfiles verificados y contacto directo.',
    ogTitle: 'Directorio de promotores para eventos | XPEAK',
    ogDesc: 'Encuentra promotores y RRPP para tu evento o sala. Perfiles verificados.',
    ogType: 'website',
  },
  {
    path: '/directorio/camareros',
    title: 'Contratar camareros para bodas y eventos en España | XPEAK',
    desc: 'Directorio de camareros para bodas y eventos en España. Personal de sala verificado, precios visibles y contacto directo.',
    ogTitle: 'Directorio de camareros para eventos | XPEAK',
    ogDesc: 'Camareros profesionales para bodas, banquetes y eventos. Precio por jornada.',
    ogType: 'website',
  },
  {
    path: '/directorio/catering',
    title: 'Contratar catering para bodas y eventos en España | XPEAK',
    desc: 'Directorio de catering y chefs para bodas y eventos en España. Menús por persona, barra libre y showcooking. Precios reales.',
    ogTitle: 'Directorio de catering para eventos | XPEAK',
    ogDesc: 'Catering completo, chefs privados y barra de cócteles para tu evento.',
    ogType: 'website',
  },
  {
    path: '/directorio/grupo-musical',
    title: 'Contratar grupo musical para boda y eventos en España | XPEAK',
    desc: 'Directorio de grupos musicales para bodas y eventos en España. Jazz, clásica, pop, flamenco. Precios reales y contacto directo.',
    ogTitle: 'Directorio de grupos musicales | XPEAK',
    ogDesc: 'Bandas, cuartetos y música en vivo para bodas y eventos.',
    ogType: 'website',
  },
  {
    path: '/directorio/animador',
    title: 'Contratar animador para eventos en España | XPEAK',
    desc: 'Directorio de animadores para bodas, comuniones y fiestas en España. Perfiles verificados, precios reales y contacto directo.',
    ogTitle: 'Directorio de animadores | XPEAK',
    ogDesc: 'Animadores infantiles y entertainers para comuniones, bodas y fiestas.',
    ogType: 'website',
  },
  {
    path: '/directorio/mago',
    title: 'Contratar mago para eventos y bodas en España | XPEAK',
    desc: 'Directorio de magos para bodas, comuniones y eventos en España. Magia close-up y shows escénicos. Precios reales.',
    ogTitle: 'Directorio de magos | XPEAK',
    ogDesc: 'Magos de close-up y escenario para bodas, cenas de empresa y eventos.',
    ogType: 'website',
  },
  {
    path: '/directorio/humorista',
    title: 'Contratar humorista para eventos en España | XPEAK',
    desc: 'Directorio de humoristas y monologuistas para bodas y eventos en España. Shows a medida, precios reales y contacto directo.',
    ogTitle: 'Directorio de humoristas | XPEAK',
    ogDesc: 'Cómicos y monologuistas para bodas, cenas de empresa y eventos privados.',
    ogType: 'website',
  },
  {
    path: '/directorio/bailarin',
    title: 'Contratar bailarines para eventos en España | XPEAK',
    desc: 'Directorio de bailarines y compañías de danza para bodas y eventos en España. Flamenco, urbano y coreografías a medida.',
    ogTitle: 'Directorio de bailarines | XPEAK',
    ogDesc: 'Shows de baile, flamenco y coreografías para bodas, galas y eventos.',
    ogType: 'website',
  },
  {
    path: '/directorio/speaker',
    title: 'Contratar speaker y maestro de ceremonias en España | XPEAK',
    desc: 'Directorio de speakers, presentadores y MCs para bodas y eventos en España. Perfiles verificados y contacto directo.',
    ogTitle: 'Directorio de speakers y MCs | XPEAK',
    ogDesc: 'Presentadores, maestros de ceremonias y ponentes para tu evento.',
    ogType: 'website',
  },
  {
    path: '/directorio/vestuario',
    title: 'Contratar estilista para bodas y eventos en España | XPEAK',
    desc: 'Directorio de estilistas y profesionales de vestuario en España. Novias, artistas y producciones. Contacto directo.',
    ogTitle: 'Directorio de estilistas | XPEAK',
    ogDesc: 'Estilistas y vestuario para novias, artistas y producciones.',
    ogType: 'website',
  },
  {
    path: '/directorio/photo-booth',
    title: 'Alquilar Photo Booth para boda y eventos en España | XPEAK',
    desc: 'Directorio de photo booth para bodas y eventos en España. Clásico, 360 y espejo glamour. Contacto directo.',
    ogTitle: 'Directorio de photo booth | XPEAK',
    ogDesc: 'Cabinas de fotos, photo booth 360 y espejos glamour para tu evento.',
    ogType: 'website',
  },
  {
    path: '/directorio/food-truck',
    title: 'Alquilar Food Truck para bodas y eventos en España | XPEAK',
    desc: 'Directorio de food trucks para bodas, festivales y eventos de empresa en España. Hamburguesas, tacos, pizza y más. Contacto directo y precios reales.',
    ogTitle: 'Directorio de food trucks | XPEAK',
    ogDesc: 'Food trucks para bodas, festivales, eventos de empresa y fiestas privadas.',
    ogType: 'website',
  },
  {
    path: '/directorio/disco-movil',
    title: 'Contratar disco móvil para bodas y fiestas en España | XPEAK',
    desc: 'Directorio de disco móvil para bodas, comuniones y fiestas de pueblo en España. Sonido, luces y DJ, precios reales y contacto directo.',
    ogTitle: 'Directorio de disco móvil | XPEAK',
    ogDesc: 'Sonido, luces y DJ montado en tu boda, comunión o fiesta.',
    ogType: 'website',
  },
  {
    path: '/directorio/wedding-planner',
    title: 'Contratar wedding planner para tu boda en España: Directorio XPEAK',
    desc: 'Directorio de wedding planners y coordinadores/as de eventos en España. Organización integral de bodas y celebraciones. Precios reales y contacto directo.',
    ogTitle: 'Directorio de wedding planners | XPEAK',
    ogDesc: 'Encuentra wedding planners y coordinadores/as de eventos para tu boda.',
    ogType: 'website',
  },
  {
    path: '/directorio/diseno-grafico',
    title: 'Contratar diseño gráfico para bodas y eventos en España | XPEAK',
    desc: 'Directorio de diseñadores gráficos para bodas y eventos en España. Invitaciones, cartelería y visuales a medida. Contacto directo.',
    ogTitle: 'Directorio de diseño gráfico | XPEAK',
    ogDesc: 'Diseñadores gráficos para invitaciones, cartelería e identidad visual de tu evento.',
    ogType: 'website',
  },
  {
    path: '/directorio/tecnico-sonido',
    title: 'Contratar técnico de sonido y montaje para eventos en España | XPEAK',
    desc: 'Directorio de técnicos de sonido, iluminación y montaje de escenario en España. Con equipo propio o solo mano de obra. Tarifa por jornada y contacto directo.',
    ogTitle: 'Directorio de técnicos de sonido y montaje | XPEAK',
    ogDesc: 'Sonido, iluminación y montaje de escenario para bodas, festivales y eventos.',
    ogType: 'website',
  },
  {
    path: '/directorio/alquiler-equipos',
    title: 'Alquiler de equipos para eventos: sonido, DJ, luces y fotomatón | XPEAK',
    desc: 'Alquiler de equipos para eventos en España: sonido, equipo de DJ, backline, luces, fotomatón, escenarios y mobiliario. Para organizadores y profesionales. Precio por día y contacto directo.',
    ogTitle: 'Alquiler de equipos para eventos | XPEAK',
    ogDesc: 'Sonido, DJ, luces, fotomatón, escenarios y mobiliario por día para tu evento.',
    ogType: 'website',
  },
  {
    path: '/directorio/navidad',
    title: 'Reyes Magos y Papá Noel: publica tu perfil | XPEAK',
    desc: '¿Trabajas de Rey Mago, Baltasar o Papá Noel? Publica tu perfil en XPEAK para que te encuentren empresas, colegios y familias.',
    ogTitle: 'Reyes Magos y Papá Noel: publica tu perfil | XPEAK',
    ogDesc: '¿Trabajas de Rey Mago, Baltasar o Papá Noel? Publica tu perfil en XPEAK para que te encuentren empresas, colegios y familias.',
    ogType: 'website',
  },
  {
    path: '/directorio/limpieza',
    title: 'Servicios de limpieza para eventos y locales | XPEAK',
    desc: 'Directorio de servicios de limpieza para eventos: limpieza antes, durante y después de bodas, fiestas y eventos de empresa. Locales, salas y fincas. Contacto directo.',
    ogTitle: 'Limpieza para eventos | XPEAK',
    ogDesc: 'Limpieza antes, durante y después de tu evento: locales, salas, fincas y recogida de residuos.',
    ogType: 'website',
  },
  {
    path: '/directorio/locales-eventos',
    title: 'Alquilar locales para eventos en España | XPEAK',
    desc: 'Directorio de locales para bodas, fiestas corporativas y eventos privados en España. Espacios únicos con opciones de catering. Contacto directo con propietarios.',
    ogTitle: 'Alquilar locales para eventos | XPEAK',
    ogDesc: 'Locales para bodas, fiestas y eventos privados en toda España. Espacios con catering incluido.',
    ogType: 'website',
  },
  {
    path: '/socials',
    title: 'Agenda de Socials de Baile: Salsa, Bachata y Kizomba | XPEAK',
    desc: 'Socials y congresos de salsa, bachata y kizomba en toda España. Encuentra dónde bailar esta semana o publica tu evento.',
    ogTitle: 'Agenda de Socials de Baile | XPEAK',
    ogDesc: 'Socials y congresos de salsa, bachata y kizomba en toda España.',
    ogType: 'website',
  },

  // ── Hub pages nuevas ──────────────────────────────────────────────────────
  {
    path: '/blog/fotografos-eventos',
    title: 'Fotógrafos para eventos España: guía completa 2027 | XPEAK',
    desc: 'Todo sobre contratar fotógrafo para bodas, comuniones y eventos en España. Precios reales, diferencias por tipo de evento y qué incluye el servicio.',
    ogTitle: 'Fotógrafos para eventos España: guía completa 2027 | XPEAK',
    ogDesc: 'Precios de fotógrafos para bodas, comuniones y eventos en España. Guías por tipo de evento.',
    ogType: 'article',
  },
  {
    path: '/blog/comuniones-guia-completa',
    title: 'Comuniones España: guía completa presupuesto 2027 | XPEAK',
    desc: 'Organizar una comunión en España: cuesta de media 6.800 €. Precio del cubierto, el DJ, la disco móvil, la animación y el mago, con su fuente.',
    ogTitle: 'Comuniones España: guía completa presupuesto 2027 | XPEAK',
    ogDesc: 'Organizar una comunión en España: cuesta de media 6.800 €. Precio del cubierto, el DJ, la disco móvil, la animación y el mago, con su fuente.',
    ogType: 'article',
  },

  // ── SEO Local ─────────────────────────────────────────────────────────────
  {
    path: '/blog/dj-bodas-barcelona',
    title: 'DJ para bodas en Barcelona y el Maresme: precio 2027 | XPEAK',
    desc: 'Cuánto cuesta un DJ de boda en Barcelona en 2027, cuánto es normal pagar por el desplazamiento al Maresme, el Penedès o Sitges y hasta qué hora puede sonar la música.',
    ogTitle: 'DJ para bodas en Barcelona y el Maresme: precio 2027',
    ogDesc: 'Cuánto cuesta un DJ de boda en Barcelona en 2027, cuánto es normal pagar por el desplazamiento al Maresme, el Penedès o Sitges y hasta qué hora puede sonar la música.',
    ogType: 'article',
  },
  { path: '/blog/dj-bodas-valencia', title: 'DJ para bodas en Valencia: precio 2027 y los minutos del arroz | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Valencia en 2027, qué hacer con los 18 minutos del arroz y qué cambia entre una alquería, la playa y el centro.', ogTitle: 'DJ para bodas en Valencia: precio 2027 y los minutos del arroz', ogDesc: 'Cuánto cuesta un DJ para una boda en Valencia en 2027, qué hacer con los 18 minutos del arroz y qué cambia entre una alquería, la playa y el centro.', ogType: 'article' },
  { path: '/blog/dj-bodas-bilbao', title: 'DJ para bodas en Bilbao: precio 2027 y el momento del aurresku | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Bilbao en 2027, cómo se prepara el momento del aurresku y en qué se diferencia un caserío de un salón junto a la ría.', ogTitle: 'DJ para bodas en Bilbao: precio 2027 y el momento del aurresku', ogDesc: 'Cuánto cuesta un DJ para una boda en Bilbao en 2027, cómo se prepara el momento del aurresku y en qué se diferencia un caserío de un salón junto a la ría.', ogType: 'article' },
  { path: '/blog/dj-bodas-mallorca', title: 'DJ para bodas en Mallorca: precio 2027 e invitados de tres países | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Mallorca en 2027, qué canciones levantan a alemanes, ingleses y españoles a la vez y qué cambia según la zona.', ogTitle: 'DJ para bodas en Mallorca: precio 2027 e invitados de tres países', ogDesc: 'Cuánto cuesta un DJ para una boda en Mallorca en 2027, qué canciones levantan a alemanes, ingleses y españoles a la vez y qué cambia según la zona.', ogType: 'article' },
  {
    path: '/blog/fotografo-boda-valencia',
    title: 'Fotógrafo para bodas en Valencia: precio y guía 2027 | XPEAK',
    desc: 'Precio medio de un fotógrafo de boda en Valencia con su fuente, cómo hacer las fotos al atardecer en la Albufera y en qué época hay arroz, agua o Fallas.',
    ogTitle: 'Fotógrafo para bodas en Valencia: precio y guía 2027',
    ogDesc: 'Precio medio de un fotógrafo de boda en Valencia con su fuente, cómo hacer las fotos al atardecer en la Albufera y en qué época hay arroz, agua o Fallas.',
    ogType: 'article',
  },
  {
    path: '/blog/fotografo-boda-sevilla',
    title: 'Fotógrafo para bodas en Sevilla: precio y guía 2027 | XPEAK',
    desc: 'Precio medio de un fotógrafo de boda en Sevilla con su fuente, cuánto cobra el Real Alcázar por las fotos y qué hacer con el calor y el sol alto.',
    ogTitle: 'Fotógrafo para bodas en Sevilla: precio y guía 2027',
    ogDesc: 'Precio medio de un fotógrafo de boda en Sevilla con su fuente, cuánto cobra el Real Alcázar por las fotos y qué hacer con el calor y el sol alto.',
    ogType: 'article',
  },
  { path: '/blog/dj-bodas-sevilla', title: 'DJ para bodas en Sevilla: precio 2027 y cuándo van las sevillanas | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Sevilla en 2027, cuándo poner las sevillanas sin vaciar la pista y a qué hora se puede bailar en una hacienda.', ogTitle: 'DJ para bodas en Sevilla: precio 2027 y cuándo van las sevillanas', ogDesc: 'Cuánto cuesta un DJ para una boda en Sevilla en 2027, cuándo poner las sevillanas sin vaciar la pista y a qué hora se puede bailar en una hacienda.', ogType: 'article' },
  { path: '/blog/dj-bodas-malaga', title: 'DJ para bodas en Málaga: precio 2027 y qué hacer con los aviones | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Málaga en 2027, cómo hacer la ceremonia en una finca cerca del aeropuerto y qué cambia entre costa, sierra y ciudad.', ogTitle: 'DJ para bodas en Málaga: precio 2027 y qué hacer con los aviones', ogDesc: 'Cuánto cuesta un DJ para una boda en Málaga en 2027, cómo hacer la ceremonia en una finca cerca del aeropuerto y qué cambia entre costa, sierra y ciudad.', ogType: 'article' },
  { path: '/blog/dj-bodas-zaragoza', title: 'DJ para bodas en Zaragoza: precio 2027 y una jota para los novios | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Zaragoza en 2027, cómo escribir y colocar una jota para los novios y qué hacer con el cierzo en la ceremonia.', ogTitle: 'DJ para bodas en Zaragoza: precio 2027 y una jota para los novios', ogDesc: 'Cuánto cuesta un DJ para una boda en Zaragoza en 2027, cómo escribir y colocar una jota para los novios y qué hacer con el cierzo en la ceremonia.', ogType: 'article' },
  { path: '/blog/dj-bodas-granada', title: 'DJ para bodas en Granada: precio 2027 y cómo llegar arriba | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Granada en 2027, cómo se sube el equipo a un carmen del Albaicín y por qué hace falta una chaqueta en septiembre.', ogTitle: 'DJ para bodas en Granada: precio 2027 y cómo llegar arriba', ogDesc: 'Cuánto cuesta un DJ para una boda en Granada en 2027, cómo se sube el equipo a un carmen del Albaicín y por qué hace falta una chaqueta en septiembre.', ogType: 'article' },
  { path: '/blog/dj-bodas-ibiza', title: 'DJ para bodas en Ibiza: precio 2027, puesta de sol y villas | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Ibiza en 2027, a qué hora se pone el sol cada día, qué preguntar en una villa y cómo encajar ceremonia, cena y baile.', ogTitle: 'DJ para bodas en Ibiza: precio 2027, puesta de sol y villas', ogDesc: 'Cuánto cuesta un DJ para una boda en Ibiza en 2027, a qué hora se pone el sol cada día, qué preguntar en una villa y cómo encajar ceremonia, cena y baile.', ogType: 'article' },
  { path: '/blog/dj-bodas-murcia', title: 'DJ para bodas en Murcia: precio 2027 y el momento del ramo | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Murcia en 2027, cómo se cuadra la música con el ramo o la entrada y a qué hora se puede estar fuera en julio.', ogTitle: 'DJ para bodas en Murcia: precio 2027 y el momento del ramo', ogDesc: 'Cuánto cuesta un DJ para una boda en Murcia en 2027, cómo se cuadra la música con el ramo o la entrada y a qué hora se puede estar fuera en julio.', ogType: 'article' },
  { path: '/blog/dj-bodas-alicante', title: 'DJ para bodas en Alicante: precio 2027, costa e interior | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Alicante en 2027, cómo repartir la noche entre familias de varios países y qué cambia entre la costa y Alcoy.', ogTitle: 'DJ para bodas en Alicante: precio 2027, costa e interior', ogDesc: 'Cuánto cuesta un DJ para una boda en Alicante en 2027, cómo repartir la noche entre familias de varios países y qué cambia entre la costa y Alcoy.', ogType: 'article' },
  {
    path: '/blog/dj-bodas-cordoba',
    title: 'DJ para bodas en Córdoba: precio 2027 y a qué hora empezar el baile | XPEAK',
    desc: 'Cuánto cuesta un DJ para una boda en Córdoba en 2027, a qué hora se puede bailar en el patio cada mes con datos de AEMET y qué cambia en el centro, en un cortijo o en la sierra.',
    ogTitle: 'DJ para bodas en Córdoba: precio 2027 y a qué hora empezar el baile',
    ogDesc: 'Cuánto cuesta un DJ para una boda en Córdoba en 2027, a qué hora se puede bailar en el patio cada mes con datos de AEMET y qué cambia en el centro, en un cortijo o en la sierra.',
    ogType: 'article',
  },
  { path: '/blog/dj-bodas-valladolid', title: 'DJ para bodas en Valladolid: precio 2027 y bodegas | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Valladolid en 2027, qué le pasa a la música en una bodega excavada y cómo montar en Ribera, Rueda y Cigales.', ogTitle: 'DJ para bodas en Valladolid: precio 2027 y bodegas', ogDesc: 'Cuánto cuesta un DJ para una boda en Valladolid en 2027, qué le pasa a la música en una bodega excavada y cómo montar en Ribera, Rueda y Cigales.', ogType: 'article' },
  { path: '/blog/dj-bodas-a-coruna', title: 'DJ para bodas en A Coruña: precio 2027 y qué hacer con el viento | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en A Coruña en 2027, cómo evitar que el viento se coma la ceremonia y qué cambia entre un pazo, la costa y la ciudad.', ogTitle: 'DJ para bodas en A Coruña: precio 2027 y qué hacer con el viento', ogDesc: 'Cuánto cuesta un DJ para una boda en A Coruña en 2027, cómo evitar que el viento se coma la ceremonia y qué cambia entre un pazo, la costa y la ciudad.', ogType: 'article' },
  { path: '/blog/dj-bodas-tenerife', title: 'DJ para bodas en Tenerife: precio 2027, norte o sur | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Tenerife en 2027, qué tiempo hace en el norte y en el sur, y cómo organizar a los invitados con dos aeropuertos.', ogTitle: 'DJ para bodas en Tenerife: precio 2027, norte o sur', ogDesc: 'Cuánto cuesta un DJ para una boda en Tenerife en 2027, qué tiempo hace en el norte y en el sur, y cómo organizar a los invitados con dos aeropuertos.', ogType: 'article' },
  { path: '/blog/dj-bodas-san-sebastian', title: 'DJ para bodas en San Sebastián: precio 2027 y plan de lluvia | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en San Sebastián en 2027, qué es una galerna, cómo preparar el plan de lluvia y qué cambia entre ciudad, costa y caserío.', ogTitle: 'DJ para bodas en San Sebastián: precio 2027 y plan de lluvia', ogDesc: 'Cuánto cuesta un DJ para una boda en San Sebastián en 2027, qué es una galerna, cómo preparar el plan de lluvia y qué cambia entre ciudad, costa y caserío.', ogType: 'article' },
  { path: '/blog/dj-bodas-vitoria', title: 'DJ para bodas en Vitoria: precio 2027, bodegas y fechas | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Vitoria-Gasteiz en 2027, cómo ensayar la entrada al salón y qué cambia en una bodega de Rioja Alavesa.', ogTitle: 'DJ para bodas en Vitoria: precio 2027, bodegas y fechas', ogDesc: 'Cuánto cuesta un DJ para una boda en Vitoria-Gasteiz en 2027, cómo ensayar la entrada al salón y qué cambia en una bodega de Rioja Alavesa.', ogType: 'article' },
  { path: '/blog/dj-bodas-pamplona', title: 'DJ para bodas en Pamplona: precio 2027 y altura del salón | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Pamplona en 2027, qué altura de techo piden las luces y qué cambia entre la ciudad, la Ultzama y la Ribera.', ogTitle: 'DJ para bodas en Pamplona: precio 2027 y altura del salón', ogDesc: 'Cuánto cuesta un DJ para una boda en Pamplona en 2027, qué altura de techo piden las luces y qué cambia entre la ciudad, la Ultzama y la Ribera.', ogType: 'article' },
  { path: '/blog/dj-bodas-santander', title: 'DJ para bodas en Santander: precio 2027 y plan de vuelta | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Santander en 2027, cuándo poner la última canción si hay barco o autobús y qué hacer los días de lluvia.', ogTitle: 'DJ para bodas en Santander: precio 2027 y plan de vuelta', ogDesc: 'Cuánto cuesta un DJ para una boda en Santander en 2027, cuándo poner la última canción si hay barco o autobús y qué hacer los días de lluvia.', ogType: 'article' },
  { path: '/blog/dj-bodas-oviedo', title: 'DJ para bodas en Oviedo y Asturias: precio 2027 | XPEAK', desc: 'Cuánto cuesta un DJ de boda en Oviedo, Gijón y el resto de Asturias en 2027, cuántos días llueve cada mes según AEMET y qué pedirle para no quedarte sin baile.', ogTitle: 'DJ para bodas en Oviedo y Asturias: precio 2027', ogDesc: 'Cuánto cuesta un DJ de boda en Oviedo, Gijón y el resto de Asturias en 2027, cuántos días llueve cada mes según AEMET y qué pedirle para no quedarte sin baile.', ogType: 'article' },
  { path: '/blog/dj-bodas-vigo', title: 'DJ para bodas en Vigo: precio 2027, pazos y rías | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Vigo en 2027, cómo se mezcla con gaitas y pandeteras y qué cambia entre un pazo, la ría y un salón.', ogTitle: 'DJ para bodas en Vigo: precio 2027, pazos y rías', ogDesc: 'Cuánto cuesta un DJ para una boda en Vigo en 2027, cómo se mezcla con gaitas y pandeteras y qué cambia entre un pazo, la ría y un salón.', ogType: 'article' },
  { path: '/blog/dj-bodas-santiago', title: 'DJ para bodas en Santiago de Compostela: precio 2027 | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Santiago de Compostela en 2027, cómo suena la música en un claustro, un pazo o una carballeira y qué hacer si llueve.', ogTitle: 'DJ para bodas en Santiago de Compostela: precio 2027', ogDesc: 'Cuánto cuesta un DJ para una boda en Santiago de Compostela en 2027, cómo suena la música en un claustro, un pazo o una carballeira y qué hacer si llueve.', ogType: 'article' },
  { path: '/blog/dj-bodas-logrono', title: 'DJ para bodas en Logroño: precio 2027, bodegas y vendimia | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Logroño en 2027, a qué ritmo abrir la pista y qué cambia en una bodega de La Rioja cuando coincide la vendimia.', ogTitle: 'DJ para bodas en Logroño: precio 2027, bodegas y vendimia', ogDesc: 'Cuánto cuesta un DJ para una boda en Logroño en 2027, a qué ritmo abrir la pista y qué cambia en una bodega de La Rioja cuando coincide la vendimia.', ogType: 'article' },
  { path: '/blog/dj-bodas-burgos', title: 'DJ para bodas en Burgos: precio 2027 y hora de cierre | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Burgos en 2027, cómo dejar cerrada la hora de fin y qué hacer con el frío de noche, también en pleno agosto.', ogTitle: 'DJ para bodas en Burgos: precio 2027 y hora de cierre', ogDesc: 'Cuánto cuesta un DJ para una boda en Burgos en 2027, cómo dejar cerrada la hora de fin y qué hacer con el frío de noche, también en pleno agosto.', ogType: 'article' },
  { path: '/blog/dj-bodas-salamanca', title: 'DJ para bodas en Salamanca: precio 2027 y qué hacer con la tuna | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Salamanca en 2027, cómo bajar la música cuando entra la tuna y qué cambia entre la ciudad, la sierra y una finca.', ogTitle: 'DJ para bodas en Salamanca: precio 2027 y qué hacer con la tuna', ogDesc: 'Cuánto cuesta un DJ para una boda en Salamanca en 2027, cómo bajar la música cuando entra la tuna y qué cambia entre la ciudad, la sierra y una finca.', ogType: 'article' },
  { path: '/blog/dj-bodas-leon', title: 'DJ para bodas en León: precio 2027, frío y fincas | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en León en 2027, por qué hace falta chaqueta en agosto y qué cambia entre la ciudad, el Bierzo y la montaña.', ogTitle: 'DJ para bodas en León: precio 2027, frío y fincas', ogDesc: 'Cuánto cuesta un DJ para una boda en León en 2027, por qué hace falta chaqueta en agosto y qué cambia entre la ciudad, el Bierzo y la montaña.', ogType: 'article' },
  { path: '/blog/dj-bodas-toledo', title: 'DJ para bodas en Toledo: precio 2027, cigarrales y calor | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Toledo en 2027, qué pasa al subir el equipo al casco, cómo es un cigarral y a qué hora casarse en julio.', ogTitle: 'DJ para bodas en Toledo: precio 2027, cigarrales y calor', ogDesc: 'Cuánto cuesta un DJ para una boda en Toledo en 2027, qué pasa al subir el equipo al casco, cómo es un cigarral y a qué hora casarse en julio.', ogType: 'article' },
  { path: '/blog/dj-bodas-cadiz', title: 'DJ para bodas en Cádiz: precio 2027, playa, marea y levante | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Cádiz en 2027, qué permiso pide la playa, cuánto sube la marea y qué hacer si entra el levante.', ogTitle: 'DJ para bodas en Cádiz: precio 2027, playa, marea y levante', ogDesc: 'Cuánto cuesta un DJ para una boda en Cádiz en 2027, qué permiso pide la playa, cuánto sube la marea y qué hacer si entra el levante.', ogType: 'article' },
  { path: '/blog/dj-bodas-huelva', title: 'DJ para bodas en Huelva: precio 2027, playa y sierra | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Huelva en 2027, qué música va en el cóctel del jamón y qué cambia entre la costa, el Condado y la sierra.', ogTitle: 'DJ para bodas en Huelva: precio 2027, playa y sierra', ogDesc: 'Cuánto cuesta un DJ para una boda en Huelva en 2027, qué música va en el cóctel del jamón y qué cambia entre la costa, el Condado y la sierra.', ogType: 'article' },
  { path: '/blog/dj-bodas-almeria', title: 'DJ para bodas en Almería: precio 2027, cabo y desierto | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Almería en 2027, qué pasa con el viento en el Cabo de Gata, cómo es casarse en Tabernas y qué hacer con las peticiones.', ogTitle: 'DJ para bodas en Almería: precio 2027, cabo y desierto', ogDesc: 'Cuánto cuesta un DJ para una boda en Almería en 2027, qué pasa con el viento en el Cabo de Gata, cómo es casarse en Tabernas y qué hacer con las peticiones.', ogType: 'article' },
  { path: '/blog/dj-bodas-jaen', title: 'DJ para bodas en Jaén: precio 2027 y cómo llevar la pista | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Jaén en 2027, por qué no se puede ir a tope seis horas y qué cambia entre un cortijo, Úbeda, Baeza o la capital.', ogTitle: 'DJ para bodas en Jaén: precio 2027 y cómo llevar la pista', ogDesc: 'Cuánto cuesta un DJ para una boda en Jaén en 2027, por qué no se puede ir a tope seis horas y qué cambia entre un cortijo, Úbeda, Baeza o la capital.', ogType: 'article' },
  { path: '/blog/dj-bodas-las-palmas', title: 'DJ en Gran Canaria para bodas y eventos: precio 2027 | XPEAK', desc: 'Cuánto cuesta un DJ en Gran Canaria en 2027 para una boda, un cumpleaños o una fiesta de empresa, y qué cambia entre la playa, las medianías y la cumbre.', ogTitle: 'DJ en Gran Canaria para bodas y eventos: precio 2027', ogDesc: 'Cuánto cuesta un DJ en Gran Canaria en 2027 para una boda, un cumpleaños o una fiesta de empresa, y qué cambia entre la playa, las medianías y la cumbre.', ogType: 'article' },
  { path: '/blog/dj-bodas-badajoz', title: 'DJ para bodas en Badajoz: precio 2027, calor y Portugal | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Badajoz en 2027, cómo no liarse con la hora si vienen invitados de Portugal y a qué hora empezar con este calor.', ogTitle: 'DJ para bodas en Badajoz: precio 2027, calor y Portugal', ogDesc: 'Cuánto cuesta un DJ para una boda en Badajoz en 2027, cómo no liarse con la hora si vienen invitados de Portugal y a qué hora empezar con este calor.', ogType: 'article' },
  { path: '/blog/dj-bodas-caceres', title: 'DJ para bodas en Cáceres: precio 2027, piedra y cerezos | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Cáceres en 2027, cómo montar en la ciudad monumental, qué tirar a la salida y cuándo florecen los cerezos.', ogTitle: 'DJ para bodas en Cáceres: precio 2027, piedra y cerezos', ogDesc: 'Cuánto cuesta un DJ para una boda en Cáceres en 2027, cómo montar en la ciudad monumental, qué tirar a la salida y cuándo florecen los cerezos.', ogType: 'article' },
  { path: '/blog/dj-bodas-girona', title: 'DJ para bodas en Girona: precio 2027, masías y Costa Brava | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Girona en 2027, cómo encajar una sardana antes del baile y qué cambia entre masía, Costa Brava y montaña.', ogTitle: 'DJ para bodas en Girona: precio 2027, masías y Costa Brava', ogDesc: 'Cuánto cuesta un DJ para una boda en Girona en 2027, cómo encajar una sardana antes del baile y qué cambia entre masía, Costa Brava y montaña.', ogType: 'article' },
  { path: '/blog/dj-bodas-tarragona', title: 'DJ para bodas en Tarragona: precio 2027 y castellers | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Tarragona en 2027, qué necesita una colla castellera en vuestra boda y qué cambia entre costa, Priorat y ciudad.', ogTitle: 'DJ para bodas en Tarragona: precio 2027 y castellers', ogDesc: 'Cuánto cuesta un DJ para una boda en Tarragona en 2027, qué necesita una colla castellera en vuestra boda y qué cambia entre costa, Priorat y ciudad.', ogType: 'article' },
  { path: '/blog/dj-bodas-lleida', title: 'DJ para bodas en Lleida: precio 2027, niebla y fincas | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Lleida en 2027, cómo se organiza una fiesta con niebla y qué cambia entre la ciudad, Les Garrigues y el Pirineo.', ogTitle: 'DJ para bodas en Lleida: precio 2027, niebla y fincas', ogDesc: 'Cuánto cuesta un DJ para una boda en Lleida en 2027, cómo se organiza una fiesta con niebla y qué cambia entre la ciudad, Les Garrigues y el Pirineo.', ogType: 'article' },
  { path: '/blog/dj-bodas-castellon', title: 'DJ para bodas en Castellón: precio 2027, traca y playa | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Castellón en 2027, cuándo meter la música después de la traca y qué cambia entre Benicàssim, Peñíscola y el interior.', ogTitle: 'DJ para bodas en Castellón: precio 2027, traca y playa', ogDesc: 'Cuánto cuesta un DJ para una boda en Castellón en 2027, cuándo meter la música después de la traca y qué cambia entre Benicàssim, Peñíscola y el interior.', ogType: 'article' },
  { path: '/blog/dj-bodas-albacete', title: 'DJ para bodas en Albacete: precio 2027, Feria y fincas | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Albacete en 2027, qué pasa en la Feria de septiembre, cómo son las noches en una finca y cómo regalar una navaja.', ogTitle: 'DJ para bodas en Albacete: precio 2027, Feria y fincas', ogDesc: 'Cuánto cuesta un DJ para una boda en Albacete en 2027, qué pasa en la Feria de septiembre, cómo son las noches en una finca y cómo regalar una navaja.', ogType: 'article' },
  { path: '/plantilla-contrato-dj', title: 'Plantilla Contrato DJ Gratis 2027 | Word y PDF | XPEAK', desc: 'Descarga gratis la plantilla de contrato para DJ. Formato Word editable con todas las cláusulas legales para eventos y bodas en España.', ogTitle: 'Plantilla Contrato DJ Gratis 2027 | XPEAK', ogDesc: 'Plantilla Word editable con cláusulas de cancelación, IVA/IRPF y rider técnico.', ogType: 'website' },
  { path: '/blog/como-contratar-un-dj', title: 'Cómo contratar un DJ en 2027: precio, preguntas y contrato | XPEAK', desc: 'Cómo contratar un DJ en 2027: cuánto cuesta por horas, las tres preguntas que separan a uno bueno, qué escribir en el contrato y con cuánto tiempo llamar.', ogTitle: 'Cómo contratar un DJ en 2027: precio, preguntas y contrato', ogDesc: 'Cómo contratar un DJ en 2027: cuánto cuesta por horas, las tres preguntas que separan a uno bueno, qué escribir en el contrato y con cuánto tiempo llamar.', ogType: 'article' },
  { path: '/blog/dj-empresa-precio', title: 'DJ para eventos de empresa: precio y cómo contratar 2027 | XPEAK', desc: 'Un DJ para una fiesta de empresa sale por 200-400 € las cuatro horas, según lo que publican 46 DJs. A qué volumen va cada momento y qué preguntar.', ogTitle: 'DJ para eventos de empresa: precio 2027 | XPEAK', ogDesc: 'Un DJ para una fiesta de empresa sale por 200-400 € las cuatro horas, según lo que publican 46 DJs. A qué volumen va cada momento y qué preguntar.', ogType: 'article' },
  {
    path: '/blog/fotografo-boda-madrid',
    title: 'Fotógrafo para bodas en Madrid: precio y guía 2027 | XPEAK',
    desc: 'Precio medio y rango de un fotógrafo de boda en Madrid con su fuente, cuánto tiempo se come el tráfico y dónde hacer las fotos de pareja sin perder el cóctel.',
    ogTitle: 'Fotógrafo para bodas en Madrid: precio y guía 2027',
    ogDesc: 'Precio medio y rango de un fotógrafo de boda en Madrid con su fuente, cuánto tiempo se come el tráfico y dónde hacer las fotos de pareja sin perder el cóctel.',
    ogType: 'article',
  },
  {
    path: '/blog/fotografo-boda-barcelona',
    title: 'Fotógrafo para bodas en Barcelona: precio y guía 2027 | XPEAK',
    desc: 'Precio medio de un fotógrafo de boda en Barcelona con su fuente, por qué no podrás posar en el Park Güell y qué sitios funcionan a cada hora.',
    ogTitle: 'Fotógrafo para bodas en Barcelona: precio y guía 2027',
    ogDesc: 'Precio medio de un fotógrafo de boda en Barcelona con su fuente, por qué no podrás posar en el Park Güell y qué sitios funcionan a cada hora.',
    ogType: 'article',
  },
  {
    path: '/blog/como-ser-promotor-eventos',
    title: 'Cómo ser promotor de eventos en España: guía 2027 | XPEAK',
    desc: 'Cómo ser promotor de eventos: qué hace, las cuatro formas de cobrar, el mínimo del convenio de discotecas de 2026 y seis pasos para tu primera sala.',
    ogTitle: 'Cómo ser promotor de eventos en España: guía 2027 | XPEAK',
    ogDesc: 'Cómo ser promotor de eventos: qué hace, las cuatro formas de cobrar, el mínimo del convenio de discotecas de 2026 y seis pasos para tu primera sala.',
    ogType: 'article',
  },
  { path: '/blog/maquilladora-conseguir-clientes', title: 'Maquilladora: cómo conseguir clientas para bodas en 2027 | XPEAK', desc: 'Cómo conseguir clientas si eres maquilladora: qué tres fotos poner primero, cuánto cobrar, qué contestar al primer mensaje y quién te puede recomendar.', ogTitle: 'Maquilladora: cómo conseguir clientas para bodas en 2027', ogDesc: 'Cómo conseguir clientas si eres maquilladora: qué tres fotos poner primero, cuánto cobrar, qué contestar al primer mensaje y quién te puede recomendar.', ogType: 'article' },
  {
    path: '/blog/como-trabajar-de-rrpp-discoteca',
    title: 'Qué es un RRPP de discoteca y cómo trabajar de ello (2027) | XPEAK',
    desc: 'Un RRPP de discoteca es quien lleva gente a la sala y la cuida para que vuelva. Qué hace en una noche, cuánto cobra según el convenio de 2026 y cómo conseguir la primera sala.',
    ogTitle: 'Qué es un RRPP de discoteca y cómo trabajar de ello (2027)',
    ogDesc: 'Un RRPP de discoteca es quien lleva gente a la sala y la cuida para que vuelva. Qué hace en una noche, cuánto cobra según el convenio de 2026 y cómo conseguir la primera sala.',
    ogType: 'article',
  },
  {
    path: '/blog/trabajo-de-dj-en-espana',
    title: 'Trabajo de DJ en España 2027: cómo encontrarlo | XPEAK',
    desc: 'Dónde buscar trabajo de DJ: salas, eventos privados y promotoras. Cómo se contrata en cada sitio, cuánto te queda por trabajo y un plan de 30 días.',
    ogTitle: 'Trabajo de DJ en España 2027: cómo encontrarlo',
    ogDesc: 'Dónde buscar trabajo de DJ: salas, eventos privados y promotoras. Cómo se contrata en cada sitio, cuánto te queda por trabajo y un plan de 30 días.',
    ogType: 'article',
  },
  {
    path: '/blog/darse-de-alta-como-dj-autonomo',
    title: 'Darse de alta como DJ autónomo 2027: paso a paso | XPEAK',
    desc: 'Cómo darte de alta como DJ: Hacienda, Seguridad Social, tarifa plana de 80 €, IVA, retención de IRPF, qué lleva una factura y cuánto te queda por trabajo.',
    ogTitle: 'Cómo darse de alta como DJ en España (2027) | XPEAK',
    ogDesc: 'Paso a paso con Hacienda y Seguridad Social, tarifa plana, IVA, IRPF, facturas y una calculadora de lo que te queda por bolo.',
    ogType: 'article',
  },
  { path: '/blog/como-trabajar-de-camarero-eventos', title: 'Trabajar de camarero de eventos: requisitos y sueldo 2027 | XPEAK', desc: 'Qué te piden para trabajar de camarero en bodas y eventos, cuánto se cobra en 2027, qué llevar el primer día y cómo conseguir más fines de semana.', ogTitle: 'Trabajar de camarero de eventos: requisitos y sueldo 2027', ogDesc: 'Qué te piden para trabajar de camarero en bodas y eventos, cuánto se cobra en 2027, qué llevar el primer día y cómo conseguir más fines de semana.', ogType: 'article' },
  {
    path: '/blog/como-empezar-dj-eventos-principiante',
    title: 'DJ principiante: cómo empezar en eventos y cuánto cobrar (2027) | XPEAK',
    desc: 'Cuánto cobran por hora los DJs de XPEAK, qué equipo hace falta y cómo conseguir los primeros eventos.',
    ogTitle: 'DJ principiante: cómo empezar en eventos y cuánto cobrar (2027) | XPEAK',
    ogDesc: 'Cuánto cobran por hora los DJs de XPEAK, qué equipo hace falta y cómo conseguir los primeros eventos.',
    ogType: 'article',
  },
  {
    path: '/blog/como-trabajar-de-azafata-de-eventos',
    title: 'Cómo trabajar de azafata de eventos en España (2027) | XPEAK',
    desc: 'Sueldo por hora según Jooble e Indeed, qué piden las agencias y cómo conseguir los primeros eventos.',
    ogTitle: 'Cómo trabajar de azafata de eventos en España (2027) | XPEAK',
    ogDesc: 'Sueldo por hora según Jooble e Indeed, qué piden las agencias y cómo conseguir los primeros eventos.',
    ogType: 'article',
  },
  {
    path: '/blog/como-trabajar-de-tecnico-de-sonido-eventos',
    title: 'Cómo trabajar de técnico de sonido en eventos (2027) | XPEAK',
    desc: 'Formación oficial, sueldo según Indeed y cómo conseguir los primeros bolos de sonido.',
    ogTitle: 'Cómo trabajar de técnico de sonido en eventos (2027) | XPEAK',
    ogDesc: 'Formación oficial, sueldo según Indeed y cómo conseguir los primeros bolos de sonido.',
    ogType: 'article',
  },
  {
    path: '/blog/como-trabajar-de-animador-infantil',
    title: 'Cómo trabajar de animador infantil en comuniones y cumpleaños (2027) | XPEAK',
    desc: 'Cómo empezar de animador infantil: el certificado obligatorio, cuánto se gana contratado y cuánto paga una familia por una animación, con fuentes.',
    ogTitle: 'Cómo trabajar de animador infantil en comuniones y cumpleaños (2027) | XPEAK',
    ogDesc: 'Cómo empezar de animador infantil: el certificado obligatorio, cuánto se gana contratado y cuánto paga una familia por una animación, con fuentes.',
    ogType: 'article',
  },
  {
    path: '/blog/como-llenar-local-con-eventos-privados',
    title: 'Cómo llenar tu local con eventos privados | XPEAK',
    desc: 'Guía para salas, bares, discotecas y fincas que quieren alquilar su espacio para eventos privados en España: qué preguntan los organizadores y cómo conseguir más reservas.',
    ogTitle: 'Cómo llenar tu local con eventos privados | XPEAK',
    ogDesc: 'Qué preguntan los organizadores y cómo conseguir más reservas de eventos privados para tu local.',
    ogType: 'article',
  },
  {
    path: '/blog/como-alquilar-equipo-de-sonido-para-eventos',
    title: 'Cómo alquilar tu equipo de sonido y luces para eventos | XPEAK',
    desc: 'Guía para quien alquila equipo de sonido, luces o DJ para eventos en España: cómo presentar tu material, qué condiciones dejar claras y cómo conseguir más alquileres.',
    ogTitle: 'Cómo alquilar tu equipo de sonido y luces para eventos | XPEAK',
    ogDesc: 'Cómo presentar tu material y conseguir más alquileres de sonido, luces y equipo de DJ.',
    ogType: 'article',
  },
  {
    path: '/blog/como-alquilar-photo-booth-en-eventos',
    title: 'Cómo alquilar tu photo booth en bodas y eventos | XPEAK',
    desc: 'Guía para empresas de photo booth y fotomatón en España: cómo presentar tu servicio, qué preguntan los organizadores y cómo conseguir bodas, comuniones y eventos de empresa.',
    ogTitle: 'Cómo alquilar tu photo booth en bodas y eventos | XPEAK',
    ogDesc: 'Cómo presentar tu photo booth y conseguir más bodas, comuniones y eventos de empresa.',
    ogType: 'article',
  },
  {
    path: '/blog/como-conseguir-eventos-food-truck',
    title: 'Cómo conseguir eventos con tu food truck | XPEAK',
    desc: 'Guía para food trucks en España: formación obligatoria en higiene alimentaria, qué preguntar sobre permisos y cómo conseguir bodas, festivales y eventos de empresa.',
    ogTitle: 'Cómo conseguir eventos con tu food truck | XPEAK',
    ogDesc: 'Formación obligatoria, permisos y cómo conseguir más bodas, festivales y eventos de empresa con tu food truck.',
    ogType: 'article',
  },
  {
    path: '/blog/como-conseguir-eventos-catering',
    title: 'Cómo conseguir más eventos con tu catering | XPEAK',
    desc: 'Guía para empresas de catering en España: la formación obligatoria del personal, cómo presentar tus menús y cómo conseguir bodas, comuniones y eventos de empresa.',
    ogTitle: 'Cómo conseguir más eventos con tu catering | XPEAK',
    ogDesc: 'Formación obligatoria del personal, cómo presentar tus menús y cómo conseguir más eventos con tu catering.',
    ogType: 'article',
  },
  {
    path: '/blog/como-conseguir-eventos-disco-movil',
    title: 'Cómo conseguir eventos con tu disco móvil | XPEAK',
    desc: 'Guía para disco móviles en España: cómo presentar tu equipo, qué eventos contratan (comuniones, bodas, verbenas) y cómo conseguir más fechas.',
    ogTitle: 'Cómo conseguir eventos con tu disco móvil | XPEAK',
    ogDesc: 'Cómo presentar tu equipo y conseguir más comuniones, bodas y verbenas con tu disco móvil.',
    ogType: 'article',
  },
  {
    path: '/blog/como-trabajar-de-peluquera-a-domicilio-en-bodas',
    title: 'Cómo trabajar de peluquera a domicilio en bodas y eventos | XPEAK',
    desc: 'Guía para peluqueras y peluqueros que quieren trabajar a domicilio en bodas y eventos en España: sueldo de referencia según Indeed, qué material llevar y cómo conseguir novias.',
    ogTitle: 'Cómo trabajar de peluquera a domicilio en bodas y eventos | XPEAK',
    ogDesc: 'Sueldo de referencia con fuente, qué material llevar y cómo conseguir clientes de bodas a domicilio.',
    ogType: 'article',
  },
  {
    path: '/blog/como-trabajar-de-estilista-en-bodas-y-eventos',
    title: 'Cómo trabajar de estilista en bodas y eventos | XPEAK',
    desc: 'Guía para estilistas de moda y vestuario que quieren trabajar en bodas, producciones y eventos en España: qué servicios se piden, cómo montar tu portfolio y conseguir clientes.',
    ogTitle: 'Cómo trabajar de estilista en bodas y eventos | XPEAK',
    ogDesc: 'Qué servicios se piden, cómo montar tu portfolio y conseguir clientes como estilista de eventos.',
    ogType: 'article',
  },
  {
    path: '/blog/como-trabajar-de-presentador-de-eventos',
    title: 'Cómo trabajar de presentador de eventos y maestro de ceremonias | XPEAK',
    desc: 'Guía para presentadores, speakers y maestros de ceremonias que quieren trabajar en eventos en España: qué se espera de ti, cómo prepararte y cómo conseguir los primeros contratos.',
    ogTitle: 'Cómo trabajar de presentador de eventos y maestro de ceremonias | XPEAK',
    ogDesc: 'Qué se espera de un presentador de eventos, cómo prepararte y cómo conseguir tus primeros contratos.',
    ogType: 'article',
  },
  {
    path: '/blog/como-trabajar-de-humorista-en-eventos',
    title: 'Cómo trabajar de humorista en cenas de empresa y bodas | XPEAK',
    desc: 'Guía para humoristas y monologuistas que quieren actuar en cenas de empresa, bodas y convenciones en España: cómo adaptar el texto, preparar tu material y conseguir actuaciones.',
    ogTitle: 'Cómo trabajar de humorista en cenas de empresa y bodas | XPEAK',
    ogDesc: 'Cómo adaptar tu monólogo a cada empresa o boda y conseguir actuaciones en eventos privados.',
    ogType: 'article',
  },
  {
    path: '/blog/como-conseguir-bolos-grupo-musical',
    title: 'Cómo conseguir bolos con tu grupo musical en bodas y eventos | XPEAK',
    desc: 'Guía para grupos y músicos que quieren tocar en bodas y eventos en España: repertorio, vídeo de muestra, formatos (ceremonia, cóctel, fiesta) y cómo conseguir contratos.',
    ogTitle: 'Cómo conseguir bolos con tu grupo musical en bodas y eventos | XPEAK',
    ogDesc: 'Repertorio, formatos y cómo conseguir contratos para tu grupo en bodas y eventos de empresa.',
    ogType: 'article',
  },
  {
    path: '/blog/como-trabajar-de-bailarin-en-eventos',
    title: 'Cómo trabajar de bailarín en eventos: shows, bodas y clases | XPEAK',
    desc: 'Guía para bailarines que quieren trabajar en eventos en España: shows para bodas y empresas, clases de salsa y bachata, cómo preparar tu material y conseguir contratos.',
    ogTitle: 'Cómo trabajar de bailarín en eventos: shows, bodas y clases | XPEAK',
    ogDesc: 'Shows para bodas y empresas, clases y cómo conseguir tus primeros contratos como bailarín de eventos.',
    ogType: 'article',
  },
  {
    path: '/blog/como-trabajar-de-mago-en-eventos',
    title: 'Cómo trabajar de mago en eventos: bodas, cenas de empresa y cumpleaños | XPEAK',
    desc: 'Guía para magos que quieren vivir de los eventos en España: qué formatos se piden (magia de cerca, escenario, infantil), cómo preparar tu número y cómo conseguir clientes.',
    ogTitle: 'Cómo trabajar de mago en eventos: bodas, cenas de empresa y cumpleaños | XPEAK',
    ogDesc: 'Formatos que se piden, cómo preparar tu número y cómo conseguir bodas, cenas de empresa y cumpleaños.',
    ogType: 'article',
  },
  { path: '/blog/fotografo-como-conseguir-clientes', title: 'Cómo conseguir clientes como fotógrafo de eventos en 2027 | XPEAK', desc: 'Cómo conseguir bodas, comuniones y actos de empresa siendo fotógrafo: qué fotos enseñar, a quién escribir, cuánto se paga y cómo contestar al primer mensaje.', ogTitle: 'Cómo conseguir clientes como fotógrafo de eventos en 2027', ogDesc: 'Cómo conseguir bodas, comuniones y actos de empresa siendo fotógrafo: qué fotos enseñar, a quién escribir, cuánto se paga y cómo contestar al primer mensaje.', ogType: 'article' },
  {
    path: '/blog/fotografo-comunion-madrid',
    title: 'Fotógrafo de comunión en Madrid: precio y guía 2027 | XPEAK',
    desc: 'Cuánto cuesta un fotógrafo de comunión en Madrid con su fuente, por qué conviene hacer la sesión otro día y a qué hora no poner al niño al sol.',
    ogTitle: 'Fotógrafo de comunión en Madrid: precio y guía 2027',
    ogDesc: 'Cuánto cuesta un fotógrafo de comunión en Madrid con su fuente, por qué conviene hacer la sesión otro día y a qué hora no poner al niño al sol.',
    ogType: 'article',
  },
  { path: '/blog/dj-bodas-madrid', title: 'DJ para bodas en Madrid: precio 2027 por horas y zonas | XPEAK', desc: 'Cuánto cuesta un DJ para una boda en Madrid en 2027 con tarifas de DJs de aquí, qué cambia entre la sierra, el sur y la capital, y qué preguntar antes.', ogTitle: 'DJ para bodas en Madrid: precio 2027 por horas y zonas', ogDesc: 'Cuánto cuesta un DJ para una boda en Madrid en 2027 con tarifas de DJs de aquí, qué cambia entre la sierra, el sur y la capital, y qué preguntar antes.', ogType: 'article' },

  // Posts añadidos 2026-06-11 (faltaban en prerender)
  { path: '/blog/boda-low-cost-checklist-completo', title: 'Boda low cost 2027: lista completa y dónde se ahorra de verdad | XPEAK', desc: 'Lista completa para una boda barata en 2027: qué contratar, cuánto cuesta cada cosa con su fuente, qué recortar sin que se note y qué no tocar.', ogTitle: 'Boda low cost 2027: lista completa y dónde se ahorra de verdad', ogDesc: 'Lista completa para una boda barata en 2027: qué contratar, cuánto cuesta cada cosa con su fuente, qué recortar sin que se note y qué no tocar.', ogType: 'article' },
  { path: '/blog/maestro-de-ceremonias-boda-precio-guia', title: 'Maestro de ceremonias: precio y guía 2027 | XPEAK', desc: 'Cuánto cuesta un maestro de ceremonias para una boda en España. Funciones, diferencia con el wedding planner y cómo elegir el perfil correcto.', ogTitle: 'Maestro de ceremonias boda: precio 2027 | XPEAK', ogDesc: 'Precio y funciones del maestro de ceremonias para bodas en España. Guía completa 2027.', ogType: 'article' },
  { path: '/blog/musica-en-vivo-para-bodas',              title: 'Música en vivo para bodas: precios 2027 | XPEAK', desc: 'Un solista para una boda cuesta 400-700 € y una banda, 2.000-4.000 €. Reparte a los músicos entre ceremonia, cóctel y baile y mira lo que suma.', ogTitle: 'Música en vivo para bodas: precios 2027 | XPEAK', ogDesc: 'Un solista para una boda cuesta 400-700 € y una banda, 2.000-4.000 €. Reparte a los músicos entre ceremonia, cóctel y baile y mira lo que suma.', ogType: 'article' },
  { path: '/blog/10-errores-contratar-dj-boda',           title: '10 errores al contratar DJ para tu boda | XPEAK', desc: 'Los 10 errores más frecuentes al contratar un DJ de boda y la pregunta que evita cada uno: equipo, contrato, finca, lista de canciones y sustituto.', ogTitle: '10 errores al contratar DJ para tu boda | XPEAK', ogDesc: 'Los 10 errores más frecuentes al contratar un DJ de boda y la pregunta que evita cada uno: equipo, contrato, finca, lista de canciones y sustituto.', ogType: 'article' },
  { path: '/blog/dj-para-fiesta-privada-precio',          title: 'DJ fiesta privada: precio y qué incluye 2027 | XPEAK', desc: 'Un DJ para una fiesta privada cuesta 200-400 € las 4 horas, sin equipo. Qué incluye, hasta qué hora puede sonar y cómo no acabar con el vecino en la puerta.', ogTitle: 'DJ para fiesta privada: precio 2027 | XPEAK Blog', ogDesc: 'Un DJ para una fiesta privada cuesta 200-400 € las 4 horas, sin equipo. Qué incluye, hasta qué hora puede sonar y cómo no acabar con el vecino en la puerta.', ogType: 'article' },
  { path: '/blog/cuanto-cuesta-una-comunion-en-espana',   title: 'Cuánto cuesta una comunión en España 2027 | XPEAK', desc: 'Una comunión cuesta de media 6.800 € en 2026. Cuánto sale la comida según los invitados, el DJ, la animación y el mago, con la fuente de cada precio.', ogTitle: 'Cuánto cuesta una comunión en España 2027 | XPEAK', ogDesc: 'Una comunión cuesta de media 6.800 € en 2026. Cuánto sale la comida según los invitados, el DJ, la animación y el mago, con la fuente de cada precio.', ogType: 'article' },
  { path: '/blog/cantante-para-bodas-precio',             title: 'Cantante para bodas: precio en España 2027 | XPEAK', desc: 'Un cantante para una boda cuesta 400-700 € si va solo y 600-1.000 € con un músico. Calcula cuándo entra la voz según los metros de tu pasillo.', ogTitle: 'Cantante para bodas: precio en España 2027 | XPEAK', ogDesc: 'Un cantante para una boda cuesta 400-700 € si va solo y 600-1.000 € con un músico. Calcula cuándo entra la voz según los metros de tu pasillo.', ogType: 'article' },
  { path: '/blog/dj-para-eventos-corporativos-precio',    title: 'DJ para eventos corporativos: precio 2027 | XPEAK', desc: 'Un DJ para un evento corporativo cuesta 200-400 € las 4 horas. Precios para presentaciones, galas y premios, y el guion que hay que darle.', ogTitle: 'DJ para eventos corporativos: precio 2027 | XPEAK Blog', ogDesc: 'Un DJ para un evento corporativo cuesta 200-400 € las 4 horas. Precios para presentaciones, galas y premios, y el guion que hay que darle.', ogType: 'article' },
  { path: '/blog/maquilladora-para-eventos-precio',       title: 'Maquilladora para eventos: precios y qué incluye (2027) | XPEAK', desc: 'Cuánto cobra una maquilladora para bodas y eventos en 2027: novia, invitada y prueba, con precios publicados por salones, y qué preguntar para que aguante el día.', ogTitle: 'Maquilladora para eventos: precios y qué incluye (2027)', ogDesc: 'Cuánto cobra una maquilladora para bodas y eventos en 2027: novia, invitada y prueba, con precios publicados por salones, y qué preguntar para que aguante el día.', ogType: 'article' },
  { path: '/blog/saxofonista-para-bodas-precio',          title: 'Saxofonista para bodas: precio 2027 | XPEAK', desc: 'Un saxofonista para una boda cuesta 400-700 € como solista y 600-1.000 € en dúo. En qué rato luce más, cuánto suma el DJ y qué acordar antes.', ogTitle: 'Saxofonista para bodas: precio 2027 | XPEAK', ogDesc: 'Un saxofonista para una boda cuesta 400-700 € como solista y 600-1.000 € en dúo. En qué rato luce más, cuánto suma el DJ y qué acordar antes.', ogType: 'article' },
  { path: '/blog/animadores-comunion-precio',             title: 'Animadores para comunión: precios 2027 y a qué hora traerlos | XPEAK', desc: 'Cuánto cuestan los animadores de una comunión en 2027 por horas, qué vale añadir un hinchable y a qué hora conviene que lleguen, con la fuente de cada precio.', ogTitle: 'Animadores para comunión: precios 2027 y a qué hora traerlos', ogDesc: 'Cuánto cuestan los animadores de una comunión en 2027 por horas, qué vale añadir un hinchable y a qué hora conviene que lleguen, con la fuente de cada precio.', ogType: 'article' },
  { path: '/blog/dj-nochevieja-fiesta-privada-madrid', title: 'DJ para una fiesta privada de Nochevieja en Madrid: precio | XPEAK', desc: 'Cuánto cuesta un DJ para una fiesta privada de Nochevieja en Madrid, en casa, una finca o un local. Tarifas reales por hora, qué incluye y qué preguntar antes de cerrar.', ogTitle: 'DJ para una fiesta privada de Nochevieja en Madrid: precio | XPEAK Blog', ogDesc: 'Cuánto cuesta un DJ para una fiesta privada de Nochevieja en Madrid, en casa, una finca o un local. Tarifas reales por hora, qué incluye y qué preguntar antes de cerrar.', ogType: 'article' },
  { path: '/blog/que-contratar-cena-navidad-empresa-madrid', title: 'Qué contratar para la cena de Navidad de empresa en Madrid | XPEAK', desc: 'DJ, mago, camareros o show: qué contratar para la cena de Navidad de tu empresa en Madrid, cuánto cuesta cada cosa y cuándo reservar.', ogTitle: 'Qué contratar para la cena de Navidad de empresa en Madrid', ogDesc: 'DJ, mago, camareros o show: qué contratar para la cena de Navidad de tu empresa en Madrid, cuánto cuesta cada cosa y cuándo reservar.', ogType: 'article' },
  { path: '/blog/cuarteto-cuerda-boda-precio',            title: 'Cuarteto de cuerda para boda: precio 2027 | XPEAK', desc: 'Un cuarteto de cuerda para boda sale desde 1.205 € la ceremonia y 1.660 € con el cóctel, según una web de Madrid. Cuándo hace falta altavoz y qué pedir.', ogTitle: 'Cuarteto de cuerda para boda: precio 2027 | XPEAK Blog', ogDesc: 'Un cuarteto de cuerda para boda sale desde 1.205 € la ceremonia y 1.660 € con el cóctel, según una web de Madrid. Cuándo hace falta altavoz y qué pedir.', ogType: 'article' },
  { path: '/blog/ideas-eventos-empresa-originales', title: 'Ideas para eventos de empresa exclusivos y originales en 2027 | XPEAK', desc: 'Ideas para eventos de empresa exclusivos, de equipo o con clientes, con precios de 2027, a quién le va cada plan y cómo montar un día fuera de la oficina.', ogTitle: 'Ideas para eventos de empresa exclusivos y originales en 2027', ogDesc: 'Ideas para eventos de empresa exclusivos, de equipo o con clientes, con precios de 2027, a quién le va cada plan y cómo montar un día fuera de la oficina.', ogType: 'article' },
  ...(ventanas.despedidas.activa ? [{ path: '/despedidas-madrid', title: 'Despedida de soltera o soltero en Madrid: DJ, catering y más | XPEAK', desc: 'Pide para tu fecha el DJ, el catering, los camareros o el equipo de tu despedida en Madrid. Cuéntanos qué necesitas y te responden los profesionales que encajan.', ogTitle: 'Despedida en Madrid: pídelo todo en un sitio | XPEAK', ogDesc: 'DJ, catering, camareros y sonido para tu despedida en Madrid, desde un mismo sitio.', ogType: 'website' }] : []),
  { path: '/healthy-zone', title: 'Healthy Zone: tardeos, afterworks y eventos sin alcohol | XPEAK', desc: 'Ocio de día y consciente en Madrid: tardeos, afterworks de empresa, eventos sin alcohol y jornadas de bienestar. Guías prácticas y profesionales para organizarlos.', ogTitle: 'Healthy Zone: la fiesta, de otra forma | XPEAK', ogDesc: 'Tardeos, afterworks, eventos sin alcohol y jornadas de bienestar en Madrid.', ogType: 'website' },
  { path: '/concurso-dj-madrid', title: 'Concurso DJ Madrid 2026: ganador y bases | XPEAK', desc: 'Primer concurso DJ de XPEAK en Madrid, ya terminado. Lo ganó Zulo Creativo en noviembre de 2026. Cómo se votó, las bases y las sesiones que participaron.', ogTitle: 'Concurso DJ XPEAK Madrid 2026: ganador', ogDesc: 'El primer concurso DJ de XPEAK ya tiene ganador: Zulo Creativo.', ogType: 'website' },
  { path: '/concurso-dj-madrid/aspirantes', title: 'Sesiones del Concurso DJ XPEAK Madrid 2026 | XPEAK', desc: 'Escucha las sesiones de los DJs que participaron en el Concurso DJ XPEAK Madrid 2026. La votación está cerrada y el ganador fue Zulo Creativo.', ogTitle: 'Aspirantes del Concurso DJ XPEAK Madrid', ogDesc: 'Escucha las sesiones de los DJs que participaron en el concurso.', ogType: 'website' },
  { path: '/blog/despedida-de-soltera-madrid-cuanto-cuesta', title: 'Despedida de soltera en Madrid: cuánto cuesta y cómo organizarla (2027) | XPEAK', desc: 'Qué cuesta una despedida de soltera o de soltero en Madrid: local, actividades, DJ y cena, con precios publicados y su fuente, y cómo repartirlo cuando alguien se cae.', ogTitle: 'Despedida de soltera en Madrid: cuánto cuesta y cómo organizarla (2027)', ogDesc: 'Qué cuesta una despedida de soltera o de soltero en Madrid: local, actividades, DJ y cena, con precios publicados y su fuente, y cómo repartirlo cuando alguien se cae.', ogType: 'article' },
  { path: '/blog/tardeo-privado-madrid', title: 'Tardeo privado en Madrid: horario, DJ y cuánto cuesta (2027) | XPEAK', desc: 'Cómo montar un tardeo privado en Madrid: qué horario funciona, cuánto cobra un DJ de tarde, qué local buscar y qué música poner para que la gente no se vaya a las ocho.', ogTitle: 'Tardeo privado en Madrid: horario, DJ y cuánto cuesta (2027) | XPEAK Healthy Zone', ogDesc: 'Cómo montar un tardeo privado en Madrid: qué horario funciona, cuánto cobra un DJ de tarde, qué local buscar y qué música poner para que la gente no se vaya a las ocho.', ogType: 'article' },
  { path: '/blog/afterwork-empresa-madrid', title: 'Afterwork de empresa en Madrid: horario, DJ y cuánto cuesta (2027) | XPEAK', desc: 'Cómo organizar un afterwork de empresa en Madrid: a qué hora empezar, qué local elegir, cuánto cuesta un DJ y qué servir para que vaya todo el equipo y no solo los de siempre.', ogTitle: 'Afterwork de empresa en Madrid: horario, DJ y cuánto cuesta (2027) | XPEAK Healthy Zone', ogDesc: 'Cómo organizar un afterwork de empresa en Madrid: a qué hora empezar, qué local elegir, cuánto cuesta un DJ y qué servir para que vaya todo el equipo y no solo los de siempre.', ogType: 'article' },
  { path: '/blog/eventos-sin-alcohol', title: 'Eventos sin alcohol: cómo organizarlos y qué servir (2027) | XPEAK', desc: 'Cómo organizar un evento sin alcohol, o con poco alcohol, que no sea aburrido: cócteles sin alcohol, bartender, horario, música y qué poner en la invitación.', ogTitle: 'Eventos sin alcohol: cómo organizarlos y qué servir (2027) | XPEAK Healthy Zone', ogDesc: 'Cómo organizar un evento sin alcohol, o con poco alcohol, que no sea aburrido: cócteles sin alcohol, bartender, horario, música y qué poner en la invitación.', ogType: 'article' },
  { path: '/blog/jornada-bienestar-empresa', title: 'Jornada de bienestar para empresas: qué incluir y precios (2027) | XPEAK', desc: 'Cómo organizar una jornada de bienestar o wellness day para el equipo: yoga, pausas activas, masajes, charlas y comida sana. Qué profesionales contratar y precio orientativo.', ogTitle: 'Jornada de bienestar para empresas: qué incluir y precios (2027) | XPEAK Healthy Zone', ogDesc: 'Cómo organizar una jornada de bienestar o wellness day para el equipo: yoga, pausas activas, masajes, charlas y comida sana. Qué profesionales contratar y precio orientativo.', ogType: 'article' },
  { path: '/blog/mago-precio-eventos-espana',             title: 'Cuánto cobra un mago para eventos: precios 2027 | XPEAK', desc: 'Cuánto cuesta un mago para un cumpleaños, una boda o un evento de empresa, con precios y fuentes, vídeos de magos reales y qué preguntar antes de contratar.', ogTitle: 'Cuánto cobra un mago para eventos 2027 | XPEAK Blog', ogDesc: 'Tarifas de magos e ilusionistas para eventos en España. Por tipo de magia. Guía 2027.', ogType: 'article' },
  { path: '/blog/photobooth-precio-boda-evento', title: 'Precio de un fotomatón para boda o evento en 2027 | XPEAK', desc: 'Lo que cobran cuatro empresas por alquilar un fotomatón dos o tres horas en 2027, cuánto cuesta una plataforma 360 y qué preguntar antes de reservar.', ogTitle: 'Precio de un fotomatón para boda o evento en 2027', ogDesc: 'Lo que cobran cuatro empresas por alquilar un fotomatón dos o tres horas en 2027, cuánto cuesta una plataforma 360 y qué preguntar antes de reservar.', ogType: 'article' },
  { path: '/blog/saxofonista-precio-espana', title: 'Cuánto cobra un saxofonista para eventos en 2027 | XPEAK', desc: 'Precio de un saxofonista en 2027, solo, en dúo o con DJ, qué lo encarece, qué va incluido y qué preguntarle antes de un cóctel, una cena o una inauguración.', ogTitle: 'Cuánto cobra un saxofonista para eventos en 2027', ogDesc: 'Precio de un saxofonista en 2027, solo, en dúo o con DJ, qué lo encarece, qué va incluido y qué preguntarle antes de un cóctel, una cena o una inauguración.', ogType: 'article' },
  { path: '/blog/tecnico-de-sonido-para-eventos',         title: 'Técnico de sonido eventos: precios 2027 | XPEAK', desc: 'Qué hace un técnico de sonido en un evento, cuándo te hace falta, cuánto marca el convenio de 2026 y qué tiene que incluir el presupuesto.', ogTitle: 'Técnico de sonido para eventos: precios 2027 | XPEAK Blog', ogDesc: 'Qué hace un técnico de sonido en un evento, cuándo te hace falta, cuánto marca el convenio de 2026 y qué tiene que incluir el presupuesto.', ogType: 'article' },
  { path: '/blog/personal-de-imagen-ferias-y-congresos',  title: 'Personal de imagen para ferias y congresos: precios 2027 | XPEAK', desc: 'Azafatas y promotoras para ferias y congresos en 2027: cuánto cuesta una jornada, cuántas personas necesita tu stand y qué darles antes de que abran las puertas.', ogTitle: 'Personal de imagen para ferias y congresos: precios 2027', ogDesc: 'Azafatas y promotoras para ferias y congresos en 2027: cuánto cuesta una jornada, cuántas personas necesita tu stand y qué darles antes de que abran las puertas.', ogType: 'article' },
  { path: '/blog/fotografo-boda',                         title: 'Fotógrafo de boda: precio y guía completa 2027 | XPEAK', desc: 'Cuánto cuesta un fotógrafo de boda en España, por provincia y con fuentes. Dispara la cámara, mira fotos reales y descubre qué preguntar antes de contratar.', ogTitle: 'Fotógrafo de bodas España: guía y precios 2027 | XPEAK', ogDesc: 'Cómo contratar un fotógrafo de bodas en España. Precios, estilos y qué incluye el reportaje.', ogType: 'article' },
  { path: '/blog/fotografo-boda-bilbao',                  title: 'Fotógrafo para bodas en Bilbao: precio y guía 2027 | XPEAK', desc: 'Precio medio de un fotógrafo de boda en Vizcaya con su fuente, cómo preparar las fotos por si llueve y qué sitios de Bilbao y la costa funcionan con nubes.', ogTitle: 'Fotógrafo para bodas en Bilbao: precio y guía 2027', ogDesc: 'Precio medio de un fotógrafo de boda en Vizcaya con su fuente, cómo preparar las fotos por si llueve y qué sitios de Bilbao y la costa funcionan con nubes.', ogType: 'article' },
  { path: '/blog/fotografo-boda-malaga',                  title: 'Fotógrafo para bodas en Málaga: precio y guía 2027 | XPEAK', desc: 'Precio medio de un fotógrafo de boda en Málaga con su fuente, qué cuentan los kilómetros en la Costa del Sol y cómo elegir la hora de las fotos en la playa.', ogTitle: 'Fotógrafo para bodas en Málaga: precio y guía 2027', ogDesc: 'Precio medio de un fotógrafo de boda en Málaga con su fuente, qué cuentan los kilómetros en la Costa del Sol y cómo elegir la hora de las fotos en la playa.', ogType: 'article' },
  { path: '/blog/fotografo-boda-mallorca',                title: 'Fotógrafo para bodas en Mallorca: precio y guía 2027 | XPEAK', desc: 'Precio medio de un fotógrafo de boda en Baleares con su fuente, si compensa llevarlo de fuera y en qué costa de Mallorca se pone el sol sobre el mar.', ogTitle: 'Fotógrafo para bodas en Mallorca: precio y guía 2027', ogDesc: 'Precio medio de un fotógrafo de boda en Baleares con su fuente, si compensa llevarlo de fuera y en qué costa de Mallorca se pone el sol sobre el mar.', ogType: 'article' },
  { path: '/blog/fotografo-boda-granada',                 title: 'Fotógrafo para bodas en Granada: precio y guía 2027 | XPEAK', desc: 'Cuánto cuesta un fotógrafo de boda en Granada, qué se paga por hacer fotos en la Alhambra, cómo se pide el permiso y a qué hora se pone el sol.', ogTitle: 'Fotógrafo para bodas en Granada: precio y guía 2027', ogDesc: 'Cuánto cuesta un fotógrafo de boda en Granada, qué se paga por hacer fotos en la Alhambra, cómo se pide el permiso y a qué hora se pone el sol.', ogType: 'article' },
  { path: '/blog/fotografo-boda-alicante',                title: 'Fotógrafo para bodas en Alicante: precio y guía 2027 | XPEAK', desc: 'Cuánto cuesta un fotógrafo de boda en Alicante, cómo hacer fotos en la playa sin gente ni ojos cerrados y qué sitios de la provincia dan sombra.', ogTitle: 'Fotógrafo para bodas en Alicante: precio y guía 2027', ogDesc: 'Cuánto cuesta un fotógrafo de boda en Alicante, cómo hacer fotos en la playa sin gente ni ojos cerrados y qué sitios de la provincia dan sombra.', ogType: 'article' },
  { path: '/blog/fotografo-boda-zaragoza',                title: 'Fotógrafo para bodas en Zaragoza: precio y guía 2027 | XPEAK', desc: 'Cuánto cuesta un fotógrafo de boda en Zaragoza, desde dónde sale mejor el Pilar al atardecer y qué hacer con el velo cuando sopla el cierzo.', ogTitle: 'Fotógrafo para bodas en Zaragoza: precio y guía 2027', ogDesc: 'Cuánto cuesta un fotógrafo de boda en Zaragoza, desde dónde sale mejor el Pilar al atardecer y qué hacer con el velo cuando sopla el cierzo.', ogType: 'article' },
  { path: '/blog/fotografo-boda-tenerife',                title: 'Fotógrafo para bodas en Tenerife: precio y guía 2027 | XPEAK', desc: 'Cuánto cuesta un fotógrafo de boda en Tenerife, qué permiso piden para las fotos en el Teide y cómo decidir entre el norte y el sur de la isla.', ogTitle: 'Fotógrafo para bodas en Tenerife: precio y guía 2027', ogDesc: 'Cuánto cuesta un fotógrafo de boda en Tenerife, qué permiso piden para las fotos en el Teide y cómo decidir entre el norte y el sur de la isla.', ogType: 'article' },
  { path: '/blog/fotografo-boda-murcia',                  title: 'Fotógrafo para bodas en Murcia: precio y guía 2027 | XPEAK', desc: 'Precio medio de un fotógrafo de boda en Murcia con su fuente, dónde ver ponerse el sol sobre el Mar Menor y cómo apañarse con el sol de mediodía.', ogTitle: 'Fotógrafo para bodas en Murcia: precio y guía 2027', ogDesc: 'Precio medio de un fotógrafo de boda en Murcia con su fuente, dónde ver ponerse el sol sobre el Mar Menor y cómo apañarse con el sol de mediodía.', ogType: 'article' },
  { path: '/blog/fotografo-boda-cordoba',                 title: 'Fotógrafo para bodas en Córdoba: precio y guía 2027 | XPEAK', desc: 'Cuánto cuesta un fotógrafo de boda en Córdoba, cómo hacer fotos en un patio, qué pide la Mezquita-Catedral y por qué mayo es un mes complicado.', ogTitle: 'Fotógrafo para bodas en Córdoba: precio y guía 2027', ogDesc: 'Cuánto cuesta un fotógrafo de boda en Córdoba, cómo hacer fotos en un patio, qué pide la Mezquita-Catedral y por qué mayo es un mes complicado.', ogType: 'article' },
  { path: '/blog/grupo-musical-para-boda-precio',         title: 'Grupo musical para boda: precio y guía completa 2027 | XPEAK', desc: 'Cuánto cuesta un grupo musical para una boda o un evento, con precios y fuentes. Escucha grupos reales, toca la batería y mira qué preguntar antes de contratar.', ogTitle: 'Grupo musical para boda: precio 2027 | XPEAK Blog', ogDesc: 'Precios de grupos musicales para bodas en España. Formatos, duración y cómo combinar con DJ.', ogType: 'article' },
  { path: '/blog/dj-techno-madrid',                       title: 'DJ de Techno en Madrid: tarifas y guía 2027 | XPEAK', desc: 'Un DJ en Madrid cobra 50-90 € la hora. Marca tu ritmo con el dedo, descubre qué techno es el tuyo y mira en qué clubs suena.', ogTitle: 'DJ Techno Madrid: tarifas 2027 | XPEAK Blog', ogDesc: 'Un DJ en Madrid cobra 50-90 € la hora. Marca tu ritmo con el dedo, descubre qué techno es el tuyo y mira en qué clubs suena.', ogType: 'article' },
  { path: '/blog/checklist-organizar-evento-sala',        title: 'Checklist para organizar un evento en una sala: guía completa 2027 | XPEAK', desc: 'Checklist para organizar un evento en una sala: a quién contratar, con cuánto tiempo, qué preguntar a la sala y cuánto cuestan el DJ y el personal.', ogTitle: 'Checklist para organizar un evento en una sala: guía completa 2027', ogDesc: 'Checklist para organizar un evento en una sala: a quién contratar, con cuánto tiempo, qué preguntar a la sala y cuánto cuestan el DJ y el personal.', ogType: 'article' },
  { path: '/blog/antelacion-reservar-proveedores-boda',   title: '¿Con cuánta antelación reservar DJ, fotógrafo y catering para tu boda? 2027 | XPEAK', desc: 'Cuándo contratar la finca, el catering, el fotógrafo, el DJ y los camareros de una boda: plazos por proveedor, qué cierra primero y qué hacer si vas tarde.', ogTitle: '¿Con cuánta antelación reservar DJ, fotógrafo y catering para tu boda? 2027', ogDesc: 'Cuándo contratar la finca, el catering, el fotógrafo, el DJ y los camareros de una boda: plazos por proveedor, qué cierra primero y qué hacer si vas tarde.', ogType: 'article' },
  { path: '/blog/como-funciona-flash-booking-xpeak',      title: 'Flash Booking XPEAK: cómo contratar personal para eventos en horas | XPEAK', desc: 'Qué es el Flash Booking de XPEAK: mandas una solicitud con la fecha y el sitio, les llega a los profesionales de la zona y te escribe el que está libre.', ogTitle: 'Flash Booking XPEAK: cómo contratar personal para eventos en horas', ogDesc: 'Qué es el Flash Booking de XPEAK: mandas una solicitud con la fecha y el sitio, les llega a los profesionales de la zona y te escribe el que está libre.', ogType: 'article' },
  { path: '/blog/personal-extra-hosteleria-temporada',    title: 'Personal extra para hostelería: camareros por horas para picos de temporada 2027 | XPEAK', desc: 'Cómo contratar camareros por horas y personal extra para hostelería en temporada alta: cuánta gente llamar, qué contrato toca y cuánto cuesta en 2027.', ogTitle: 'Personal extra hostelería temporada alta 2027 | XPEAK', ogDesc: 'Cómo contratar camareros por horas para picos de temporada en España. Precios y plataformas.', ogType: 'article' },
  { path: '/blog/disco-movil-verbenas-fiestas-pueblo',    title: 'Disco móvil para verbenas y fiestas de pueblo: precios 2027 | XPEAK', desc: 'Cuánto cuesta una disco móvil para una verbena, con lo que han pagado pueblos de verdad. Compárala con la orquesta, monta tu cartel y mira qué dejar por escrito.', ogTitle: 'Disco móvil verbenas fiestas de pueblo 2027 | XPEAK Blog', ogDesc: 'Cuánto cuesta una disco móvil para una verbena, con lo que han pagado pueblos de verdad. Compárala con la orquesta, monta tu cartel y mira qué dejar por escrito.', ogType: 'article' },
  { path: '/blog/fiesta-privada-villa-ibiza',             title: 'Fiesta privada en una villa de Ibiza: ruido, permisos y proveedores 2027 | XPEAK', desc: 'Cómo organizar una fiesta en una villa de Ibiza: qué preguntar al dueño y al ayuntamiento por el ruido, a quién contratar y cuánto cuesta la música.', ogTitle: 'Fiesta privada en una villa de Ibiza: ruido, permisos y proveedores 2027', ogDesc: 'Cómo organizar una fiesta en una villa de Ibiza: qué preguntar al dueño y al ayuntamiento por el ruido, a quién contratar y cuánto cuesta la música.', ogType: 'article' },
  { path: '/blog/fotografo-comunion-barcelona',           title: 'Fotógrafo de comunión en Barcelona: precio y guía 2027 | XPEAK', desc: 'Cuánto cuesta un fotógrafo de comunión en Barcelona con su fuente, estudio o calle, qué sitios funcionan con niños y qué preguntar antes de reservar.', ogTitle: 'Fotógrafo de comunión en Barcelona: precio y guía 2027', ogDesc: 'Cuánto cuesta un fotógrafo de comunión en Barcelona con su fuente, estudio o calle, qué sitios funcionan con niños y qué preguntar antes de reservar.', ogType: 'article' },
  { path: '/blog/como-organizar-fiesta-de-empresa',       title: 'Cómo organizar una fiesta de empresa: guía y presupuesto 2027 | XPEAK', desc: 'Cuánto cuesta organizar una fiesta de empresa: menú por persona en Madrid y Barcelona, DJ y camareros, con fuente, y la lista de qué hacer y cuándo.', ogTitle: 'Cómo organizar una fiesta de empresa: guía y presupuesto 2027', ogDesc: 'Cuánto cuesta organizar una fiesta de empresa: menú por persona en Madrid y Barcelona, DJ y camareros, con fuente, y la lista de qué hacer y cuándo.', ogType: 'article' },
  // Legal
  { path: '/privacidad', title: 'Política de Privacidad | XPEAK', desc: 'Política de privacidad de XPEAK: qué datos recogemos, cómo los usamos y tus derechos de acceso, rectificación y borrado conforme al RGPD.', ogTitle: 'Política de Privacidad | XPEAK', ogDesc: 'Política de privacidad y protección de datos de XPEAK conforme al RGPD.', ogType: 'website' },
  { path: '/terminos', title: 'Términos y Condiciones | XPEAK', desc: 'Términos y condiciones de uso de la plataforma XPEAK para profesionales y organizadores de eventos.', ogTitle: 'Términos y Condiciones | XPEAK', ogDesc: 'Condiciones de uso de XPEAK, la plataforma de contratación de profesionales de eventos.', ogType: 'website' },
  { path: '/cookies', title: 'Política de Cookies | XPEAK', desc: 'Información sobre el uso de cookies en XPEAK: tipos de cookies, finalidad y cómo gestionar tus preferencias.', ogTitle: 'Política de Cookies | XPEAK', ogDesc: 'Qué cookies usa XPEAK y cómo gestionar tus preferencias de privacidad.', ogType: 'website' },
  // Bodas
  { path: '/bodas', title: 'Profesionales para tu Boda | XPEAK | DJ, Fotógrafo, Catering y más', desc: 'Encuentra todos los profesionales para tu boda en un solo sitio: DJ, fotógrafo, catering, maquillaje y más. Perfiles verificados, contratos digitales.', ogTitle: 'Profesionales para tu Boda | XPEAK', ogDesc: 'DJ, fotógrafo, catering y maquillaje para tu boda. Perfiles verificados.', ogType: 'website' },
  { path: '/organizar-eventos', title: 'Organizar Eventos en España: Gestiona Todo desde un Solo Panel | XPEAK', desc: 'Organiza bodas, eventos de empresa y celebraciones con XPEAK: compara profesionales verificados, publica necesidades puntuales con Flash Booking y firma contratos digitales automáticos.', ogTitle: 'Organizar Eventos en España | XPEAK', ogDesc: 'Panel de gestión para organizar eventos: directorio verificado, contratos digitales y control de gastos.', ogType: 'website' },
  { path: '/blog/organizar-evento-empresa-paso-a-paso', title: 'Cómo organizar un evento de empresa paso a paso en 2027 | XPEAK', desc: 'Qué decidir primero, a quién llamar y cuándo, cuánto cuestan el DJ, la música y el personal en 2027, y una hoja con horarios para que nadie se pierda.', ogTitle: 'Cómo organizar un evento de empresa paso a paso en 2027', ogDesc: 'Qué decidir primero, a quién llamar y cuándo, cuánto cuestan el DJ, la música y el personal en 2027, y una hoja con horarios para que nadie se pierda.', ogType: 'article' },
  { path: '/blog/comparar-presupuestos-proveedores-eventos', title: 'Comparar presupuestos de un evento: qué mirar en 2027 | XPEAK', desc: 'Cómo comparar presupuestos de DJ, catering o fotógrafo para un evento: qué preguntar, cuándo desconfiar y cómo saber cuál sale más barato de verdad.', ogTitle: 'Comparar presupuestos de un evento: qué mirar en 2027', ogDesc: 'Cómo comparar presupuestos de DJ, catering o fotógrafo para un evento: qué preguntar, cuándo desconfiar y cómo saber cuál sale más barato de verdad.', ogType: 'article' },
  { path: '/blog/contrato-proveedores-eventos', title: 'Contrato con proveedores de eventos: qué poner y la señal | XPEAK', desc: 'Qué debe decir un contrato con el catering, el DJ o el fotógrafo de tu evento en 2027, quién se queda la señal si alguien cancela y cómo escribirlo.', ogTitle: 'Contrato con proveedores de eventos: qué poner y la señal', ogDesc: 'Qué debe decir un contrato con el catering, el DJ o el fotógrafo de tu evento en 2027, quién se queda la señal si alguien cancela y cómo escribirlo.', ogType: 'article' },
  { path: '/blog/gestionar-varios-proveedores-evento', title: 'Gestión de proveedores para eventos: horarios, pagos y contratos | XPEAK', desc: 'Cómo coordinar al catering, el sonido, el fotógrafo y el DJ de un evento: una hoja con las horas, los pagos por fechas y qué hacer si uno falla.', ogTitle: 'Gestión de proveedores para eventos: horarios, pagos y contratos', ogDesc: 'Cómo coordinar al catering, el sonido, el fotógrafo y el DJ de un evento: una hoja con las horas, los pagos por fechas y qué hacer si uno falla.', ogType: 'article' },
  { path: '/blog/locales-para-eventos-madrid', title: 'Salas y locales para eventos en Madrid: terrazas y fincas | XPEAK', desc: '32 salas, bares, azoteas y fincas para tu fiesta en Madrid, con el enlace a cada uno. Y lo que cuesta de verdad: salas enteras desde 450 €.', ogTitle: 'Locales para eventos en Madrid | XPEAK Blog', ogDesc: '32 salas, bares, azoteas y fincas para tu fiesta en Madrid, con el enlace a cada uno. Y lo que cuesta de verdad: salas enteras desde 450 €.', ogType: 'article' },
  { path: '/blog/software-para-organizar-eventos', title: 'Software para organizar eventos: qué debe tener y cómo elegirlo (2027) | XPEAK', desc: 'Qué funciones debe tener una herramienta de gestión de eventos: directorio de proveedores, contratos, presupuesto y comunicación centralizada.', ogTitle: 'Software para organizar eventos: qué debe tener | XPEAK Blog', ogDesc: 'Cómo elegir una herramienta de gestión de eventos: funciones clave y qué evitar.', ogType: 'article' },
  { path: '/blog/cuanto-cobra-un-promotor-rrpp', title: 'Cuánto cobra un promotor o RRPP de discoteca en 2027 | XPEAK', desc: 'Cuánto cobra un promotor o RRPP de discoteca en 2027: el mínimo por día y por mes que marca el convenio, cómo va la comisión y a cuánto sale la hora.', ogTitle: 'Cuánto cobra un promotor o RRPP de discoteca en 2027', ogDesc: 'Cuánto cobra un promotor o RRPP de discoteca en 2027: el mínimo por día y por mes que marca el convenio, cómo va la comisión y a cuánto sale la hora.', ogType: 'article' },
  { path: '/blog/que-hace-un-promotor-de-eventos', title: 'Qué hace exactamente un promotor de eventos (2027) | XPEAK', desc: 'Funciones reales de un promotor o RRPP: captación de público, gestión de listas VIP, coordinación de puerta y diferencias con el RRPP de marca.', ogTitle: 'Qué hace un promotor de eventos | XPEAK Blog', ogDesc: 'Funciones reales de un promotor o RRPP en clubs y eventos.', ogType: 'article' },
  { path: '/blog/como-contratar-promotores-discoteca', title: 'Cómo contratar promotores para tu discoteca o sala (2027) | XPEAK', desc: 'Cómo elegir promotores o RRPP para tu sala en 2027: qué preguntarles, cómo probarlos una noche, qué cobran como mínimo y cómo contar a quién traen.', ogTitle: 'Cómo contratar promotores para tu discoteca o sala (2027)', ogDesc: 'Cómo elegir promotores o RRPP para tu sala en 2027: qué preguntarles, cómo probarlos una noche, qué cobran como mínimo y cómo contar a quién traen.', ogType: 'article' },
  { path: '/blog/donde-contratar-animador-mago-cumpleanos', title: 'Dónde contratar un animador o un mago para un cumpleaños (2027) | XPEAK', desc: 'Dónde encontrar animadores y magos para un cumpleaños infantil: directorios, empresas de animación, ludotecas, redes y recomendaciones. Precios y qué pedir.', ogTitle: 'Dónde contratar un animador o un mago para un cumpleaños', ogDesc: 'Las 5 opciones, cuánto cuesta y qué pedirle antes de contratar.', ogType: 'article' },
  { path: '/blog/como-elegir-mago-para-tu-evento', title: 'Cómo elegir un mago para tu evento, de adultos o de empresa | XPEAK', desc: 'Qué mago va mejor en una boda, una cena de empresa o un cumpleaños, qué preguntarle antes de contratarlo y cómo saber por el vídeo si es bueno.', ogTitle: 'Cómo elegir un mago para tu evento, de adultos o de empresa', ogDesc: 'Qué mago va mejor en una boda, una cena de empresa o un cumpleaños, qué preguntarle antes de contratarlo y cómo saber por el vídeo si es bueno.', ogType: 'article' },
  { path: '/blog/tipos-de-animacion-para-eventos', title: 'Tipos de animación para eventos: cuál elegir y cuánto cuesta | XPEAK', desc: 'Animadores infantiles, zancos, circo, mimos o juegos de empresa: qué hace cada uno, para quién sirve y cuánto cuesta en 2027, con contratos reales.', ogTitle: 'Tipos de animación para eventos: cuál elegir y cuánto cuesta', ogDesc: 'Animadores infantiles, zancos, circo, mimos o juegos de empresa: qué hace cada uno, para quién sirve y cuánto cuesta en 2027, con contratos reales.', ogType: 'article' },
  { path: '/blog/bailarines-para-eventos', title: 'Bailarines para eventos: precio 2027 y qué contratar | XPEAK', desc: 'Cuánto cuesta contratar bailarines para una boda o un evento en 2027, qué diferencia hay entre un número, un taller y animar la pista, y qué suelo necesitan.', ogTitle: 'Bailarines para eventos: precio 2027 y qué contratar', ogDesc: 'Cuánto cuesta contratar bailarines para una boda o un evento en 2027, qué diferencia hay entre un número, un taller y animar la pista, y qué suelo necesitan.', ogType: 'article' },
  { path: '/blog/cuanto-cobra-un-speaker-de-eventos', title: 'Cuánto cobra un speaker o presentador de eventos (2027) | XPEAK', desc: 'Cuánto cobran speakers, ponentes y presentadores de eventos en España, por franjas y con su fuente. Qué sube el precio y qué preguntar antes de contratar.', ogTitle: 'Cuánto cobra un speaker de eventos | XPEAK Blog', ogDesc: 'Cuánto cobran speakers, ponentes y presentadores de eventos en España, por franjas y con su fuente. Qué sube el precio y qué preguntar antes de contratar.', ogType: 'article' },
  { path: '/blog/como-elegir-presentador-evento-empresa', title: 'Cómo elegir presentador para un evento de empresa (2027) | XPEAK', desc: 'Presentador, ponente, moderador o alguien de la casa: cuál necesita tu evento de empresa, qué vídeo pedirle y qué mandarle antes para que salga bien.', ogTitle: 'Cómo elegir presentador para un evento de empresa (2027)', ogDesc: 'Presentador, ponente, moderador o alguien de la casa: cuál necesita tu evento de empresa, qué vídeo pedirle y qué mandarle antes para que salga bien.', ogType: 'article' },
  { path: '/blog/cuanto-cobra-un-estilista-de-eventos', title: 'Cuánto cobra un estilista de eventos en 2027 | XPEAK', desc: 'Lo que cuesta un estilista en 2027: ir de compras contigo, una asesoría completa, vestir una sesión de fotos y qué subir o bajar del presupuesto.', ogTitle: 'Cuánto cobra un estilista de eventos en 2027', ogDesc: 'Lo que cuesta un estilista en 2027: ir de compras contigo, una asesoría completa, vestir una sesión de fotos y qué subir o bajar del presupuesto.', ogType: 'article' },
  { path: '/blog/estilista-de-boda-que-incluye', title: 'Estilista de boda: qué incluye, cuánto cuesta y cuándo llamar | XPEAK', desc: 'Qué hace una estilista de boda, cuánto cuesta en 2027, con cuántos meses se contrata y qué lleva en la maleta el día de la ceremonia.', ogTitle: 'Estilista de boda: qué incluye, cuánto cuesta y cuándo llamar', ogDesc: 'Qué hace una estilista de boda, cuánto cuesta en 2027, con cuántos meses se contrata y qué lleva en la maleta el día de la ceremonia.', ogType: 'article' },
  { path: '/blog/cuanto-cobra-un-humorista-eventos', title: 'Cuánto cobra un humorista o monologuista: 45 cachés reales (2027) | XPEAK', desc: 'Cuánto cobra un monologuista por una cena de empresa, una boda o unas fiestas en 2027, con 45 contratos públicos en la mano: de 530 euros a más de 14.000.', ogTitle: 'Cuánto cobra un humorista o monologuista: 45 cachés reales (2027)', ogDesc: 'Cuánto cobra un monologuista por una cena de empresa, una boda o unas fiestas en 2027, con 45 contratos públicos en la mano: de 530 euros a más de 14.000.', ogType: 'article' },
  { path: '/blog/humorista-cena-empresa-como-elegir', title: 'Cómo elegir humorista para la cena de empresa: precio 2027 | XPEAK', desc: 'Cuánto cuesta un humorista para una cena de empresa en 2027, qué temas vetar, qué contarle antes, cuánto debe durar y en qué momento de la cena sale.', ogTitle: 'Cómo elegir humorista para la cena de empresa: precio 2027', ogDesc: 'Cuánto cuesta un humorista para una cena de empresa en 2027, qué temas vetar, qué contarle antes, cuánto debe durar y en qué momento de la cena sale.', ogType: 'article' },
  { path: '/presupuesto-boda', title: 'Presupuesto de Boda 2027: Calculadora y Precios Reales | XPEAK', desc: 'Calcula el presupuesto de tu boda con precios reales de DJ, fotógrafo, catering y más proveedores en España 2027.', ogTitle: 'Presupuesto de Boda 2027 | XPEAK', ogDesc: 'Calculadora de presupuesto de boda con precios reales de proveedores en España.', ogType: 'website' },
  { path: '/checklist-evento-empresa', title: 'Checklist para organizar un evento de empresa (2027) | XPEAK', desc: 'Checklist interactivo con cuenta atrás por fecha para organizar un evento de empresa: qué contratar y cuándo, paso a paso. Gratis, sin registro.', ogTitle: 'Checklist para organizar un evento de empresa | XPEAK', ogDesc: 'Checklist interactivo con cuenta atrás: qué contratar y cuándo para tu evento de empresa.', ogType: 'website' },
];

// ─── Generated city × category routes ──────────────────────────────────────
// CATEGORY_DATA (CategoryLanding.tsx) y CITIES (CityLanding.tsx) son la fuente
// única de verdad de qué combinaciones ciudad/categoría existen como ruta real
// en React. Se extraen del código fuente (no se importa el componente para
// evitar arrastrar JSX/React) y se generan sus meta tags con una plantilla,
// en vez de mantener a mano cada combinación — así ninguna ciudad/categoría
// nueva se queda sin prerender de meta tags.
function extractObjectLiteral(filePath, exportName) {
  const src = fs.readFileSync(filePath, 'utf8');
  const marker = `export const ${exportName}`;
  const markerIdx = src.indexOf(marker);
  if (markerIdx === -1) throw new Error(`${marker} not found in ${filePath}`);
  const braceStart = src.indexOf('{', src.indexOf('=', markerIdx));
  let depth = 0, end = -1;
  for (let i = braceStart; i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}') { depth--; if (depth === 0) { end = i; break; } }
  }
  if (end === -1) throw new Error(`Unbalanced braces reading ${exportName}`);
  // eslint-disable-next-line no-eval
  const obj = eval(`(${src.slice(braceStart, end + 1)})`);
  // Alias post-objeto tipo "CATEGORY_DATA.animadores = CATEGORY_DATA.animador;"
  // (rutas duplicadas en App.tsx que apuntan al mismo contenido) — se aplican
  // sobre el objeto ya evaluado para que el prerender también las reconozca.
  const aliasRe = new RegExp(`${exportName}\\.(\\w+)\\s*=\\s*${exportName}\\.(\\w+);`, 'g');
  for (const m of src.slice(end + 1).matchAll(aliasRe)) {
    obj[m[1]] = obj[m[2]];
  }
  return obj;
}

const CATEGORY_DATA = extractObjectLiteral(path.join(__dirname, '..', 'src', 'pages', 'CategoryLanding.tsx'), 'CATEGORY_DATA');
const CITIES = extractObjectLiteral(path.join(__dirname, '..', 'src', 'pages', 'CityLanding.tsx'), 'CITIES');
// CATEGORIES (no CATEGORY_DATA) es la fuente real que consume CityLanding.tsx en
// runtime — sus funciones desc()/intro() generan texto único por ciudad (venues,
// precio real, casos especiales Ibiza/Palma) sin restricción de qué ciudades
// cubre, a diferencia de CATEGORY_DATA.cities que es solo una lista curada corta.
const CITY_CATEGORIES = extractObjectLiteral(path.join(__dirname, '..', 'src', 'pages', 'CityLanding.tsx'), 'CATEGORIES');
// Solo categorías con ruta /contratar-X/:ciudad realmente registrada en App.tsx
// (evita generar URLs para categorías que darían 404 en producción).
const APP_TSX = fs.readFileSync(path.join(__dirname, '..', 'src', 'App.tsx'), 'utf8');
const routedCitySlugs = new Set(
  [...APP_TSX.matchAll(/<Route path="\/contratar-([a-z-]+)\/:ciudad"/g)].map(m => m[1])
);

// Páginas de DJ por región (22 dic 2026): título y descripción de src/data/regionesDj.json, los
// mismos que pinta CityLanding.tsx. Sustituyen a las entradas manuales antiguas de esas ciudades.
for (const [slug, p] of Object.entries(PAGINAS_REGION)) {
  const ruta = { path: `/contratar-dj/${slug}`, title: `${p.titulo} | XPEAK`, desc: p.desc, ogTitle: p.titulo, ogDesc: p.desc, ogType: 'website' };
  const i = ROUTES.findIndex(r => r.path === ruta.path);
  if (i === -1) ROUTES.push(ruta); else ROUTES[i] = ruta;
}

const existingPaths = new Set(ROUTES.map(r => r.path));
// Hasta aquí las únicas /p/ de ROUTES son los perfiles de ejemplo (Luna Deep, Marcos Ríos…):
// no son personas reales, así que no van a Google (28 dic 2026).
for (const r of ROUTES) if (r.path.startsWith('/p/')) r.noindex = true;
let generated = 0;

// Páginas de categoría genérica sin ciudad (/contratar-humorista, etc.)
for (const [catSlug, cat] of Object.entries(CATEGORY_DATA)) {
  const routePath = `/contratar-${catSlug}`;
  if (existingPaths.has(routePath)) continue;
  ROUTES.push({
    path: routePath,
    title: `${cat.h1} | XPEAK`,
    desc: cat.desc,
    ogTitle: `${cat.h1} en España | XPEAK`,
    ogDesc: `${cat.tagline} Directorio verificado. Flash Booking disponible.`,
    ogType: 'website',
  });
  existingPaths.add(routePath);
  generated++;
}

for (const catSlug of routedCitySlugs) {
  const cat = CITY_CATEGORIES[catSlug];
  if (!cat) continue; // alias sin entrada propia en CATEGORIES (ver CATEGORIES.animadores = CATEGORIES.animador, etc. si se añaden)

  for (const [citySlug, cityInfo] of Object.entries(CITIES)) {
    const routePath = `/contratar-${catSlug}/${citySlug}`;
    if (existingPaths.has(routePath)) continue; // ya tiene entrada manual con copy propio

    const cityName = cityInfo.ciudad;
    const desc = cat.desc(cityName);

    // Antes se añadía aquí un tercer segmento con el h1 de CATEGORY_DATA (p.
    // ej. "Contratar Bailarín, Bailarina e Instructor de Baile"), que ya
    // repite la misma keyword del principio del title — Bing lo marcó como
    // "Title too long" (hasta 138 caracteres) en las categorías con keyword
    // largo. Mismo sufijo genérico que usa CityLanding.tsx en runtime.
    // El equipo se alquila, no se contrata (mismo criterio que CityLanding.tsx).
    const titular = catSlug === 'alquiler-equipos' ? `${cat.label} en ${cityName}` : `Contratar ${cat.keyword} en ${cityName}`;
    ROUTES.push({
      path: routePath,
      title: `${titular} | XPEAK`,
      desc: desc.slice(0, 300),
      ogTitle: `${titular} | XPEAK`,
      ogDesc: desc.slice(0, 200),
      ogType: 'website',
    });
    existingPaths.add(routePath);
    generated++;
  }
}
console.log(`  → ${generated} rutas ciudad/categoría generadas programáticamente (${ROUTES.length - generated} manuales preexistentes)`);

// ─── Occasion landings (eje ocasión × rol, GEO/AEO) ────────────────────────
// Fuente: ROLES_POR_OCASION (qué roles aplican por ocasión) + label de OCCASIONS,
// ambos en OccasionLanding.tsx. El keyword del rol viene de CITY_CATEGORIES.
// No se invocan las funciones answer/intro/faqs (dependen de scope externo):
// el copy de meta se compone con plantillas fijas, coherentes con el componente.
const OCC_ROLES = extractObjectLiteral(path.join(__dirname, '..', 'src', 'pages', 'OccasionLanding.tsx'), 'ROLES_POR_OCASION');
// Labels de ocasión leídos del literal OCCASIONS (solo label/slug, sin funciones)
const OCC_LABELS = {};
{
  const occSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'pages', 'OccasionLanding.tsx'), 'utf8');
  // Clave puede ir con o sin comillas: `boda: {` o `'evento-empresa': {`
  for (const m of occSrc.matchAll(/['"]?[\w-]+['"]?:\s*\{\s*\n\s*label:\s*'([^']+)',\s*slug:\s*'([^']+)'/g)) {
    OCC_LABELS[m[2]] = m[1];
  }
}
let occGenerated = 0;
for (const [occSlug, roleSlugs] of Object.entries(OCC_ROLES)) {
  const occLabel = OCC_LABELS[occSlug] ?? occSlug;
  for (const roleSlug of roleSlugs) {
    const cat = CITY_CATEGORIES[roleSlug];
    if (!cat) continue;
    const rol = cat.keyword;
    const routePath = `/${occSlug}/contratar-${roleSlug}`;
    if (existingPaths.has(routePath)) continue;
    // Siglas intactas ("DJ", no "dj"): mismo criterio que rolEnFrase() en OccasionLanding.tsx.
    const rolFrase = rol === rol.toUpperCase() ? rol : rol.toLowerCase();
    const desc = `Contrata ${rolFrase} para ${occLabel.toLowerCase()} en España: qué preguntar, cuánto cuesta y perfiles con sus trabajos. Pide presupuesto sin registrarte y te escriben los que tienen la fecha libre.`;
    // Mismo título que OccasionLanding.tsx (tituloSEO): "DJ para bodas" en plural.
    const tituloOcc = routePath === '/boda/contratar-dj'
      ? 'DJ para bodas: contratar DJ para tu boda | XPEAK'
      : `Contratar ${rol} para ${occLabel} | XPEAK`;
    ROUTES.push({
      path: routePath,
      title: tituloOcc,
      desc: desc.slice(0, 300),
      ogTitle: tituloOcc,
      ogDesc: desc.slice(0, 200),
      ogType: 'website',
    });
    existingPaths.add(routePath);
    occGenerated++;
  }
}
console.log(`  → ${occGenerated} rutas ocasión/rol generadas programáticamente`);

// ─── Helper: replace or inject a meta tag ──────────────────────────────────
// attrName: "name" or "property", attrValue: "description", "og:title", etc.
function replaceMeta(html, attrName, attrValue, newContent) {
  const re = new RegExp(`<meta\\s+${attrName}=["']${attrValue}["'][^>]*>`, 'gi');
  const tag = `<meta ${attrName}="${attrValue}" content="${escHtml(newContent)}" />`;
  if (re.test(html)) return html.replace(re, tag);
  return html.replace('</head>', `  ${tag}\n  </head>`);
}

function replaceTitle(html, title) {
  return html.replace(/<title>[^<]*<\/title>/, `<title>${escHtml(title)}</title>`);
}

function replaceCanonical(html, url) {
  const re = /<link\s+rel="canonical"[^>]*>/gi;
  const tag = `<link rel="canonical" href="${url}" />`;
  if (re.test(html)) return html.replace(re, tag);
  return html.replace('</head>', `  ${tag}\n  </head>`);
}

function replaceOgProp(html, prop, content) {
  const re = new RegExp(`<meta\\s+property="${prop}"[^>]*>`, 'gi');
  const tag = `<meta property="${prop}" content="${escHtml(content)}" />`;
  if (re.test(html)) return html.replace(re, tag);
  return html.replace('</head>', `  ${tag}\n  </head>`);
}

// Espejo de fotoOptimizada() de src/lib/imagen.ts (este script es .mjs y no
// importa TS): foto de Supabase Storage redimensionada por su CDN.
// resize=contain obligatorio — ver comentario en src/lib/imagen.ts.
function fotoOptimizadaMeta(url, ancho, calidad = 72) {
  if (!url || !url.includes('/storage/v1/object/public/') || url.includes('?')) return url;
  return `${url.replace('/storage/v1/object/public/', '/storage/v1/render/image/public/')}?width=${ancho}&resize=contain&quality=${calidad}`;
}

function escHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ─── Perfiles reales (/p/:slug) ─────────────────────────────────────────────
// Sin esto, las URLs de perfil del sitemap sirven el index.html raíz: title y
// contenido de la home duplicados en ~38 URLs (Google las descarta como
// duplicadas). Se generan meta tags únicos + un body mínimo con los datos
// reales del perfil (React lo reemplaza al hidratar). El fetch y la lógica de
// slug replican EXACTAMENTE update-sitemap.mjs para que las URLs coincidan.
function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) return {};
  const env = {};
  for (const line of fs.readFileSync(envPath, 'utf-8').split('\n')) {
    const m = line.match(/^([A-Z_]+)="?([^"]*)"?$/);
    if (m) env[m[1]] = m[2];
  }
  return env;
}

// Misma regla que precioValido en src/lib/precioReal.ts: 0, 1 € y 40 €/h (el valor
// por defecto que muchos perfiles nunca tocaron) no son un precio. Nada inventado.
const precioHoraValido = (h) => typeof h === 'number' && h >= 10 && h <= 2000 && h !== 40;

// Tipo MIME por extensión para AudioObject; si no se reconoce, no se declara.
const mimeAudio = (u) => ({ mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', ogg: 'audio/ogg', aac: 'audio/aac' }[String(u).split('?')[0].split('.').pop()?.toLowerCase()] ?? null);
// Solo https: una URL de medio que no lo sea no se publica en el HTML.
const urlHttps = (u) => { try { return new URL(String(u)).protocol === 'https:'; } catch { return false; } };
// YouTube se reconoce por el nombre de host exacto, no por un patrón suelto dentro del texto.
const idYoutube = (u) => {
  try {
    const x = new URL(String(u));
    if (x.protocol !== 'https:') return null;
    const id = x.hostname === 'youtu.be' ? x.pathname.split('/')[1]
      : ['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(x.hostname)
        ? (x.pathname === '/watch' ? x.searchParams.get('v') : x.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1])
        : null;
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch { return null; }
};

// Límites por plan (limites_plan, igual que la ficha: src/lib/limitesPlan.ts). Lo que pasa
// del límite se oculta en la ficha, así que tampoco se publica aquí. Si la función falla,
// no se publica ningún medio de ese perfil.
async function limitesPlanDe(supabaseUrl, anonKey, profileId) {
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/rpc/limites_plan`, {
      method: 'POST', headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_profile: profileId }), signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;
    const fila = (await res.json())?.[0];
    if (!fila) return null;
    return { sets: fila.sets == null ? Infinity : fila.sets, portafolio: fila.portafolio == null ? Infinity : fila.portafolio };
  } catch { return null; }
}

// Misma lógica que src/pages/PublicProfile.tsx (antiguedadEnXpeak) — dato
// real de profiles.created_at, nunca "eventos completados" inventado.
function antiguedadEnXpeak(createdAt) {
  if (!createdAt) return null;
  const months = Math.floor((Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24 * 30));
  if (months < 1) return null;
  if (months < 12) return `En XPEAK desde hace ${months} ${months === 1 ? 'mes' : 'meses'}`;
  const years = Math.floor(months / 12);
  return `En XPEAK desde hace ${years} ${years === 1 ? 'año' : 'años'}`;
}

function toSlug(name) {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const ROLE_LABELS = {
  dj: 'DJ', rookie: 'Artista', staff: 'Staff de eventos', camarero: 'Camarero/a',
  makeup: 'Maquillaje profesional', media: 'Fotografía y vídeo', design: 'Diseño y visuales',
  promotor: 'Promotor y RRPP', catering: 'Catering', mago: 'Mago e ilusionista',
  bailarin: 'Bailarín/a', humorista: 'Humorista', monologo: 'Monologuista',
  animador: 'Animador/a', speaker: 'Speaker', vestuario: 'Estilista', ambassador: 'Brand ambassador',
  'grupo-musical': 'Grupo musical', event_manager: 'Coordinador/a de eventos',
  'photo-booth': 'Photo booth', 'food-truck': 'Food truck', 'disco-movil': 'Disco móvil', peluqueria: 'Peluquería', local_eventos: 'Local para eventos',
  tecnico: 'Técnico de sonido', alquiler: 'Alquiler de equipos', limpieza: 'Limpieza', navidad: 'Especial Navidad',
};

// rol de perfil (BD) → slug de categoría en /contratar-{slug} — para enlazar
// cada perfil con su landing de categoría (y de categoría×ciudad si hay zona).
const ROLE_TO_CATEGORY_SLUG = {
  dj: 'dj', staff: 'staff', camarero: 'camareros', makeup: 'maquillaje',
  media: 'fotografo', promotor: 'promotores', catering: 'catering',
  mago: 'mago', bailarin: 'bailarin', humorista: 'humorista',
  monologo: 'monologo', animador: 'animador', speaker: 'speaker', vestuario: 'vestuario',
  'grupo-musical': 'grupo-musical', 'photo-booth': 'photo-booth', 'food-truck': 'food-truck', 'disco-movil': 'disco-movil', peluqueria: 'peluqueria',
  local_eventos: 'locales-eventos', tecnico: 'tecnico-sonido', alquiler: 'alquiler-equipos',
};

try {
  const env = loadEnv();
  const supabaseUrl = env.SUPABASE_URL || env.VITE_SUPABASE_URL;
  const anonKey = env.SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (supabaseUrl && anonKey) {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/profiles?select=user_id,display_name,zone,role,specialty,bio,photo_url,id,is_verified,updated_at,created_at,portfolio_urls,hourly_rate,genres,bio_video_url,video_session_urls,audio_session_urls&role=neq.empresario&is_seed=eq.false&or=(is_public.is.null,is_public.eq.true)&order=updated_at.desc&limit=1000`,
      { headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` } }
    );
    // Posts públicos de la ficha (fan_tier IS NULL = no exclusivo de Fan Club)
    // — agrupados por autor para inyectarlos en su página /p/:slug.
    const postsByUser = new Map();
    try {
      const postsRes = await fetch(
        `${supabaseUrl}/rest/v1/profile_posts?select=user_id,content,post_type,media_url,created_at&fan_tier=is.null&order=created_at.desc&limit=1000`,
        { headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` } }
      );
      if (postsRes.ok) {
        for (const post of await postsRes.json()) {
          if (!postsByUser.has(post.user_id)) postsByUser.set(post.user_id, []);
          const list = postsByUser.get(post.user_id);
          if (list.length < 8) list.push(post);
        }
      }
    } catch { /* profile_posts opcional — perfil se genera igual sin posts */ }
    // Sin perfiles no se genera NINGUNA ficha /p/:slug y el build seguía
    // adelante como si nada, publicando un sitio sin profesionales. Mismo
    // criterio que update-sitemap.mjs desde el incidente del 11 sep 2026:
    // mejor abortar y conservar el build anterior que publicar uno vacío.
    if (!res.ok) {
      console.error(`❌ prerender-meta: Supabase devolvió HTTP ${res.status} al pedir profiles.`);
      console.error('   Se aborta el build: sin perfiles no habría ninguna ficha /p/:slug que prerenderizar.');
      process.exit(1);
    }
    {
      const profiles = abiertasPrimero(await res.json());
      const usedSlugs = new Set();
      let profileCount = 0;
      let cerradas = 0;
      for (const p of profiles) {
        if (!p.user_id || p.user_id.startsWith('11111111-')) continue;
        // Perfiles a medio completar (display_name null, ej. registro OAuth
        // abandonado) no tienen contenido que prerenderizar.
        if (!p.display_name?.trim()) continue;
        let slug = p.display_name ? toSlug(p.display_name) : null;
        if (slug && usedSlugs.has(slug) && p.zone) slug = `${slug}-${toSlug(p.zone)}`;
        if (!slug || usedSlugs.has(slug)) slug = p.user_id;
        usedSlugs.add(slug);

        const routePath = `/p/${slug}`;
        if (existingPaths.has(routePath)) continue;
        const roleLabel = ROLE_LABELS[p.role] ?? 'Profesional de eventos';
        const zone = p.zone && p.zone !== 'España' ? p.zone : null;
        const where = zone ? ` en ${zone}` : ' en España';
        const antiguedad = antiguedadEnXpeak(p.created_at);
        const antiguedadSuffix = antiguedad ? ` ${antiguedad}.` : '';
        // La descripción entera cabe en ~158 caracteres (Google recorta a ~160):
        // la bio usa solo lo que sobra tras el prefijo y el cierre, cortada en
        // límite de palabra. Antes eran 150 de bio + ~80 de texto fijo (60 de las
        // 95 fichas pasaban de 160, hasta 268).
        const bioCompleta = (p.bio ?? '').trim();
        const prefijoDesc = `${p.display_name} · ${roleLabel}${where}. `;
        const cierreDesc = ` Contacta y contrata en XPEAK.${antiguedadSuffix}`;
        const presupuestoBio = 158 - prefijoDesc.length - cierreDesc.length - 1;
        let bioSnippet = '';
        if (bioCompleta && presupuestoBio >= 30) {
          bioSnippet = bioCompleta.length <= presupuestoBio
            ? bioCompleta
            : bioCompleta.slice(0, presupuestoBio).replace(/\s+\S*$/, '').replace(/[\s,.;:·-]+$/, '');
        }
        const desc = bioSnippet
          ? `${prefijoDesc}${bioSnippet}${bioSnippet.length < bioCompleta.length ? '…' : ''}${cierreDesc}`
          : `${p.display_name} · ${roleLabel}${where}. Perfil verificado en XPEAK: tarifas públicas, contacto directo y contrato digital.${antiguedadSuffix}`;

        // Enlaces internos reales hacia la categoría (y ciudad si hay zona
        // conocida) — conecta cada perfil con el resto del sitio, en vez de
        // vivir aislado y solo alcanzable por sitemap.
        const catSlug = ROLE_TO_CATEGORY_SLUG[p.role];
        const zoneSlug = zone ? toSlug(zone) : null;
        const categoryLink = catSlug ? `https://xpeak.es/contratar-${catSlug}` : 'https://xpeak.es/directorio/dj';
        // Solo si esa ciudad tiene página generada: una zona fuera de CITIES
        // (p. ej. Alcalá de Henares) daba un enlace a 404 en cada ficha.
        const cityPath = catSlug && zoneSlug ? `/contratar-${catSlug}/${zoneSlug}` : null;
        const cityLink = cityPath && existingPaths.has(cityPath) ? `https://xpeak.es${cityPath}` : null;

        const portfolioUrls = Array.isArray(p.portfolio_urls) ? p.portfolio_urls.filter(Boolean).slice(0, 9) : [];
        const allImages = [p.photo_url, ...portfolioUrls].filter(Boolean);

        // Tarifa, estilos, vídeo y audio (17 dic 2026): lo que Google no veía de la
        // ficha y lo que un perfil de Instagram no puede dar. Solo datos reales.
        const tarifa = precioHoraValido(p.hourly_rate) ? Math.round(p.hourly_rate) : null;
        const estilos = Array.isArray(p.genres) ? p.genres.filter(Boolean).slice(0, 6) : [];
        const subida = p.updated_at ?? p.created_at ?? new Date().toISOString();
        const miniatura = p.photo_url && urlHttps(p.photo_url) ? p.photo_url : null;
        const hayMedios = !!p.bio_video_url || (Array.isArray(p.video_session_urls) && p.video_session_urls.length > 0)
          || (Array.isArray(p.audio_session_urls) && p.audio_session_urls.length > 0);
        const lim = hayMedios && p.id ? await limitesPlanDe(supabaseUrl, anonKey, p.id) : null;
        // Mismo reparto que la ficha: los sets hasta lim.sets y, del portafolio, primero las
        // fotos y luego los vídeos (portafolioVisible). El vídeo de presentación no cuenta.
        const sesionesAudio = Array.isArray(p.audio_session_urls) ? p.audio_session_urls : [];
        const sesionesVideo = Array.isArray(p.video_session_urls) ? p.video_session_urls : [];
        const sitioVideos = lim ? (Number.isFinite(lim.portafolio) ? Math.max(0, lim.portafolio - Math.min(portfolioUrls.length, lim.portafolio)) : Infinity) : 0;
        const clipsVideo = lim ? [
          ...(p.bio_video_url ? [p.bio_video_url] : []),
          ...(Number.isFinite(sitioVideos) ? sesionesVideo.slice(0, sitioVideos) : sesionesVideo),
        ].filter(urlHttps).slice(0, 3) : [];
        const clipsAudio = lim ? (Number.isFinite(lim.sets) ? sesionesAudio.slice(0, lim.sets) : sesionesAudio).filter(urlHttps).slice(0, 3) : [];
        const objetosVideo = clipsVideo.map((u, i) => {
          const yt = idYoutube(u);
          const thumb = yt ? `https://img.youtube.com/vi/${yt}/hqdefault.jpg` : miniatura;
          return thumb ? {
            '@type': 'VideoObject', name: `${p.display_name} · vídeo ${i + 1}`,
            description: `Vídeo de ${p.display_name}, ${roleLabel}${where}, en XPEAK.`,
            thumbnailUrl: thumb, uploadDate: subida,
            ...(yt ? { embedUrl: `https://www.youtube.com/embed/${yt}` } : { contentUrl: u }),
          } : null;
        }).filter(Boolean);
        const objetosAudio = clipsAudio.map((u, i) => ({
          '@type': 'AudioObject', name: `${p.display_name} · sesión ${i + 1}`,
          description: `Sesión de ${p.display_name}, ${roleLabel}${where}, para escuchar antes de contratar.`,
          contentUrl: u, uploadDate: subida, ...(mimeAudio(u) ? { encodingFormat: mimeAudio(u) } : {}),
        }));

        const personSchema = {
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: p.display_name,
          jobTitle: roleLabel,
          description: (p.bio ?? '').trim() || desc,
          url: `https://xpeak.es${routePath}`,
          ...(allImages.length ? { image: allImages } : {}),
          ...(zone ? { address: { '@type': 'PostalAddress', addressLocality: zone, addressCountry: 'ES' } } : {}),
          ...(p.is_verified ? { hasCredential: { '@type': 'EducationalOccupationalCredential', name: 'Perfil verificado XPEAK' } } : {}),
          // memberOf, no worksFor: los profesionales del directorio son
          // autónomos listados en XPEAK, no empleados. Declararlos como
          // "trabaja para XPEAK" es falso sobre personas reales y ensucia el
          // grafo de entidades que justamente queremos que nos reconozca.
          memberOf: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
          ...(estilos.length ? { knowsAbout: estilos } : {}),
          ...(tarifa ? {
            makesOffer: {
              '@type': 'Offer', name: `Contratar a ${p.display_name} para tu evento`,
              priceSpecification: { '@type': 'UnitPriceSpecification', price: tarifa, priceCurrency: 'EUR', unitCode: 'HUR', unitText: 'hora' },
              url: `https://xpeak.es${routePath}`,
            },
          } : {}),
          ...((objetosVideo.length || objetosAudio.length) ? { subjectOf: [...objetosVideo, ...objetosAudio] } : {}),
        };

        const datosHtml = (tarifa || estilos.length)
          ? `<p>${tarifa ? `<strong>Tarifa publicada:</strong> ${tarifa} € por hora.` : ''}${tarifa && estilos.length ? ' ' : ''}${estilos.length ? `<strong>Estilos:</strong> ${escHtml(estilos.join(', '))}.` : ''}</p>`
          : '';
        const mediosHtml = (clipsVideo.length || clipsAudio.length)
          ? `<p><strong>Para ver y escuchar</strong></p>` +
            clipsVideo.filter(u => !idYoutube(u)).map(u => `<video src="${escHtml(u)}" controls preload="none"${miniatura ? ` poster="${escHtml(miniatura)}"` : ''} style="width:100%;max-width:480px;border-radius:8px"></video>`).join('') +
            clipsAudio.map(u => `<audio src="${escHtml(u)}" controls preload="none" style="width:100%;max-width:480px"></audio>`).join('')
          : '';

        const portfolioHtml = portfolioUrls.length
          ? `<p><strong>Portfolio</strong></p><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">` +
            portfolioUrls.map((u, i) => `<img src="${escHtml(u)}" alt="${escHtml(p.display_name)} ${i + 1}" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px" loading="lazy" />`).join('') +
            `</div>`
          : '';

        const userPosts = postsByUser.get(p.user_id) ?? [];
        const postsHtml = userPosts.length
          ? `<p><strong>Novedades</strong></p>` +
            userPosts.map(post => {
              const postDate = new Date(post.created_at).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
              const img = post.media_url && post.post_type === 'image'
                ? `<img src="${escHtml(post.media_url)}" alt="Publicación de ${escHtml(p.display_name)}" style="max-width:400px;border-radius:8px" loading="lazy" />`
                : '';
              return `<div><p style="opacity:0.6;font-size:0.85em">${escHtml(postDate)}</p><p>${escHtml(post.content)}</p>${img}</div>`;
            }).join('')
          : '';

        ROUTES.push({
          path: routePath,
          title: `${p.display_name} · ${roleLabel}${where} | XPEAK`,
          desc: desc.slice(0, 300),
          ogTitle: `${p.display_name} · ${roleLabel}${where}`,
          ogDesc: desc.slice(0, 200),
          ogType: 'profile',
          noindex: !fichaAbierta(p),
          jsonLd: personSchema,
          // LCP de la ficha. La misma URL que pide después el componente
          // React real (fotoOptimizada, 1200px) — así el navegador empieza
          // a descargarla al parsear el <head>, sin esperar a que cargue el
          // JS ni a que React monte y pida la imagen por su cuenta.
          // (28 dic 2026) En los DJs la cabecera usa la de 400: la de 1200 se bajaba para nada.
          preloadImg: p.photo_url ? fotoOptimizadaMeta(p.photo_url, p.role === 'dj' ? 400 : 1200) : null,
          bodyHtml: `<div style="background:#fff;color:#222">` +
            // Misma cabecera, tamaños y URL de foto que pinta React: ver cabecera-ficha.mjs.
            cabeceraFicha({
              rol: p.role, nombre: p.display_name, zona: p.zone ?? 'España', estilos: Array.isArray(p.genres) ? p.genres.filter(Boolean) : [],
              especialidad: p.specialty, verificado: p.is_verified, esc: escHtml,
              foto: ancho => ((p.photo_url ?? '').trim().length > 5 ? fotoOptimizadaMeta(p.photo_url, ancho) : null),
            }) +
            `<div class="max-w-6xl mx-auto px-4 sm:px-5 py-6"><div style="max-width:720px">` +
            `<p><strong>${escHtml(roleLabel)}${escHtml(where)}</strong>${p.specialty ? ` · ${escHtml(p.specialty)}` : ''}${p.is_verified ? ' · Perfil verificado' : ''}${antiguedad ? ` · ${escHtml(antiguedad)}` : ''}</p>` +
            (p.bio ? `<p>${escHtml(p.bio)}</p>` : '') +
            datosHtml +
            mediosHtml +
            portfolioHtml +
            postsHtml +
            `<p>Contrata a ${escHtml(p.display_name)} directamente en XPEAK: tarifas públicas, contacto directo y contrato digital opcional.</p>` +
            `<p><a href="${categoryLink}">Ver más ${escHtml(roleLabel.toLowerCase())}s${zone ? '' : ' en España'}</a>` +
            (cityLink ? ` · <a href="${cityLink}">${escHtml(roleLabel)} en ${escHtml(zone)}</a>` : '') +
            ` · <a href="https://xpeak.es/directorio/dj">Directorio completo</a></p>` +
            `</div></div>${(p.photo_url ?? '').trim().length > 5 ? barraContacto() : ''}</div>`,
        });
        existingPaths.add(routePath);
        profileCount++;
        if (!fichaAbierta(p)) cerradas++;
      }
      console.log(`  → ${profileCount} perfiles reales con meta tags únicos (${cerradas} sin foto u oficio, cerrados a Google)`);
    }
  } else {
    console.warn('  ⚠ Sin credenciales Supabase en .env: se omite el prerender de /p/');
  }
} catch (e) {
  // Un fallo de red aquí dejaba el sitio sin ninguna ficha /p/:slug y el build
  // continuaba con un warning que pasaba desapercibido (11 sep 2026: Supabase
  // caído, dos builds publicables generados sin un solo profesional).
  console.error(`❌ prerender-meta: fallo al cargar perfiles de Supabase: ${e.message}`);
  console.error('   Se aborta el build en vez de publicar un sitio sin fichas de profesional.');
  process.exit(1);
}

// ─── Eventos reales (dance_socials) → /socials/{slug} ─────────────────────
// Mismo patrón que los perfiles: cada evento publicado por la comunidad
// genera su propia página indexable con schema Event, en vez de vivir solo
// dentro del listado de /socials.
try {
  const env = loadEnv();
  const supabaseUrl = env.SUPABASE_URL || env.VITE_SUPABASE_URL;
  const anonKey = env.SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (supabaseUrl && anonKey) {
    const today = new Date().toISOString().slice(0, 10);
    const res = await fetch(
      `${supabaseUrl}/rest/v1/dance_socials?select=id,event_name,style,city,venue,event_date,description,link_url,user_id&event_date=gte.${today}&order=event_date.asc&limit=500`,
      { headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` } }
    );
    if (res.ok) {
      const events = await res.json();
      // Un solo fetch de perfiles para resolver el nombre del organizador de
      // cada evento sin una query por evento.
      const profilesRes = await fetch(
        `${supabaseUrl}/rest/v1/profiles?select=user_id,display_name`,
        { headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` } }
      );
      const profilesById = new Map();
      if (profilesRes.ok) {
        for (const p of await profilesRes.json()) profilesById.set(p.user_id, p.display_name);
      }

      let eventCount = 0;
      for (const e of events) {
        const slug = `${toSlug(e.event_name)}-${e.id.slice(0, 8)}`;
        const routePath = `/socials/${slug}`;
        if (existingPaths.has(routePath)) continue;

        const organizerName = profilesById.get(e.user_id) || null;
        const dateLong = new Date(e.event_date + 'T00:00:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        const descSnippet = (e.description ?? '').trim().slice(0, 150);
        const desc = descSnippet
          ? `${descSnippet}${e.description.length > 150 ? '…' : ''} ${dateLong} en ${e.venue ? `${e.venue}, ` : ''}${e.city}.`
          : `${e.style} en ${e.venue ? `${e.venue}, ` : ''}${e.city}, el ${dateLong}. Agenda de socials de baile en XPEAK.`;

        const eventSchema = {
          '@context': 'https://schema.org',
          '@type': 'Event',
          name: e.event_name,
          startDate: e.event_date,
          eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
          eventStatus: 'https://schema.org/EventScheduled',
          location: { '@type': 'Place', name: e.venue || e.city, address: { '@type': 'PostalAddress', addressLocality: e.city, addressCountry: 'ES' } },
          description: desc,
          url: `https://xpeak.es${routePath}`,
          ...(organizerName ? { organizer: { '@type': 'Person', name: organizerName } } : {}),
        };

        const organizerSlug = organizerName ? toSlug(organizerName) : null;
        ROUTES.push({
          path: routePath,
          title: `${e.event_name} · ${e.style} en ${e.city} | XPEAK`,
          desc: desc.slice(0, 300),
          ogTitle: `${e.event_name} · ${e.style} en ${e.city}`,
          ogDesc: desc.slice(0, 200),
          ogType: 'event',
          jsonLd: eventSchema,
          bodyHtml: `<div style="max-width:720px;margin:0 auto;padding:48px 24px;color:#111">` +
            `<h1>${escHtml(e.event_name)}</h1>` +
            `<p><strong>${escHtml(e.style)}</strong> · ${escHtml(dateLong)} · ${e.venue ? `${escHtml(e.venue)}, ` : ''}${escHtml(e.city)}</p>` +
            (e.description ? `<p>${escHtml(e.description)}</p>` : '') +
            (e.link_url ? `<p><a href="${escHtml(e.link_url)}">Más información</a></p>` : '') +
            (organizerName && organizerSlug ? `<p>Organizado por <a href="https://xpeak.es/p/${organizerSlug}">${escHtml(organizerName)}</a></p>` : '') +
            `<p><a href="https://xpeak.es/socials">Ver toda la agenda de socials</a> · <a href="https://xpeak.es/directorio/bailarin">Directorio de bailarines</a></p>` +
            `</div>`,
        });
        existingPaths.add(routePath);
        eventCount++;
      }
      console.log(`  → ${eventCount} eventos reales con página propia (/socials/{slug})`);
    } else {
      console.warn(`  ⚠ No se pudieron cargar eventos (${res.status}): se omite el prerender de /socials/{slug}`);
    }
  } else {
    console.warn('  ⚠ Sin credenciales Supabase en .env: se omite el prerender de /socials/{slug}');
  }
} catch (e) {
  console.warn(`  ⚠ Prerender de eventos omitido: ${e.message}`);
}


// ─── Novedades públicas (comunicados con publico=true) → /novedades/{slug} ──
// 6 nov 2026. Solo el texto del admin y las menciones (enlazadas a la ficha
// del profesional). Los comentarios del panel nunca salen aquí. Un fallo no
// aborta el build: son pocas páginas y no deben tumbar el resto del sitio.
try {
  const env = loadEnv();
  const supabaseUrl = env.SUPABASE_URL || env.VITE_SUPABASE_URL;
  const anonKey = env.SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (supabaseUrl && anonKey) {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/comunicados?select=id,titulo,cuerpo,imagen_url,created_at&publico=eq.true&order=created_at.desc&limit=200`,
      { headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` } }
    );
    if (res.ok) {
      const novedades = await res.json();
      const MENCION = /@\[([^\]\n]{1,80})\]\(([0-9a-f-]{36})\)/g;
      const slugNov = (t, id) => `${toSlug(t).slice(0, 70).replace(/-$/, '')}-${id.slice(0, 8)}`;
      const lista = [];
      for (const n of novedades) {
        const routePath = `/novedades/${slugNov(n.titulo, n.id)}`;
        if (existingPaths.has(routePath)) continue;
        const plano = (n.cuerpo || '').replace(MENCION, '$1').replace(/\s+/g, ' ').trim();
        const desc = (plano || n.titulo).slice(0, 155);
        const html = escHtml(n.cuerpo || '').replace(/@\[([^\]\n]{1,80})\]\(([0-9a-f-]{36})\)/g,
          // /p/<user_id> siempre resuelve (PublicProfile acepta UUID); un slug
          // reconstruido a mano podía no coincidir y dejar un 404.
          (_m, nombre, id) => `<a href="https://xpeak.es/p/${id}">${nombre}</a>`).replace(/\n/g, '<br>');
        const fecha = new Date(n.created_at).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
        ROUTES.push({
          path: routePath,
          title: `${n.titulo} | Novedades XPEAK`,
          desc,
          ogTitle: n.titulo,
          ogDesc: desc,
          ogType: 'article',
          preloadImg: n.imagen_url || undefined,
          jsonLd: {
            '@context': 'https://schema.org', '@type': 'NewsArticle', headline: n.titulo, description: desc,
            datePublished: n.created_at, url: `https://xpeak.es${routePath}`,
            ...(n.imagen_url ? { image: [n.imagen_url] } : {}),
            author: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
            publisher: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
          },
          bodyHtml: `<div style="max-width:1024px;margin:0 auto;padding:48px 24px;color:#111">` +
            `<p>Novedades XPEAK · ${escHtml(fecha)}</p><h1>${escHtml(n.titulo)}</h1>` +
            (n.imagen_url && /^https:\/\//i.test(n.imagen_url) ? `<img src="${escHtml(n.imagen_url)}" alt="${escHtml(n.titulo)}" style="max-width:100%">` : '') +
            (html ? `<p>${html}</p>` : '') +
            `<p><a href="https://xpeak.es/novedades">Todas las novedades</a> · <a href="https://xpeak.es/descubrir">Profesionales para eventos</a></p></div>`,
        });
        existingPaths.add(routePath);
        lista.push(`<li><a href="https://xpeak.es${routePath}">${escHtml(n.titulo)}</a></li>`);
      }
      if (lista.length && !existingPaths.has('/novedades')) {
        ROUTES.push({
          path: '/novedades',
          title: 'Novedades de XPEAK: ganadores, profesionales y nuevos servicios para eventos',
          desc: 'Lo último de XPEAK: ganadores de concursos, profesionales destacados y nuevos servicios para eventos en España.',
          ogTitle: 'Novedades XPEAK', ogDesc: 'Ganadores, profesionales destacados y nuevos servicios para eventos.',
          ogType: 'website',
          bodyHtml: `<div style="max-width:1024px;margin:0 auto;padding:48px 24px;color:#111"><h1>Novedades XPEAK</h1><ul>${lista.join('')}</ul></div>`,
        });
        existingPaths.add('/novedades');
      }
      console.log(`  → ${lista.length} novedades públicas con página propia (/novedades/{slug})`);
    } else {
      console.warn(`  ⚠ No se pudieron cargar novedades (${res.status}): se omite /novedades`);
    }
  }
} catch (e) {
  console.warn(`  ⚠ Prerender de novedades omitido: ${e.message}`);
}

// Páginas a las que se llega desde un correo del particular (/solicitud-confirmada,
// /acceso, /responder), 3 dic 2026: llegaban con #root vacío y en 4G lento se veía
// la pantalla en blanco ~4 s hasta que cargaba React. Mismo marco que la página de
// React (fondo blanco, XPEAK, texto de "cargando"); main.tsx lo cambia por la de
// verdad en cuanto React pinta. Función (no const) para poder usarla en ROUTES.
function cuerpoPaginaCorreo(interior) {
  return '<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:0 16px;background:#FFFFFF;color:#111">'
    + '<div style="width:100%;max-width:24rem;text-align:center">'
    + '<a href="/" style="display:inline-block;margin-bottom:2.5rem;font-size:1.125rem;line-height:1.75rem;font-weight:900;letter-spacing:-0.025em;color:#8B6A00;text-decoration:none">XPEAK</a>'
    + interior + '</div></div>';
}

// /solicitud-confirmada (3 dic 2026): la confirmación sale con el propio HTML, sin
// esperar a que cargue React (unos 4 s en 4G lento). SolicitudConfirmada.tsx recoge
// esta misma petición (window.__xpeakConfirmar) y no manda otra, así nunca se
// reparte dos veces. Sin URL o clave en .env no se pone: confirma React, como antes.
const scriptConfirmar = (() => {
  // .env.production manda (como en el build de Vite): así usa el mismo dominio que la app.
  const env = { ...loadEnv() };
  const prod = path.join(__dirname, '..', '.env.production');
  if (fs.existsSync(prod)) for (const line of fs.readFileSync(prod, 'utf-8').split('\n')) {
    const m = line.match(/^([A-Z_]+)="?([^"]*)"?$/);
    if (m) env[m[1]] = m[2];
  }
  const url = env.VITE_SUPABASE_URL || env.SUPABASE_URL;
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key || !/^https:\/\/[a-z0-9.-]+$/i.test(url) || !/^[A-Za-z0-9._-]+$/.test(key)) {
    console.warn('  ⚠ Sin URL o clave de Supabase en .env: /solicitud-confirmada confirmará al cargar React');
    return null;
  }
  return '<script>(function(){try{var t=new URLSearchParams(location.search).get("t");if(!t||!window.fetch)return;'
    + `var k="${key}";window.__xpeakConfirmar={t:t,p:fetch("${url}/functions/v1/particular-solicitud",{method:"POST",`
    + 'headers:{"Content-Type":"application/json",apikey:k,Authorization:"Bearer "+k},body:JSON.stringify({confirmar:t})})'
    + '.then(function(r){return r.json().then(function(j){return{status:r.status,j:j}},function(){return{status:r.status,j:null}})},'
    + 'function(){return{status:0,j:null}})}}catch(e){}})();</script>';
})();

// ─── Main ──────────────────────────────────────────────────────────────────
const shell = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
let count = 0;

for (const route of ROUTES) {
  const url = `${BASE}${route.path}`;
  let html = shell;
  html = replaceTitle(html, route.title);
  html = replaceMeta(html, 'name', 'description', route.desc);
  html = replaceCanonical(html, url);
  if (route.noindex) html = replaceMeta(html, 'name', 'robots', 'noindex, follow');
  html = replaceOgProp(html, 'og:title', route.ogTitle);
  html = replaceOgProp(html, 'og:description', route.ogDesc);
  html = replaceOgProp(html, 'og:url', url);
  html = replaceOgProp(html, 'og:type', route.ogType);
  html = replaceMeta(html, 'name', 'twitter:title', route.ogTitle);
  html = replaceMeta(html, 'name', 'twitter:description', route.ogDesc);
  // Preload del poster del vídeo hero (elemento LCP de la landing). Antes
  // vivía en un <Helmet> de React (Landing.tsx) y el navegador no lo veía
  // hasta que React montaba — para entonces ya había perdido ~1.1s de la
  // ventana de prioridad temprana (medido con Chrome DevTools). Aquí, en el
  // HTML estático servido directamente, el navegador lo descubre al parsear
  // el <head>, sin esperar a JS. Solo en '/' — las demás rutas no usan este
  // recurso y no deben competir por su ancho de banda.
  if (route.path === '/') {
    // Un preload por tamaño, con los mismos media que los <source> del
    // <picture> de Landing.tsx: el móvil solo baja la versión ligera.
    html = html.replace('</head>', `  <link rel="preload" href="/videos/hero-poster-movil.webp" as="image" type="image/webp" media="(max-width: 767px)" fetchpriority="high" />\n  <link rel="preload" href="/videos/hero-poster.webp" as="image" type="image/webp" media="(min-width: 768px)" fetchpriority="high" />\n  </head>`);
  }
  // Mismo motivo que el preload de arriba, para la foto de fichas de
  // perfil (LCP de /p/:slug): descubrible al parsear el <head>, antes de
  // que cargue el JS y de que React monte para pedirla por su cuenta.
  // p.photo_url viene de la base de datos (campo editable por el propio
  // profesional) — se escapa para el contexto de atributo y se restringe a
  // https:// antes de inyectarlo; función reemplazadora para que un '$' en
  // la URL no se interprete como patrón de reemplazo de String.replace.
  if (route.preloadImg && /^https:\/\//i.test(route.preloadImg)) {
    const href = escHtml(route.preloadImg);
    html = html.replace('</head>', () => `  <link rel="preload" href="${href}" as="image" fetchpriority="high" />\n  </head>`);
  }
  if (route.path === '/solicitud-confirmada' && scriptConfirmar) {
    html = html.replace('</head>', () => `  ${scriptConfirmar}\n  </head>`);
  }
  if (route.bodyHtml) {
    html = html.replace(/<div id="root">[\s\S]*?<\/div>\s*(?=<script|\n\s*<script|<\/body>|\n\s*<\/body>)/, `<div id="root">${route.bodyHtml}</div>\n  `);
  }
  if (route.jsonLd) {
    html = html.replace('</head>', `  <script type="application/ld+json">${JSON.stringify(route.jsonLd)}</script>\n  </head>`);
  }

  const dir = path.join(DIST, route.path === '/' ? '' : route.path);
  fs.mkdirSync(dir, { recursive: true });
  const dest = route.path === '/' ? path.join(DIST, 'index.html') : path.join(dir, 'index.html');
  fs.writeFileSync(dest, html, 'utf8');
  count++;
  console.log(`  ✓ ${route.path}`);
}

console.log(`\nPrerender: ${count} páginas generadas en dist/`);
