// Servidor de la muestra: invitaciones encendidas y NINGÚN envío a la base de datos real.
import { mergeConfig } from 'vite';
import base from '../../vite.config.ts';
process.env.VITE_INVITACIONES = '1'; process.env.VITE_INVITACIONES_ANUNCIADAS = '1';
const corte = `(()=>{const real=window.fetch.bind(window);window.fetch=(u,o)=>{const d=String(u instanceof Request?u.url:u),m=((o&&o.method)||(u instanceof Request?u.method:'GET')).toUpperCase();if(!['GET','HEAD'].includes(m)&&/supabase\\.co/.test(d)&&!/\\/rpc\\//.test(d))return Promise.reject(new Error('Muestra local: no se envía nada'));return real(u,o)}})()`;
export default env => mergeConfig(base(env), { plugins: [{ name: 'muestra', transformIndexHtml: { order: 'pre', handler: () => [{ tag: 'script', children: corte, injectTo: 'head-prepend' }] } }] });
