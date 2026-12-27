/**
 * Search in the list of places, written by scripts/places.mjs. After a first line with time zones,
 * regions and translations, every line is a place, sorted by population:
 *
 *   name, country, region, time zone, latitude, longitude, |spelling|spelling|...
 */
import { fold } from "./fold.ts";
import type { Place } from "./places.ts";

export interface FoundPlace extends Place {
  region: string;
  countryName: string;
  /** Distance in km, only for places near a position */
  distance?: number;
}

interface Head {
  timeZones: string[];
  regions: string[];
  cityNames: Record<string, Record<string, string>>;
  regionNames: Record<string, Record<string, string>>;
}

const EARTH_RADIUS = 6371;

export class PlaceIndex {
  #head: Head;
  #lines: string[];
  #lang: string;
  #countryName: Intl.DisplayNames;
  /** Folded names of countries and regions in all languages. */
  #areas = new Map<string, { countries: Set<string>; regions: Set<number> }>();

  /** `lang` is the language of the results, the search understands all `languages`. */
  constructor(text: string, lang: string, languages: readonly string[]) {
    const [head, ...lines] = text.trimEnd().split("\n");
    this.#head = JSON.parse(head) as Head;
    this.#lines = lines;
    this.#lang = lang;
    this.#countryName = new Intl.DisplayNames(lang, { type: "region" });

    const area = (name: string) => {
      const key = fold(name);
      let found = this.#areas.get(key);
      if (!found) this.#areas.set(key, (found = { countries: new Set(), regions: new Set() }));
      return found;
    };
    const countries = new Set(lines.map((line) => line.split("\t", 2)[1]));
    for (const language of languages) {
      const names = new Intl.DisplayNames(language, { type: "region" });
      for (const code of countries) area(names.of(code) ?? code).countries.add(code);
    }
    this.#head.regions.forEach((name, i) => {
      for (const n of [name, ...Object.values(this.#head.regionNames[name] ?? {})]) if (n) area(n).regions.add(i);
    });
  }

  /**
   * Places for a query like "Wien", "Bayern" or "Paris, Texas". First come places with exactly this
   * name, then the largest ones of a region or country, then those that begin with it.
   */
  search(query: string, limit = 10): FoundPlace[] {
    const [name, ...rest] = query.split(",");
    const wanted = fold(name);
    const within = fold(rest.join(" "));
    if (!wanted) return [];

    const area = this.#areas.get(wanted);
    const exact: number[] = [], inArea: number[] = [], begins: number[] = [], word: number[] = [];
    for (let i = 0; i < this.#lines.length && exact.length < limit; i++) {
      const line = this.#lines[i];
      let list: number[] | undefined;
      if (line.includes(wanted)) {
        if (line.includes(`|${wanted}|`)) list = exact;
        else if (line.includes(`|${wanted}`)) list = begins;
        else if (line.includes(` ${wanted}`)) list = word;
      }
      if (area && list !== exact) {
        const [, country, region] = line.split("\t", 3);
        if (area.countries.has(country) || area.regions.has(Number(region))) list = inArea;
      }
      if (list && list.length < limit && this.#usable(i) && (!within || this.#isIn(i, within))) list.push(i);
    }
    return [...exact, ...inArea, ...begins, ...word].slice(0, limit).map((i) => this.#place(i));
  }

  /** The places closest to a position. */
  nearest(lat: number, lon: number, limit = 5): FoundPlace[] {
    const rad = Math.PI / 180;
    const distance = (line: string) => {
      const fields = line.split("\t", 6);
      const lat2 = Number(fields[4]), lon2 = Number(fields[5]);
      const a =
        Math.sin(((lat2 - lat) * rad) / 2) ** 2 +
        Math.cos(lat * rad) * Math.cos(lat2 * rad) * Math.sin(((lon2 - lon) * rad) / 2) ** 2;
      return 2 * EARTH_RADIUS * Math.asin(Math.sqrt(a));
    };
    return this.#lines
      .map((line, i) => ({ i, distance: distance(line) }))
      .sort((a, b) => a.distance - b.distance)
      .filter(({ i }, at) => at < 10 * limit && this.#usable(i))
      .slice(0, limit)
      .map(({ i, distance }) => ({ ...this.#place(i), distance }));
  }

  #usableZones = new Map<string, boolean>();

  /** Browsers do not know time zones that are newer than they are. */
  #usable(i: number): boolean {
    const { timeZone } = this.#place(i);
    let usable = this.#usableZones.get(timeZone);
    if (usable === undefined) {
      try {
        usable = !!new Intl.DateTimeFormat("en", { timeZone });
      } catch {
        usable = false;
      }
      this.#usableZones.set(timeZone, usable);
    }
    return usable;
  }

  /** Whether the region or country of a place begins with `within`, in the language of the results or in English. */
  #isIn(i: number, within: string): boolean {
    const { country, region, countryName } = this.#place(i);
    const original = this.#head.regions[Number(this.#lines[i].split("\t", 3)[2])];
    return (
      [region, original, countryName].some((name) => fold(name).startsWith(within)) ||
      fold(country) === within ||
      !!this.#areas.get(within)?.countries.has(country)
    );
  }

  #place(i: number): FoundPlace {
    const [name, country, regionIndex, zoneIndex, lat, lon] = this.#lines[i].split("\t", 6);
    const region = this.#head.regions[Number(regionIndex)];
    return {
      name: this.#head.cityNames[i]?.[this.#lang] ?? name,
      country,
      timeZone: this.#head.timeZones[Number(zoneIndex)],
      lat: Number(lat),
      lon: Number(lon),
      region: this.#head.regionNames[region]?.[this.#lang] ?? region,
      countryName: this.#countryName.of(country) ?? country,
    };
  }
}
