// La página «Tu fiesta» compilada, servida con las mismas cabeceras que pondrá Vercel. node web.mjs
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url'; import { createRequire } from 'node:module';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.join(AQUI, '../..'), DIST = path.join(AQUI, 'web');
const K = JSON.parse(fs.readFileSync(path.join(AQUI, 'claves.json')));
Object.assign(process.env, { VITE_SUPABASE_URL: K.api, VITE_SUPABASE_PUBLISHABLE_KEY: K.ANON });
process.chdir(RAIZ);
const { build, mergeConfig, loadConfigFromFile } = await import(pathToFileURL(createRequire(path.join(RAIZ, 'x.js')).resolve('vite')).href);
const { config } = await loadConfigFromFile({ command: 'build', mode: 'production' });
const c = mergeConfig(config, { build: { outDir: DIST, emptyOutDir: true, copyPublicDir: false }, logLevel: 'warn', configFile: false });
c.build.rollupOptions.input = { 'mi-fiesta': path.join(RAIZ, 'mi-fiesta.html'), contestar: path.join(RAIZ, 'contestar.html') };
await build(c);
const cabs = JSON.parse(fs.readFileSync(path.join(RAIZ, 'vercel.json'))).routes.filter(r => ['/mi-fiesta.html', '/contestar.html'].includes(r.dest));
const T = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2', jpg: 'image/jpeg' };
http.createServer((q, r) => {
  const ruta = new URL(q.url, 'http://l').pathname;
  const cab = cabs.find(x => new RegExp(x.src).test(ruta));
  if (cab) {
    // Solo cambia dónde está la base: aquí, la de pruebas.
    r.writeHead(200, { ...cab.headers, 'Content-Security-Policy': cab.headers['Content-Security-Policy'].replace("connect-src 'self'", `connect-src 'self' ${K.api}`), 'Content-Type': T.html });
    return r.end(fs.readFileSync(path.join(DIST, cab.dest)));
  }
  const f = /^\/(favicon\.ico|images\/)/.test(ruta) ? path.join(RAIZ, 'public', path.normalize(ruta)) : path.join(DIST, path.normalize(ruta));
  if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404, { 'Content-Type': T.html }); return r.end('<p>En local solo están «Tu fiesta» y «Contestar».'); }
  r.writeHead(200, { 'Content-Type': T[f.split('.').pop()] ?? 'application/octet-stream' }); r.end(fs.readFileSync(f));
}).listen(54480, () => console.log('WEB LISTA'));
