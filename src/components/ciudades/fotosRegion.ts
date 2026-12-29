// Fotos de Wikimedia Commons de las páginas de DJ por región, con autor y licencia.
export type Foto = { f: string; sitio: string; autor: string; lic: string; pag: string };
export type FotosCiudad = { portada: Foto; tira: Foto[]; cierre: Foto };

const CIUDADES: Record<string, FotosCiudad> = {
  sevilla: {
    portada: { f: "andalucia/sevilla-portada", sitio: "Plaza de España, Sevilla", autor: "Carlos Delgado", lic: "CC BY-SA 4.0", pag: "Plaza_de_España_(Sevilla)_-_01.jpg" },
    tira: [
      { f: "andalucia/sevilla-1", sitio: "Las Setas, Sevilla", autor: "Gzzz", lic: "CC BY-SA 4.0", pag: "Metropol_Parasol_2019_(4).jpg" },
      { f: "andalucia/sevilla-2", sitio: "El Guadalquivir desde Triana", autor: "Gzzz", lic: "CC BY-SA 4.0", pag: "Torre_Sevilla_desde_Puente_de_Triana.jpg" },
      { f: "andalucia/sevilla-3", sitio: "Plaza de España", autor: "Benjamin Smith", lic: "CC BY-SA 4.0", pag: "Sevilla_-_Plaza_de_España_-_3.jpg" },
    ],
    cierre: { f: "andalucia/sevilla-cierre", sitio: "El Guadalquivir al atardecer, Sevilla", autor: "Lou Lopez", lic: "CC BY 2.0", pag: "Puente_de_Triana,_Sevilla._Río_Guadalquivir.jpg" },
  },
  malaga: {
    portada: { f: "andalucia/malaga-portada", sitio: "El puerto y La Malagueta, Málaga", autor: "Danielmlg86", lic: "CC BY-SA 3.0 es", pag: "Muelle_uno_malagueta.JPG" },
    tira: [
      { f: "andalucia/malaga-1", sitio: "La Feria de Málaga de noche", autor: "Itelchan", lic: "CC BY-SA 4.0", pag: "Feria_de_Malaga_Spain.jpg" },
      { f: "andalucia/malaga-2", sitio: "Farolillos en el centro", autor: "Mstyslav Chernov", lic: "CC BY-SA 3.0", pag: "Málaga_street_decoration,_Andalusia,_Spain,_Southeastern_Europe-2.jpg" },
      { f: "andalucia/malaga-3", sitio: "Paseo de la Farola", autor: "Mirokado", lic: "CC BY-SA 4.0", pag: "Paseo_de_la_Farola,_Málaga,_from_Paseo_del_Muelle_Uno.jpg" },
    ],
    cierre: { f: "andalucia/malaga-cierre", sitio: "La Malagueta desde arriba, Málaga", autor: "Danielmlg86", lic: "CC BY-SA 3.0 es", pag: "Malagueta_muelle_uno.JPG" },
  },
  granada: {
    portada: { f: "andalucia/granada-portada", sitio: "La Alhambra desde San Nicolás, Granada", autor: "Diego Delso", lic: "CC BY-SA 4.0", pag: "Granada_-_View_from_Mirador_de_San_Nicolás_-_02.jpg" },
    tira: [
      { f: "andalucia/granada-1", sitio: "El Albaicín", autor: "Bert K", lic: "CC BY 2.0", pag: "El_Albayzín_panorama_(2010).jpg" },
      { f: "andalucia/granada-2", sitio: "La Alcazaba", autor: "Benjamin Smith", lic: "CC BY-SA 4.0", pag: "Granada_-_View_from_Mirador_de_San_Nicolás_-_01.jpg" },
      { f: "andalucia/granada-3", sitio: "La Alhambra desde el Albaicín", autor: "Damir Zekhtser", lic: "CC0", pag: "Alhambra_From_Albaicin_(217143095).jpeg" },
    ],
    cierre: { f: "andalucia/granada-cierre", sitio: "La Alhambra al amanecer, Granada", autor: "Jebulon", lic: "CC0", pag: "Dawn_Charles_V_Palace_Alhambra_Granada_Andalusia_Spain.jpg" },
  },
  cordoba: {
    portada: { f: "andalucia/cordoba-portada", sitio: "Un patio cordobés lleno de macetas", autor: "Adam Jones", lic: "CC BY-SA 2.0", pag: "Flower-Laden_Patio_-_Cordoba,_Spain.jpg" },
    tira: [
      { f: "andalucia/cordoba-1", sitio: "Patio en flor", autor: "Dinkum", lic: "CC0", pag: "Patios_of_Cordoba_-_flowers_5.JPG" },
      { f: "andalucia/cordoba-2", sitio: "Calleja de las Flores", autor: "jorcolma", lic: "CC BY 2.0", pag: "Calleja_de_las_Flores_002.jpg" },
      { f: "andalucia/cordoba-3", sitio: "Rejas con geranios", autor: "Dinkum", lic: "CC0", pag: "Patios_of_Cordoba_-_flowers_on_windows.JPG" },
    ],
    cierre: { f: "andalucia/cordoba-cierre", sitio: "Fiesta de los Patios de Córdoba", autor: "Julia Kostecka", lic: "CC BY 2.0", pag: "Córdoba_Spain_-_Fiesta_De_Los_Patios_De_Córdoba_-_2015_(18378583269).jpg" },
  },
  cadiz: {
    portada: { f: "andalucia/cadiz-portada", sitio: "Playa de La Caleta, Cádiz", autor: "Diego Delso", lic: "CC BY-SA 4.0", pag: "Playa_de_la_Caleta,_Cádiz,_España,_2015-12-08,_DD_53.JPG" },
    tira: [
      { f: "andalucia/cadiz-1", sitio: "Barcas en La Caleta", autor: "Ymblanter", lic: "CC BY-SA 4.0", pag: "Cádiz_Playa_de_la_Caleta_boats.jpg" },
      { f: "andalucia/cadiz-2", sitio: "Rocas de Zahara de los Atunes", autor: "Manuel Alejandro Montero Gil", lic: "CC BY 3.0", pag: "Atardecer_En_Zahara_De_Los_Atunes_(67370095).jpeg" },
      { f: "andalucia/cadiz-3", sitio: "La Caleta y el balneario", autor: "Axel Cotón Gutiérrez", lic: "CC BY-SA 4.0", pag: "Playa_de_la_Caleta_y_antiguo_Balneario_de_la_Palma.jpg" },
    ],
    cierre: { f: "andalucia/cadiz-cierre", sitio: "Atardecer en Zahara", autor: "Elisamar", lic: "CC BY-SA 4.0", pag: "Colores_de_Zahara.jpg" },
  },
  huelva: {
    portada: { f: "andalucia/huelva-portada", sitio: "Muelle del Tinto, Huelva", autor: "Calapito", lic: "CC BY-SA 3.0", pag: "Muelle_del_Tinto.JPG" },
    tira: [
      { f: "andalucia/huelva-1", sitio: "Playa de Matalascañas", autor: "José Luis Filpo Cabana", lic: "CC BY-SA 4.0", pag: "Playa_de_Matalascañas.jpg" },
      { f: "andalucia/huelva-2", sitio: "Verano en Punta Umbría", autor: "Jose A", lic: "CC BY 2.0", pag: "Día_veraniego_de_playa,_Punta_Umbría.jpg" },
      { f: "andalucia/huelva-3", sitio: "Torre de la Higuera", autor: "Redrain", lic: "CC BY-SA 4.0", pag: "Torre_de_la_Higuera_(Matalascañas,_Almonte).jpg" },
    ],
    cierre: { f: "andalucia/huelva-cierre", sitio: "Atardecer en Punta Umbría", autor: "FJavier GómezL", lic: "CC BY-SA 4.0", pag: "Siluetas_contraluz_paseando_en_la_playa_de_Punta_Umbría.jpg" },
  },
  barcelona: {
    portada: { f: "barcelona/barcelona-portada", sitio: "Arc de Triomf, Barcelona", autor: "C messier", lic: "CC BY-SA 4.0", pag: "Arc_de_Triomf,_Barcelona_2716.jpg" },
    tira: [
      { f: "barcelona/barcelona-1", sitio: "Parc Güell", autor: "Isiwal", lic: "CC BY-SA 3.0", pag: "Barcelona_parc_Güell_la_placa_benches.jpg" },
      { f: "barcelona/barcelona-2", sitio: "Plaza Reial de noche", autor: "Mummelgrummel", lic: "CC BY-SA 4.0", pag: "Barcelona_-_Nacht_-_Placa_Reial_004.jpg" },
      { f: "barcelona/barcelona-3", sitio: "Playa del Somorrostro", autor: "Enric", lic: "CC BY-SA 4.0", pag: "001_Platja_del_Somorrostro_(Barcelona).jpg" },
      { f: "barcelona/barcelona-4", sitio: "Fuente de Montjuïc y plaza España", autor: "Felix König", lic: "CC BY 3.0", pag: "Avinguda_de_la_Reina_Maria_Cristina_2013.jpg" },
    ],
    cierre: { f: "barcelona/barcelona-cierre", sitio: "Atardecer en el Moll de la Fusta, Barcelona", autor: "Enric", lic: "CC BY-SA 4.0", pag: "006_Moll_de_la_Fusta_(Barcelona).jpg" },
  },
  madrid: {
    portada: { f: "madrid/madrid-portada", sitio: "Edificio Metrópolis al atardecer, Madrid", autor: "Armando545", lic: "CC BY-SA 4.0", pag: "Atardecer_en_Madrid_2.jpg" },
    tira: [
      { f: "madrid/madrid-1", sitio: "Cibeles de noche", autor: "ajay_suresh", lic: "CC BY 2.0", pag: "Cybele_Palace_(Palacio_de_Cibeles)_-_Night_(52142126561).jpg" },
      { f: "madrid/madrid-2", sitio: "Barcas en el Retiro", autor: "Carlos Delgado", lic: "CC BY-SA 4.0", pag: "Estanque_del_Parque_del_Retiro_-_01.jpg" },
      { f: "madrid/madrid-3", sitio: "Las Tablas y las Cuatro Torres", autor: "Alberto de Francisco", lic: "CC BY 2.0", pag: "Anochecer_en_Las_Tablas_(17654810741).jpg" },
      { f: "madrid/madrid-4", sitio: "Puerta de Alcalá", autor: "Benjamín Núñez González", lic: "CC BY-SA 4.0", pag: "Puerta_de_Alcalá_por_la_noche,_madrid,_España,_2016_05.jpg" },
    ],
    cierre: { f: "madrid/madrid-cierre", sitio: "La Gran Vía desde el Círculo de Bellas Artes, Madrid", autor: "Felipe Gabaldón", lic: "CC BY 2.0", pag: "Vista_de_Madrid_desde_el_Círculo_de_Bellas_Artes_02.jpg" },
  },
  'torrejon-de-ardoz': {
    portada: { f: "torrejon/torrejon-portada", sitio: "El lago del Parque Europa, Torrejón de Ardoz", autor: "Tiia Monto", lic: "CC BY-SA 3.0", pag: "Parque_de_Europa_4.jpg" },
    tira: [
      { f: "torrejon/torrejon-1", sitio: "Teatro griego del Parque Europa", autor: "Rodelar", lic: "CC BY-SA 4.0", pag: "Parque_Europa,_Torrejón_de_Ardoz,_teatro_griego.jpg" },
      { f: "torrejon/torrejon-2", sitio: "La cascada del Parque Europa", autor: "Rodelar", lic: "CC BY-SA 4.0", pag: "Parque_Europa,_Torrejón_de_Ardoz,_cascada.jpg" },
      { f: "torrejon/torrejon-3", sitio: "Un mural de Torrejón", autor: "Zarateman", lic: "CC BY-SA 4.0", pag: "Torrejón_de_Ardoz_06.jpg" },
      { f: "torrejon/torrejon-4", sitio: "Plaza Europa", autor: "Rodelar", lic: "CC BY-SA 4.0", pag: "Parque_Europa,_Torrejón_de_Ardoz,_plaza_Europa.jpg" },
    ],
    cierre: { f: "torrejon/torrejon-cierre", sitio: "Torrejón y Alcalá de Henares desde el avión", autor: "Emmeff", lic: "CC BY-SA 3.0", pag: "Torrejón_de_Ardoz_&_Alcalá_de_Henares.jpg" },
  },
  coruna: {
    portada: { f: "galicia/coruna-portada", sitio: "Plaza de María Pita de noche, A Coruña", autor: "José Antonio Gil Martínez from Vigo, Spain", lic: "CC BY 2.0", pag: "Plaza_de_María_Pita_(457836204).jpg" },
    tira: [
      { f: "galicia/coruna-1", sitio: "Hogueras de San Juan en Riazor", autor: "Javier Branas", lic: "CC BY 3.0", pag: "Hogueras_de_San_Juan_en_la_playa_de_Riazor_-_panoramio.jpg" },
      { f: "galicia/coruna-2", sitio: "Torre de Hércules", autor: "Arturo Nikolai", lic: "CC BY-SA 2.0", pag: "Parque_de_la_Torre_de_Hercules_(05).jpg" },
      { f: "galicia/coruna-3", sitio: "Galerías de la Marina", autor: "C messier", lic: "CC BY-SA 4.0", pag: "Avenida_da_Mariña,_A_Coruña_2026-08-10_3008.jpg" },
      { f: "galicia/coruna-4", sitio: "Playa de Riazor", autor: "Diego Delso", lic: "CC BY-SA 4.0", pag: "Playa_de_Riazor,_La_Coruña,_España,_2015-09-24,_DD_06.JPG" },
    ],
    cierre: { f: "galicia/coruna-cierre", sitio: "A Coruña al atardecer desde Bastiagueiro", autor: "Jose Luis Cernadas Iglesias", lic: "CC BY 2.0", pag: "A_Coruña_desde_Bastiagueiro._Solpor_2.jpg" },
  },
  vigo: {
    portada: { f: "galicia/vigo-portada", sitio: "Puente de Rande al atardecer, ría de Vigo", autor: "juantiagues", lic: "CC BY-SA 2.0", pag: "Dos_barcas_y_el_puente_(15788227523).jpg" },
    tira: [
      { f: "galicia/vigo-1", sitio: "Luces de Navidad en Vigo", autor: "Contando Estrelas", lic: "CC BY-SA 2.0", pag: "Vigo-_Luces_de_Navidad_2017.jpg" },
      { f: "galicia/vigo-2", sitio: "Playa de Rodas, islas Cíes", autor: "ManuMaldo", lic: "CC BY-SA 4.0", pag: "IslasciesManuMaldo_03.jpg" },
      { f: "galicia/vigo-3", sitio: "Vigo y su puerto", autor: "Zarateman", lic: "CC0", pag: "Vigo_-_Panorámica_01.jpg" },
      { f: "galicia/vigo-4", sitio: "Playa de Samil", autor: "Luis Miguel Bugallo Sánchez (Lmbuga)", lic: "CC BY-SA 4.0", pag: "2018._Samil._Vigo._Galiza.jpg" },
    ],
    cierre: { f: "galicia/vigo-cierre", sitio: "Anochece en Samil, Vigo", autor: "nito", lic: "CC BY 3.0", pag: "Anochece_en_Samil_-_panoramio_-_nito.jpg" },
  },
  santiago: {
    portada: { f: "galicia/santiago-portada", sitio: "Atardecer en el Obradoiro, Santiago de Compostela", autor: "Ramon Canivell", lic: "CC BY-SA 3.0 es", pag: "Atardecer_en_el_Obradoiro.jpg" },
    tira: [
      { f: "galicia/santiago-1", sitio: "Plaza del Obradoiro de noche", autor: "C messier", lic: "CC BY-SA 4.0", pag: "Πλατεία_Ομπραδόριο,_Σαντιάγο_ντε_Κομποστέλα_2026-08-08_2296.jpg" },
      { f: "galicia/santiago-2", sitio: "La catedral entre los árboles", autor: "miketnorton", lic: "CC BY 2.0", pag: "Santiago_de_Compostela2.jpg" },
      { f: "galicia/santiago-3", sitio: "Rúa do Vilar", autor: "Bernardo Baggio", lic: "CC BY 2.0", pag: "Portugal_e_Espanha_DSC04161_(26006719846).jpg" },
      { f: "galicia/santiago-4", sitio: "La catedral desde Belvís", autor: "Luis Miguel Bugallo Sánchez", lic: "CC BY-SA 4.0", pag: "2026._Vista_dende_a_Rúa_de_Belvís-2.jpg" },
    ],
    cierre: { f: "galicia/santiago-cierre", sitio: "Atardecer en Santiago de Compostela", autor: "Sergio Carlos Moreale", lic: "CC BY-SA 3.0", pag: "Atardecer_en_santiago_de_compostela.JPG" },
  },
  ourense: {
    portada: { f: "galicia/ourense-portada", sitio: "Puente del Milenio al anochecer, Ourense", autor: "Gregorio Puga Bailón from A Coruña, Spain", lic: "CC BY 2.0", pag: "Ponte_do_Milenio,_Ourense_(27636947530).jpg" },
    tira: [
      { f: "galicia/ourense-1", sitio: "Puente Romano sobre el Miño", autor: "Roberto Chamoso G", lic: "CC BY-SA 3.0 es", pag: "Puente_Romano-Ponte_Romana_y_Puente_del_Milenio-Ponte_do_Milenio._Ourense..JPG" },
      { f: "galicia/ourense-2", sitio: "Plaza Mayor de Ourense", autor: "JCNazza", lic: "CC BY 3.0", pag: "Orense_-_panoramio_(17).jpg" },
      { f: "galicia/ourense-3", sitio: "Aguas termales de As Burgas", autor: "farrangallo", lic: "CC BY-SA 3.0", pag: "As_Burgas_Ourense_piscina_termal_-_panoramio.jpg" },
      { f: "galicia/ourense-4", sitio: "Viñas de la Ribeira Sacra", autor: "Gabriel Conde Arias-Camison", lic: "CC BY-SA 4.0", pag: "Mirador_Pena_do_Castelo_IMG_2523.jpg" },
    ],
    cierre: { f: "galicia/ourense-cierre", sitio: "El cañón del Sil desde el mirador del Duque", autor: "Gabriel Conde Arias-Camison", lic: "CC BY-SA 4.0", pag: "Mirador_del_Duque_IMG_2529.jpg" },
  },
  valencia: {
    portada: { f: "valencia/valencia-portada", sitio: "Plaza de la Virgen al anochecer, Valencia", autor: "Mihael Grmek", lic: "CC BY-SA 3.0", pag: "Valencia_-_Plaza_de_la_Virgen_01.jpg" },
    tira: [
      { f: "valencia/valencia-1", sitio: "Luces de Fallas en la Malvarrosa", autor: "Simon Burchell", lic: "CC BY-SA 4.0", pag: "Fallas_2023,_Malvarrosa_03.jpg" },
      { f: "valencia/valencia-3", sitio: "Plaza de la Virgen", autor: "Diego Delso", lic: "CC BY-SA 3.0", pag: "Plaza_de_la_Virgen,_Valencia,_España,_2014-06-30,_DD_163.JPG" },
      { f: "valencia/valencia-2", sitio: "Ciudad de las Artes", autor: "orvalrochefort", lic: "CC BY 2.0", pag: "Noche_Ciudad_Artes_Ciencias.jpg" },
      { f: "valencia/valencia-4", sitio: "Playa de la Malvarrosa", autor: "Manuel Martín Vicente", lic: "CC BY 2.0", pag: "Playa_de_la_Malvarrosa_(Valencia)_01.jpg" },
    ],
    cierre: { f: "valencia/valencia-cierre", sitio: "Barcas en la Albufera, Valencia", autor: "Dorieo", lic: "CC BY-SA 4.0", pag: "Atardecer_en_la_Albufera_01.jpg" },
  },
};

// La página regional enseña una foto de cada ciudad.
export const FOTOS_REGION: Record<string, FotosCiudad> = {
  ...CIUDADES,
  andalucia: {
    portada: CIUDADES.granada.cierre,
    tira: [CIUDADES.sevilla.tira[0], CIUDADES.malaga.tira[0], CIUDADES.cordoba.tira[0], CIUDADES.cadiz.tira[0], CIUDADES.huelva.tira[1], CIUDADES.granada.tira[0]],
    cierre: CIUDADES.cadiz.cierre,
  },
  galicia: {
    portada: CIUDADES.coruna.cierre,
    tira: [CIUDADES.coruna.tira[1], CIUDADES.vigo.tira[1], CIUDADES.santiago.tira[0], CIUDADES.ourense.tira[0], CIUDADES.coruna.tira[0], CIUDADES.ourense.tira[3]],
    cierre: CIUDADES.ourense.cierre,
  },
};
