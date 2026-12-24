// Build placeholders are replaced by qa/build-service-worker.mjs.
const VERSION = "66fb3cc1ff2b9f1c";
const FILES = ["./","index.html","manifest.webmanifest","game.js","style.css","cards.png","rogue.png","styles.png","realms.png","neon-hero.webp","neon-logo.webp","icons/apple-touch-icon.png","icons/favicon-32.png","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png","portraits/00.webp","portraits/01.webp","portraits/02.webp","portraits/03.webp","portraits/04.webp","portraits/05.webp","portraits/06.webp","portraits/07.webp","portraits/08.webp","portraits/09.webp","portraits/10.webp","portraits/11.webp","portraits/12.webp","portraits/13.webp","portraits/14.webp","portraits/15.webp","portraits/16.webp","portraits/17.webp","portraits/18.webp","portraits/19.webp","portraits/20.webp"];
const CORE = ["./","game.js?v=fa2f91628534","style.css?v=3ae3bc8b391f","manifest.webmanifest","icons/apple-touch-icon.png","icons/favicon-32.png","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png","neon-hero.webp","neon-logo.webp","portraits/20.webp","styles.png","realms.png"];
const ROOT = self.registration.scope;
const PREFIX = "rogue-app-" + new URL(ROOT).pathname + "-";
const CACHE = PREFIX + VERSION;
const allowed = new Set(FILES.map((file) => new URL(file, ROOT).pathname));
self.addEventListener("install", (event) => {
  // A new worker waits for existing windows to close. Never reload a match.
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(CORE)));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith(PREFIX) && key !== CACHE)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});
self.addEventListener("fetch", (event) => {
  const request = event.request,
    url = new URL(request.url),
    root = new URL(ROOT);
  if (request.method !== "GET" || url.origin !== root.origin) return;
  const navigation =
    request.mode === "navigate" &&
    (url.pathname === root.pathname ||
      url.pathname === root.pathname + "index.html");
  if (!navigation && !allowed.has(url.pathname)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(request, { cache: "no-cache" });
        if (response.ok) {
          // Only static, allowlisted resources are cached. No room responses.
          try {
            await cache.put(
              navigation ? new URL("./", ROOT).href : request,
              response.clone(),
            );
          } catch {}
        }
        return response;
      } catch {
        return (
          (await cache.match(
            navigation ? new URL("./", ROOT).href : request,
          )) || Response.error()
        );
      }
    })(),
  );
});
