// Muestra local: invitaciones encendidas y NINGÚN envío fuera de este ordenador.
import { mergeConfig } from 'vite';
import base from '../../vite.config.ts';
process.env.VITE_INVITACIONES = '1'; process.env.VITE_INVITACIONES_ANUNCIADAS = '1';
const corte = `(()=>{const fuera=d=>{try{return new URL(d,location.href).origin!==location.origin}catch{return true}};const real=window.fetch.bind(window);window.fetch=(u,o)=>{const d=String(u instanceof Request?u.url:u),m=((o&&o.method)||(u instanceof Request?u.method:'GET')).toUpperCase();if(!['GET','HEAD'].includes(m)&&fuera(d))return Promise.reject(new Error('Muestra local: no se envía nada'));return real(u,o)};navigator.sendBeacon=()=>true;})()`;
export default env => mergeConfig(base(env), { plugins: [{ name: 'muestra', transformIndexHtml: { order: 'pre', handler: () => [{ tag: 'script', children: corte, injectTo: 'head-prepend' }] } }] });
