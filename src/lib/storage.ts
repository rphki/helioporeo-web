/** Settings on this device. The origin may be shared with other apps, hence the prefix. */
const PREFIX = "helioporeo-";

export function load(key: string): string | null {
  try {
    return localStorage.getItem(PREFIX + key);
  } catch {
    return null; // blocked by the browser: the app works without memory
  }
}

export function save(key: string, value: string) {
  try {
    localStorage.setItem(PREFIX + key, value);
  } catch {
    // Blocked or full. The setting is lost with the next start.
  }
}
