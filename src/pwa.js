export function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    // In development mode, unregister any active service worker to avoid caching conflicts and reload errors
    if (import.meta.env?.DEV) {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        for (const registration of registrations) {
          registration.unregister();
          console.log('Unregistered development Service Worker:', registration.scope);
        }
      });
      return;
    }

    // In production, register the service worker
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js')
        .then((reg) => {
          console.log('PWA Service Worker registered with scope:', reg.scope);
        })
        .catch((err) => {
          console.warn('PWA Service Worker registration info:', err);
        });
    });
  }
}
