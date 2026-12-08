// Service worker de la app de la Brigada: recibe y muestra las notificaciones.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { title: 'Brigada de Emergencias', body: e.data && e.data.text() }; }
  const urgente = d.tag === 'emergencia' || String(d.tag || '').startsWith('aviso');
  e.waitUntil(self.registration.showNotification(d.title || 'Brigada de Emergencias', {
    body: d.body || '',
    tag: d.tag || 'brigada',
    renotify: true,
    requireInteraction: urgente,
    vibrate: urgente ? [400, 150, 400, 150, 400] : [200],
    icon: '/icon-192.png',
    badge: '/badge-96.png',
    data: { url: d.url || '/' }
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) { if ('focus' in c) { c.navigate && c.url !== url ? c.focus() : c.focus(); return; } }
    return self.clients.openWindow(url);
  }));
});
