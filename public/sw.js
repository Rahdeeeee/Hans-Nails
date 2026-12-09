self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const notificationUrl = new URL(
    event.notification.data?.url || '/admin',
    self.location.origin
  );
  const targetUrl =
    notificationUrl.origin === self.location.origin
      ? notificationUrl.href
      : new URL('/admin', self.location.origin).href;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (clients) => {
      for (const client of clients) {
        if (new URL(client.url).origin !== self.location.origin) continue;
        if (new URL(client.url).pathname !== '/admin') await client.navigate(targetUrl);
        await client.focus();
        return;
      }

      await self.clients.openWindow(targetUrl);
    })
  );
});
