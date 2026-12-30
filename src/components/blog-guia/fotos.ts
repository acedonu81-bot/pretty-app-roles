import type { Credito, Foto } from './GuiaRevista';

/** Autor, página de origen y licencia de cada foto de las guías (comprobado el 30 dic 2026).
 *  Las de Burst se pueden usar y modificar sin citar; se citan igual. */
const CREDITOS = {
  'azafata-1': { autor: 'Ginger ali', url: 'https://commons.wikimedia.org/wiki/File%3ABegin_W.jpg', licencia: 'CC BY-SA 3.0' },
  'azafata-2': { autor: 'Burst', url: 'https://burst.shopify.com/photos/graduation-hall-prepped-for-ceremony', licencia: 'licencia libre' },
  'baile-1': { autor: 'Ayuntamiento de Córdoba', url: 'https://commons.wikimedia.org/wiki/File%3A0712-Paula_Comitre.jpg', licencia: 'CC BY 2.0' },
  'baile-2': { autor: 'Burst', url: 'https://burst.shopify.com/photos/dancing-in-mirrors', licencia: 'licencia libre' },
  'cabina-1': { autor: 'Burst', url: 'https://burst.shopify.com/photos/dancing-friends-with-champagne', licencia: 'licencia libre' },
  'cabina-2': { autor: 'Burst', url: 'https://burst.shopify.com/photos/home-photography-set-up', licencia: 'licencia libre' },
  'catering-1': { autor: 'Burst', url: 'https://burst.shopify.com/photos/plates-being-prepared-for-service-in-a-restaurant-kitchen', licencia: 'licencia libre' },
  'catering-2': { autor: 'Burst', url: 'https://burst.shopify.com/photos/finger-food-and-drinks-on-dark-wood', licencia: 'licencia libre' },
  'disco-1': { autor: 'Burst', url: 'https://burst.shopify.com/photos/foggy-dance-club', licencia: 'licencia libre' },
  'disco-2': { autor: 'Burst', url: 'https://burst.shopify.com/photos/dj-encouraging-crowd', licencia: 'licencia libre' },
  'dj-1': { autor: 'Burst', url: 'https://burst.shopify.com/photos/dj-hands-on-mixer', licencia: 'licencia libre' },
  'dj-2': { autor: 'Burst', url: 'https://burst.shopify.com/photos/headphones-in-an-orange-glow', licencia: 'licencia libre' },
  'estilista-1': { autor: 'Burst', url: 'https://burst.shopify.com/photos/formal-tuxedos-red-black-and-blue', licencia: 'licencia libre' },
  'estilista-2': { autor: 'Burst', url: 'https://burst.shopify.com/photos/browsing-clothing', licencia: 'licencia libre' },
  'foodtruck-1': { autor: 'Anagoria', url: 'https://commons.wikimedia.org/wiki/File%3A20250119_094102_Internationale_Gr%C3%BCne_Woche_Berlin_anagoria.jpg', licencia: 'CC BY-SA 4.0' },
  'foodtruck-2': { autor: 'Burst', url: 'https://burst.shopify.com/photos/preparing-food-with-gloves', licencia: 'licencia libre' },
  'grupo-1': { autor: 'Burst', url: 'https://burst.shopify.com/photos/rock-band-on-stage', licencia: 'licencia libre' },
  'grupo-2': { autor: 'Burst', url: 'https://burst.shopify.com/photos/playing-acoustic-guitar', licencia: 'licencia libre' },
  'humorista-1': { autor: 'Wissamkamal', url: 'https://commons.wikimedia.org/wiki/File%3A047A8522.jpg', licencia: 'CC BY-SA 4.0' },
  'humorista-2': { autor: 'RobotGoggles', url: 'https://commons.wikimedia.org/wiki/File%3AAtsuko_Okatsuka_at_WGSU_Benefit_Show.jpg', licencia: 'CC BY-SA 4.0' },
  'local-1': { autor: 'Burst', url: 'https://burst.shopify.com/photos/elegant-wedding-hall', licencia: 'licencia libre' },
  'local-2': { autor: 'Burst', url: 'https://burst.shopify.com/photos/cozy-empty-restaurant', licencia: 'licencia libre' },
  'mago-1': { autor: 'Burst', url: 'https://burst.shopify.com/photos/colorful-playing-cards-in-a-pile', licencia: 'licencia libre' },
  'mago-2': { autor: 'Burst', url: 'https://burst.shopify.com/photos/hand-of-cards-on-wood', licencia: 'licencia libre' },
  'peluqueria-1': { autor: 'Burst', url: 'https://burst.shopify.com/photos/blowdrying-hair-on-round-brush', licencia: 'licencia libre' },
  'peluqueria-2': { autor: 'Burst', url: 'https://burst.shopify.com/photos/hair-tools-with-pink', licencia: 'licencia libre' },
  'presentador-1': { autor: 'Burst', url: 'https://burst.shopify.com/photos/performer-on-stage-in-theater-lights', licencia: 'licencia libre' },
  'presentador-2': { autor: 'Burst', url: 'https://burst.shopify.com/photos/woman-presenting', licencia: 'licencia libre' },
  'sonido-1': { autor: 'Burst', url: 'https://burst.shopify.com/photos/audio-wires-in-sound-board', licencia: 'licencia libre' },
  'sonido-2': { autor: 'Jocian', url: 'https://commons.wikimedia.org/wiki/File%3ABreminale_%282015%29-06.jpg', licencia: 'CC BY-SA 4.0' },
  'tecnico-1': { autor: 'NATO Training Mission-Afghanistan', url: 'https://commons.wikimedia.org/wiki/File%3A110416-F-AY498-020_%285626721081%29.jpg', licencia: 'CC BY-SA 2.0' },
  'tecnico-2': { autor: 'Pierre5018', url: 'https://commons.wikimedia.org/wiki/File%3AConsole_de_sonorisation_Midas_au_Th%C3%A9%C3%A2tre_Rialto_2017-05.jpg', licencia: 'CC BY-SA 4.0' },
} satisfies Record<string, Credito>;

export const foto = (id: keyof typeof CREDITOS, alt: string, pos = 'center'): Foto => ({ src: `/images/blog/guias/${id}.jpg`, alt, pos, credito: CREDITOS[id] });
