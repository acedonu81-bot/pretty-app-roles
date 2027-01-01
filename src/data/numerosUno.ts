/**
 * Una canción por año de las que llegaron al número uno de Los 40, elegida por ser de
 * las que se bailan en una fiesta. Listas de cada año en Wikipedia, comprobadas una a
 * una el 31 dic 2026.
 */
export const LOS40 = 'https://es.wikipedia.org/wiki/Anexo:Los_n%C3%BAmeros_uno_de_LOS40';
export const NUMEROS_UNO: Record<number, [string, string]> = {
  1974: ['Waterloo', 'ABBA'], 1975: ['Una paloma blanca', 'George Baker Selection'], 1976: ['Don’t Go Breaking My Heart', 'Elton John y Kiki Dee'],
  1977: ['Linda', 'Miguel Bosé'], 1978: ['Stayin’ Alive', 'Bee Gees'], 1979: ['Y.M.C.A.', 'Village People'],
  1980: ['Xanadu', 'Olivia Newton-John'], 1981: ['El baile de los pajaritos', 'María Jesús'], 1982: ['Me colé en una fiesta', 'Mecano'],
  1983: ['Moonlight Shadow', 'Mike Oldfield'], 1984: ['Lobo hombre en París', 'La Unión'], 1985: ['Ni tú ni nadie', 'Alaska y Dinarama'],
  1986: ['A quién le importa', 'Alaska y Dinarama'], 1987: ['La Bamba', 'Los Lobos'], 1988: ['Eloise', 'Tino Casal'], 1989: ['Lambada', 'Kaoma'],
  1990: ['U Can’t Touch This', 'MC Hammer'], 1991: ['Bailar pegados', 'Sergio Dalma'], 1992: ['Una rosa es una rosa', 'Mecano'],
  1993: ['All That She Wants', 'Ace of Base'], 1994: ['Tranquilo majete', 'Celtas Cortos'], 1995: ['Scatman', 'Scatman John'],
  1996: ['Wannabe', 'Spice Girls'], 1997: ['Barbie Girl', 'Aqua'], 1998: ['La copa de la vida', 'Ricky Martin'], 1999: ['Livin’ la vida loca', 'Ricky Martin'],
  2000: ['La bomba', 'King África'], 2001: ['Yo quiero bailar', 'Sonia y Selena'], 2002: ['Aserejé', 'Las Ketchup'], 2003: ['La madre de José', 'El Canto del Loco'],
  2004: ['Dragostea din tei', 'O-Zone'], 2005: ['La camisa negra', 'Juanes'], 2006: ['Hips Don’t Lie', 'Shakira'], 2007: ['Umbrella', 'Rihanna'],
  2008: ['Viva la vida', 'Coldplay'], 2009: ['I Gotta Feeling', 'The Black Eyed Peas'], 2010: ['Waka Waka', 'Shakira'], 2011: ['Danza kuduro', 'Don Omar y Lucenzo'],
  2012: ['Ai se eu te pego', 'Michel Teló'], 2013: ['Get Lucky', 'Daft Punk'], 2014: ['Bailando', 'Enrique Iglesias'], 2015: ['Uptown Funk', 'Mark Ronson y Bruno Mars'],
  2016: ['La bicicleta', 'Carlos Vives y Shakira'], 2017: ['Despacito', 'Luis Fonsi y Daddy Yankee'], 2018: ['Lo malo', 'Aitana y Ana Guerra'], 2019: ['Calma', 'Pedro Capó'],
  2020: ['Jerusalema', 'Master KG'], 2021: ['Todo de ti', 'Rauw Alejandro'], 2022: ['Despechá', 'Rosalía'], 2023: ['Flowers', 'Miley Cyrus'],
  2024: ['Si antes te hubiera conocido', 'Karol G'], 2025: ['Superestrella', 'Aitana'],
};
/** Lo que sonaba el año en que alguien de esa edad cumplía 17, contando desde 2027. */
export const alosDiecisiete = (edad: number) => {
  const anio = Math.min(2025, Math.max(1974, 2027 - edad + 17));
  return { anio, cancion: NUMEROS_UNO[anio][0], artista: NUMEROS_UNO[anio][1] };
};
