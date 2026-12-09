self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  event.waitUntil(
    (async () => {
      let payload;
      try {
        payload = event.data ? event.data.json() : {};
      } catch (error) {
        console.error('Unable to parse push notification payload.', error);
        return;
      }

      const title =
        typeof payload.title === 'string' && payload.title.trim()
          ? payload.title
          : 'Notifikasi Hans Lash & Nails';

      await self.registration.showNotification(title, {
        body: typeof payload.body === 'string' ? payload.body : '',
        tag: typeof payload.bookingCode === 'string' ? payload.bookingCode : undefined,
        renotify: true,
        vibrate: [200, 100, 200],
        data: {
          url: typeof payload.url === 'string' ? payload.url : '/admin',
          bookingCode:
            typeof payload.bookingCode === 'string' ? payload.bookingCode : null,
        },
      });
    })()
  );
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
