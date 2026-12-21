// Fotos de Wikimedia Commons de las páginas de DJ de Andalucía, con autor y licencia.
export type Foto = { f: string; sitio: string; autor: string; lic: string; pag: string };
export type FotosCiudad = { portada: Foto; tira: Foto[]; cierre: Foto };

const CIUDADES: Record<string, FotosCiudad> = {
  sevilla: {
    portada: { f: "sevilla-portada", sitio: "Plaza de España, Sevilla", autor: "Carlos Delgado", lic: "CC BY-SA 4.0", pag: "Plaza_de_España_(Sevilla)_-_01.jpg" },
    tira: [
      { f: "sevilla-1", sitio: "Las Setas, Sevilla", autor: "Gzzz", lic: "CC BY-SA 4.0", pag: "Metropol_Parasol_2019_(4).jpg" },
      { f: "sevilla-2", sitio: "El Guadalquivir desde Triana", autor: "Gzzz", lic: "CC BY-SA 4.0", pag: "Torre_Sevilla_desde_Puente_de_Triana.jpg" },
      { f: "sevilla-3", sitio: "Plaza de España", autor: "Benjamin Smith", lic: "CC BY-SA 4.0", pag: "Sevilla_-_Plaza_de_España_-_3.jpg" },
    ],
    cierre: { f: "sevilla-cierre", sitio: "El Guadalquivir al atardecer, Sevilla", autor: "Lou Lopez", lic: "CC BY 2.0", pag: "Puente_de_Triana,_Sevilla._Río_Guadalquivir.jpg" },
  },
  malaga: {
    portada: { f: "malaga-portada", sitio: "El puerto y La Malagueta, Málaga", autor: "Danielmlg86", lic: "CC BY-SA 3.0 es", pag: "Muelle_uno_malagueta.JPG" },
    tira: [
      { f: "malaga-1", sitio: "La Feria de Málaga de noche", autor: "Itelchan", lic: "CC BY-SA 4.0", pag: "Feria_de_Malaga_Spain.jpg" },
      { f: "malaga-2", sitio: "Farolillos en el centro", autor: "Mstyslav Chernov", lic: "CC BY-SA 3.0", pag: "Málaga_street_decoration,_Andalusia,_Spain,_Southeastern_Europe-2.jpg" },
      { f: "malaga-3", sitio: "Paseo de la Farola", autor: "Mirokado", lic: "CC BY-SA 4.0", pag: "Paseo_de_la_Farola,_Málaga,_from_Paseo_del_Muelle_Uno.jpg" },
    ],
    cierre: { f: "malaga-cierre", sitio: "La Malagueta desde arriba, Málaga", autor: "Danielmlg86", lic: "CC BY-SA 3.0 es", pag: "Malagueta_muelle_uno.JPG" },
  },
  granada: {
    portada: { f: "granada-portada", sitio: "La Alhambra desde San Nicolás, Granada", autor: "Diego Delso", lic: "CC BY-SA 4.0", pag: "Granada_-_View_from_Mirador_de_San_Nicolás_-_02.jpg" },
    tira: [
      { f: "granada-1", sitio: "El Albaicín", autor: "Bert K", lic: "CC BY 2.0", pag: "El_Albayzín_panorama_(2010).jpg" },
      { f: "granada-2", sitio: "La Alcazaba", autor: "Benjamin Smith", lic: "CC BY-SA 4.0", pag: "Granada_-_View_from_Mirador_de_San_Nicolás_-_01.jpg" },
      { f: "granada-3", sitio: "La Alhambra desde el Albaicín", autor: "Damir Zekhtser", lic: "CC0", pag: "Alhambra_From_Albaicin_(217143095).jpeg" },
    ],
    cierre: { f: "granada-cierre", sitio: "La Alhambra al amanecer, Granada", autor: "Jebulon", lic: "CC0", pag: "Dawn_Charles_V_Palace_Alhambra_Granada_Andalusia_Spain.jpg" },
  },
  cordoba: {
    portada: { f: "cordoba-portada", sitio: "Un patio cordobés lleno de macetas", autor: "Adam Jones", lic: "CC BY-SA 2.0", pag: "Flower-Laden_Patio_-_Cordoba,_Spain.jpg" },
    tira: [
      { f: "cordoba-1", sitio: "Patio en flor", autor: "Dinkum", lic: "CC0", pag: "Patios_of_Cordoba_-_flowers_5.JPG" },
      { f: "cordoba-2", sitio: "Calleja de las Flores", autor: "jorcolma", lic: "CC BY 2.0", pag: "Calleja_de_las_Flores_002.jpg" },
      { f: "cordoba-3", sitio: "Rejas con geranios", autor: "Dinkum", lic: "CC0", pag: "Patios_of_Cordoba_-_flowers_on_windows.JPG" },
    ],
    cierre: { f: "cordoba-cierre", sitio: "Fiesta de los Patios de Córdoba", autor: "Julia Kostecka", lic: "CC BY 2.0", pag: "Córdoba_Spain_-_Fiesta_De_Los_Patios_De_Córdoba_-_2015_(18378583269).jpg" },
  },
  cadiz: {
    portada: { f: "cadiz-portada", sitio: "Playa de La Caleta, Cádiz", autor: "Diego Delso", lic: "CC BY-SA 4.0", pag: "Playa_de_la_Caleta,_Cádiz,_España,_2015-12-08,_DD_53.JPG" },
    tira: [
      { f: "cadiz-1", sitio: "Barcas en La Caleta", autor: "Ymblanter", lic: "CC BY-SA 4.0", pag: "Cádiz_Playa_de_la_Caleta_boats.jpg" },
      { f: "cadiz-2", sitio: "Rocas de Zahara de los Atunes", autor: "Manuel Alejandro Montero Gil", lic: "CC BY 3.0", pag: "Atardecer_En_Zahara_De_Los_Atunes_(67370095).jpeg" },
      { f: "cadiz-3", sitio: "La Caleta y el balneario", autor: "Axel Cotón Gutiérrez", lic: "CC BY-SA 4.0", pag: "Playa_de_la_Caleta_y_antiguo_Balneario_de_la_Palma.jpg" },
    ],
    cierre: { f: "cadiz-cierre", sitio: "Atardecer en Zahara", autor: "Elisamar", lic: "CC BY-SA 4.0", pag: "Colores_de_Zahara.jpg" },
  },
  huelva: {
    portada: { f: "huelva-portada", sitio: "Muelle del Tinto, Huelva", autor: "Calapito", lic: "CC BY-SA 3.0", pag: "Muelle_del_Tinto.JPG" },
    tira: [
      { f: "huelva-1", sitio: "Playa de Matalascañas", autor: "José Luis Filpo Cabana", lic: "CC BY-SA 4.0", pag: "Playa_de_Matalascañas.jpg" },
      { f: "huelva-2", sitio: "Verano en Punta Umbría", autor: "Jose A", lic: "CC BY 2.0", pag: "Día_veraniego_de_playa,_Punta_Umbría.jpg" },
      { f: "huelva-3", sitio: "Torre de la Higuera", autor: "Redrain", lic: "CC BY-SA 4.0", pag: "Torre_de_la_Higuera_(Matalascañas,_Almonte).jpg" },
    ],
    cierre: { f: "huelva-cierre", sitio: "Atardecer en Punta Umbría", autor: "FJavier GómezL", lic: "CC BY-SA 4.0", pag: "Siluetas_contraluz_paseando_en_la_playa_de_Punta_Umbría.jpg" },
  },
};

// La página regional enseña una foto de cada ciudad.
export const FOTOS_ANDALUCIA: Record<string, FotosCiudad> = {
  ...CIUDADES,
  andalucia: {
    portada: CIUDADES.granada.cierre,
    tira: [CIUDADES.sevilla.tira[0], CIUDADES.malaga.tira[0], CIUDADES.cordoba.tira[0], CIUDADES.cadiz.tira[0], CIUDADES.huelva.tira[1], CIUDADES.granada.tira[0]],
    cierre: CIUDADES.cadiz.cierre,
  },
};
