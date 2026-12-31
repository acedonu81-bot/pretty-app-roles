import { euros } from '@/data/tarifasDj';

/** Precios de fotógrafos con su fuente (consultadas el 31 dic 2026). Ninguna cifra de los artículos se escribe a mano. */
const eur = (n: number) => `${euros(n)} €`;

export const FUENTE_MEDIAS = { nombre: 'boda.es', url: 'https://boda.es/fotografia/cuanto-cuesta-fotografo-boda' };
export const FUENTE_HORAS = { nombre: 'fotografos-de-boda.net', url: 'https://fotografos-de-boda.net/consejos-para-novios/precio-medio-de-un-fotografo-de-bodas-en-espana/' };
export const FUENTE_EXTRAS = { nombre: 'datosde.com', url: 'https://datosde.com/un-fotografo-de-boda' };
export const MEDIA_ESPANA = eur(1500);
export const DIEZ_HORAS = '1.300-1.700 €';
export const MEDIAS = {
  Madrid: eur(1574), Barcelona: eur(1546), Murcia: eur(1401), Sevilla: eur(1383), Valencia: eur(1357), Málaga: eur(1343), Vizcaya: eur(1334), Baleares: eur(1236),
};
export const RANGOS: Partial<Record<keyof typeof MEDIAS, string>> = { Madrid: '684 a 2.570 €', Barcelona: '527 a 2.826 €' };
export const EXTRAS = {
  segundo: { que: 'Segundo fotógrafo', precio: '300-600 €' },
  album: { que: 'Álbum', precio: '200-600 €' },
  preboda: { que: 'Preboda', precio: '150-400 €' },
  video: { que: 'Vídeo', precio: '500-1.500 €' },
  dron: { que: 'Dron', precio: '150-350 €' },
};

export const ALHAMBRA = { precio: eur(141), url: 'https://cdn.juntadeandalucia.es/boja/2025/142/BOJA25-142-00007-10352-01_00323950.pdf', normas: 'https://www.juntadeandalucia.es/boja/2013/110/BOJA13-110-00017-9440-01_00028310.pdf' };
export const ALCAZAR_SEVILLA = { precio: eur(80), url: 'https://alcazarsevilla.org/wp-content/uploads/2025/02/BOP-ORDENANZA-PATRONATO-2025.pdf' };
export const MEZQUITA = { precio: eur(150), url: 'https://www.mezquita-catedraldecordoba.es/site/assets/files/5954/condiciones_filmaciones_2022.pdf' };
export const TEIDE = 'https://www.gobiernodecanarias.org/parquesnacionales/teide/tramites/autorizaciones/index.html';
export const PARK_GUELL = 'https://parkguell.barcelona/en/node/36';

export const COMUNION_FOTO = {
  cronoshare: { nombre: 'Cronoshare', url: 'https://www.cronoshare.com/cuanto-cuesta/reportaje-fotografico-comunion', espana: '130-350 €', madrid: '111-264 €', barcelona20: eur(150) },
  bankinter: { nombre: 'Bankinter', url: 'https://www.bankinter.com/blog/finanzas-personales/cuanto-cuesta-celebrar-comunion', media: eur(300) },
};
