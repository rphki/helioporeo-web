/**
 * UI texts. `en.json` is the base language and defines the keys, every other dictionary must have
 * the same ones. `{name}` is a placeholder filled by `t()`.
 */
import de from "./de.json";
import el from "./el.json";
import en from "./en.json";
import es from "./es.json";
import fr from "./fr.json";
import it from "./it.json";
import ja from "./ja.json";
import ko from "./ko.json";
import pt from "./pt.json";

export type MessageKey = keyof typeof en;

const dictionaries = { en, de, fr, es, pt, it, ja, ko, el } satisfies Record<string, Record<MessageKey, string>>;
export type Lang = keyof typeof dictionaries;
export const languages = Object.keys(dictionaries) as Lang[];

/** Primary subtag of a BCP 47 tag if it is a supported language ("de-AT" → "de"). */
function supported(tag: string): Lang | undefined {
  const primary = tag.split("-")[0].toLowerCase();
  return primary in dictionaries ? (primary as Lang) : undefined;
}

/** Picked once, before the first render. */
export const lang: Lang = navigator.languages.map(supported).find((l) => l !== undefined) ?? "en";
document.documentElement.lang = lang;

/** Translated text for `key`, with `{name}` placeholders filled from `params`. */
export function t(key: MessageKey, params: Record<string, string | number> = {}): string {
  return dictionaries[lang][key].replace(/\{(\w+)\}/g, (m, name: string) => (name in params ? String(params[name]) : m));
}
