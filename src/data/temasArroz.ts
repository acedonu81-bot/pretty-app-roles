/** Duración de canciones que suenan en las bodas, en segundos, según Apple Music (1 ene 2027). */
const am = (r: string) => `https://music.apple.com/es/album/${r}`;
export const TEMAS_ARROZ = [
  { t: 'Mi gran noche', de: 'Raphael', s: 180, url: am('mi-gran-noche/734819736?i=734819808') },
  { t: 'Corazón partío', de: 'Alejandro Sanz', s: 343, url: am('coraz%C3%B3n-part%C3%ADo/478735637?i=478735639') },
  { t: 'Dancing Queen', de: 'ABBA', s: 231, url: am('dancing-queen/1440820126?i=1440820267') },
  { t: 'La flaca', de: 'Jarabe de Palo', s: 261, url: am('la-flaca/726298478?i=726298588') },
  { t: 'September', de: 'Earth, Wind & Fire', s: 215, url: am('september/1456445670?i=1456446747') },
  { t: 'Vivir mi vida', de: 'Marc Anthony', s: 252, url: am('vivir-mi-vida/668743163?i=668743167') },
  { t: 'La bamba', de: 'Los Lobos', s: 174, url: am('la-bamba/1388350878?i=1388350880') },
  { t: '20 de enero', de: 'La Oreja de Van Gogh', s: 223, url: am('20-de-enero/280862182?i=280862228') },
  { t: 'Noches de bohemia', de: 'Navajita Plateá', s: 247, url: am('noches-de-bohemia/780454391?i=780454441') },
  { t: 'Despacito', de: 'Luis Fonsi', s: 229, url: am('despacito/1447401519?i=1447401620') },
];
export const DIECIOCHO = 18 * 60;
/** Margen para darlo por clavado. */
export const MARGEN = 20;
