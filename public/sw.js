// SW solo para notificaciones push. La versión anterior ('xpeak-v2')
// interceptaba todos los GET y cacheaba cada respuesta sin límite ni
// limpieza entre deploys — la caché crecía sin tope y ralentizaba
// cada carga en los navegadores con push activado. Sin fetch handler
// el SW no toca la red; el activate borra todas las cachés heredadas.
self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('push', e => {
  if (!e.data) return;
  let p;
  try { p = e.data.json(); } catch { p = { title: 'XPEAK', body: e.data.text() }; }
  // Número sobre el icono de la app instalada (iPhone y ordenador; en Android
  // el sistema pone su propio punto). send-push manda el total sin leer y, al
  // abrir la app, AppIconBadge lo ajusta al contador del panel.
  if (typeof p.badge === 'number' && self.navigator.setAppBadge) {
    self.navigator.setAppBadge(p.badge).catch(() => {});
  }
  e.waitUntil(self.registration.showNotification(p.title ?? 'XPEAK', {
    body: p.body ?? '',
    icon: '/favicon.png',
    // Android pinta el badge como silueta: tiene que ser blanco sobre
    // transparente o sale un cuadrado blanco en la barra de estado.
    badge: '/badge-x.png',
    tag: p.tag ?? 'xpeak-default',
    data: { url: p.url ?? '/dashboard' },
    requireInteraction: p.requireInteraction ?? false,
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  // Dirección absoluta y del propio sitio: una relativa o ajena no debe llevar a ningún otro lado.
  let destino;
  try {
    const u = new URL(e.notification.data?.url ?? '/dashboard', self.location.origin);
    destino = u.origin === self.location.origin ? u.href : self.location.origin + '/dashboard';
  } catch { destino = self.location.origin + '/dashboard'; }
  e.waitUntil((async () => {
    const abiertas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const w = abiertas.find(x => x.url.startsWith(self.location.origin));
    if (w) {
      // navigate() falla en algunos navegadores (iPhone) y en pestañas que el SW aún no controla:
      // en ese caso se abre la dirección en una ventana nueva en vez de no hacer nada.
      try {
        await w.focus();
        if (typeof w.navigate === 'function') { await w.navigate(destino); return; }
      } catch { /* sigue abajo */ }
    }
    await self.clients.openWindow(destino);
  })());
});
