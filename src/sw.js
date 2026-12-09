import { clientsClaim } from 'workbox-core';
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { getApps, initializeApp } from 'firebase/app';
import { getMessaging, onBackgroundMessage } from 'firebase/messaging/sw';

self.skipWaiting();
clientsClaim();
cleanupOutdatedCaches();

// Precache all assets injected by vite-plugin-pwa (injectManifest)
const manifestEntries = self.__WB_MANIFEST || [];
precacheAndRoute(manifestEntries);

// SPA navigation fallback for client routes (/all-projects, /login, /dashboard)
// Only register when index.html is precached (production build); in dev mode manifestEntries is empty.
const hasPrecachedIndex = manifestEntries.some((entry) => {
  const url = typeof entry === 'string' ? entry : entry?.url;
  return url === '/index.html' || url === 'index.html';
});

if (hasPrecachedIndex) {
  const navigationHandler = createHandlerBoundToURL('/index.html');
  registerRoute(new NavigationRoute(navigationHandler));
}

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

if (
  firebaseConfig.apiKey &&
  firebaseConfig.projectId &&
  firebaseConfig.messagingSenderId &&
  firebaseConfig.appId
) {
  const swApp = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  const messaging = getMessaging(swApp);

  onBackgroundMessage(messaging, (payload) => {
    const title =
      payload?.notification?.title ||
      payload?.data?.title ||
      'New Portfolio Inquiry';
    const body =
      payload?.notification?.body ||
      payload?.data?.body ||
      'You received a new lead from your portfolio contact form.';
    const targetUrl = payload?.data?.url || '/dashboard';

    return self.registration.showNotification(title, {
      body,
      icon: '/web-app-manifest-192x192.png',
      badge: '/favicon-96x96.png',
      tag: payload?.data?.inquiryId || 'portfolio-inquiry',
      data: { url: targetUrl },
    });
  });
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification?.data?.url || '/dashboard';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.navigate?.(targetUrl);
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
