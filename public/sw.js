/* Service worker de Eventos & Papel: solo avisos push y abrir el panel.
   No guarda páginas en caché, para que siempre se vea la última versión. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

// Requerido por algunos navegadores para poder instalar la app; no intercepta nada.
self.addEventListener('fetch', () => {});

self.addEventListener('push', (event) => {
  event.waitUntil(
    self.registration.showNotification('Aviso nuevo en Eventos & Papel', {
      body: 'Alguien pidió una invitación o quiere pagar la suya. Toca para verlo.',
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      tag: 'solicitud-invitacion',
      renotify: true,
      data: { url: '/panel/admin/solicitudes' },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || '/panel/admin/solicitudes', self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if (c.url.startsWith(self.location.origin) && 'focus' in c) {
          c.navigate(target).catch(() => {});
          return c.focus();
        }
      }
      return self.clients.openWindow(target);
    })
  );
});
