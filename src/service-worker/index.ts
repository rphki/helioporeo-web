/**
 * Service worker: pre-caches the whole app, so it starts and works offline after the first visit.
 *
 * A new build gets a new cache and waits until no page needs the old one or the user reloads,
 * because an open page still loads files of its own version (see `src/lib/serviceWorker.ts`).
 */
import { version } from "$app/env";
import { assets, immutable } from "$app/manifest";
import { self } from "$app/service-worker";

// Caches belong to the origin, which other apps may share. Only touch the ones with this prefix.
const PREFIX = "helioporeo-";
const CACHE = PREFIX + version;
// The list of places is large and rarely changes: src/lib/placeData.ts keeps it over all versions.
const PLACES_CACHE = `${PREFIX}places`;
const isPlaces = (path: string) => /\/places\.[^/]+\.txt$/.test(path);

/** Resolves a path relative to the base path (the scope of this worker). */
const url = (path: string) => new URL(path.replace(/^\//, ""), self.registration.scope).href;
const APP = url("");
const PRECACHE = [
  // The page itself bypasses the HTTP cache, which may still hold the previous version.
  new Request(APP, { cache: "reload" }),
  ...immutable.filter((f) => !isPlaces(f.path)).map((f) => url(f.path)),
  ...assets.map((f) => url(f.path)),
  // Written into the finished build by scripts/licenses.mjs.
  url("third-party-licenses.json"),
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)));
});

self.addEventListener("message", (event) => {
  const message = event.data;
  if (message?.type === "activate" || (message?.type === "page-version" && message.version === version)) {
    event.waitUntil(self.skipWaiting());
  } else if (message?.type === "page-version") {
    event.source?.postMessage({ type: "update" });
  }
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE && k !== PLACES_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      if (request.mode !== "navigate") {
        // The files do not differ by request header, whatever the server says in "Vary".
        return (await cache.match(request, { ignoreVary: true })) ?? fetch(request);
      }
      // The start pages of shared appointments only lead to the app. The browser keeps the part after "#".
      if (/^[a-z]{2}\/$/.test(request.url.slice(APP.length).split("#")[0])) return Response.redirect(APP);
      // The page itself: network first, so an update shows up on the next start.
      try {
        const response = await fetch(request, { cache: "no-cache" });
        if (response.ok) await cache.put(APP, response.clone());
        return response;
      } catch (error) {
        const page = await cache.match(APP);
        if (page) return page;
        throw error;
      }
    })(),
  );
});
