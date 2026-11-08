// FT Equipe · recebe os avisos (relatório novo e prazo de resposta, SQL 105) e abre o sistema no lugar certo.
// Não guarda nada em cache: o sistema continua sempre atualizado. Vai para a raiz do site da equipe como sw.js.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { texto: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.titulo || 'FT Equipe', {
    body: d.texto || '',
    icon: '/equipe-192.png',
    badge: '/equipe-192.png',
    tag: d.tag || 'ft-equipe',
    renotify: true,
    data: { url: d.url || '/' },
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil((async () => {
    const abertas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const doSite = url.startsWith(self.location.origin);
    const w = doSite && abertas.find((x) => x.url.startsWith(self.location.origin));
    if (w) { await w.focus(); try { await w.navigate(url); } catch { /* fica na tela aberta */ } return; }
    await self.clients.openWindow(url);
  })());
});
