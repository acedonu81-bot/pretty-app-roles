/** Lo que publican en su web cuatro asesoras de imagen por ir de compras contigo. Leído el 1 ene 2027. */
export const ESTILISTAS = [
  { nombre: 'María Medina', sitio: 'Madrid', url: 'https://mdemedina.com/tarifas/', compras: 160 },
  { nombre: 'De la Joya', sitio: 'Madrid', url: 'https://www.delajoyapersonalshopper.es/tarifas/', compras: 180, cuatroOMas: 310 },
  { nombre: 'Estilo V', sitio: 'Barcelona', url: 'https://www.estilov.com/product/personal-shopper/', compras: 158 },
];
/** María Medina: asesoría completa en su estudio y a domicilio, IVA incluido. */
export const ASESORIA = { estudio: 180, domicilio: 200, online: 100, armario: 180 };
const c = ESTILISTAS.map(e => e.compras);
export const COMPRAS = `${Math.min(...c)}-${Math.max(...c)} €`;
/** Estilismo para una sesión de fotos: dos contratos públicos de Cataluña de 2025, con IVA. */
export const SESION_FOTOS = [
  { que: 'Xarxa Audiovisual Local', precio: 653.4, url: 'https://contractaciopublica.cat/ca/detall-publicacio/f0e3f67d-05cb-4115-b93d-5397d5357e38/300563028' },
  { que: 'Ajuntament de Girona', precio: 666, url: 'https://contractaciopublica.cat/ca/detall-publicacio/258fa333-5dbf-4ac1-ba90-68b1430424ce/300716075' },
];
export const SESION = `${Math.round(SESION_FOTOS[0].precio)}-${SESION_FOTOS[1].precio} €`;
