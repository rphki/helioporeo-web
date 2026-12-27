/**
 * Loads the list of places for the search. It has several megabytes, so it is not part of what the
 * service worker installs with each version. It has a cache of its own and is loaded only once.
 */
import { dev } from "$app/env";
import { lang, languages } from "./i18n/index.ts";
import { PlaceIndex } from "./placeIndex.ts";
import url from "./places.txt?url";

/** The service worker leaves this cache alone. */
const CACHE = "helioporeo-places";

async function response(): Promise<Response> {
  // Without a cache, for example in private windows, the search still works online.
  const cache = dev ? undefined : await globalThis.caches?.open(CACHE).catch(() => undefined);
  const known = await cache?.match(url, { ignoreVary: true });
  if (known) return known;
  const loaded = await fetch(url);
  if (!loaded.ok) throw new Error(`places: ${loaded.status}`);
  if (cache) {
    try {
      // The address changes with the content, so everything else in there is outdated.
      for (const old of await cache.keys()) await cache.delete(old);
      await cache.put(url, loaded.clone());
    } catch {
      // No space left.
    }
  }
  return loaded;
}

let index: Promise<PlaceIndex> | undefined;

export function placeIndex(): Promise<PlaceIndex> {
  index ??= response()
    .then((r) => r.text())
    .then((text) => new PlaceIndex(text, lang, languages));
  index.catch(() => (index = undefined)); // so that the next call tries again
  return index;
}

/** Loads the list in the background, so that the search works offline. */
export function keepPlacesOffline() {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (!dev && !connection?.saveData) response().then((r) => r.body?.cancel()).catch(() => {});
}
