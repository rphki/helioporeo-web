/**
 * UI texts. `en.json` is the base language and defines the keys, every other dictionary must have
 * the same ones. `{name}` is a placeholder filled by `t()`.
 */
import { load, save } from "../storage.ts";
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

/** The language that the user chose, or null for the one of the browser. */
export const chosenLang: Lang | null = supported(load("language") ?? "") ?? null;

export const browserLang: Lang = navigator.languages.map(supported).find((l) => l !== undefined) ?? "en";

/** Picked once, before the first render. */
export const lang: Lang = chosenLang ?? browserLang;
document.documentElement.lang = lang;

/** Changes the language for the next start and starts the app again. */
export function chooseLang(choice: Lang | null) {
  save("language", choice ?? "");
  location.reload();
}

/** The name of a language in that language. */
export function langName(l: Lang): string {
  const name = new Intl.DisplayNames(l, { type: "language" }).of(l) ?? l;
  return name.charAt(0).toLocaleUpperCase(l) + name.slice(1);
}

/** Translated text for `key`, with `{name}` placeholders filled from `params`. */
export function t(key: MessageKey, params: Record<string, string | number> = {}): string {
  return dictionaries[lang][key].replace(/\{(\w+)\}/g, (m, name: string) => (name in params ? String(params[name]) : m));
}
