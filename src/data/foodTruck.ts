/**
 * Lo que publican en su web las empresas que llevan o alquilan un food truck. Leído el 1 ene 2027.
 * Sustituye a las medias de Bodas.net, que es competencia (decisión del 27 dic 2026).
 */
export const DOSCIENTOS_GRAMOS = {
  nombre: '200 Gramos', sitio: 'Canarias', url: 'https://200gramos.com/wp-content/uploads/2022/06/200GR_FOODTRUCK_V3.pdf',
  /** Por persona y con IGIC: con entrantes y sin ellos. El fijo paga viaje, montaje y dos horas de cocineros. */
  menu: 13.5, menuCorto: 9, minimo: 800, fijo: 420, horaExtra: '32,10 €',
};
/** Comida, montaje y servicio incluidos. Sin IVA y «desde». Solo el vehículo: por día y mínimo tres. */
export const TRUCK_ASTURIAS = {
  nombre: 'Food Truck Asturias', sitio: 'Asturias', url: 'https://foodtruckasturias.es/blog/food-truck-para-bodas-asturias.html',
  persona: 15, urlAlquiler: 'https://foodtruckasturias.es/', dia: 80,
};
/** Solo la furgoneta equipada, sin comida ni cocinero. */
export const SOLO_FURGONETA = { nombre: 'AlquilerFoodtruck', sitio: 'Madrid', url: 'https://alquilerfoodtruck.es/alquiler-foodtruck-madrid/', dia: 250 };

export const cuenta200Gramos = (n: number) => Math.max(n * DOSCIENTOS_GRAMOS.menu, DOSCIENTOS_GRAMOS.minimo) + DOSCIENTOS_GRAMOS.fijo;
export const cuentaAsturias = (n: number) => n * TRUCK_ASTURIAS.persona;
