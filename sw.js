const CACHE_NAME = "burn-journal-shell-v1";
const APP_SHELL = new URL("./index.html", self.registration.scope).href;
const ASSETS = [APP_SHELL, "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((key) => key.startsWith("burn-journal-shell-") && key !== CACHE_NAME)
        .map((key) => caches.delete(key))
    ))
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request).then((response) => {
        const url = new URL(event.request.url);
        const scope = new URL(self.registration.scope);
        if (response.ok && (url.href === APP_SHELL || url.href === scope.href)) {
          event.waitUntil(
            caches.open(CACHE_NAME).then((cache) => cache.put(APP_SHELL, response.clone()))
          );
        }
        return response;
      }).catch(() => caches.match(APP_SHELL))
    );
    return;
  }

  if (new URL(event.request.url).origin === self.location.origin) {
    event.respondWith(caches.match(event.request).then((cached) => cached || fetch(event.request)));
  }
});
