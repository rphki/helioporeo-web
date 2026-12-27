/** The home place and the groups of the user, stored on this device and in backup files. */
import { exampleGroups, guessHome, samePlace, SORTS, type Group, type Place, type Sort } from "./places.ts";
import { load, save } from "./storage.ts";

export interface Backup {
  home: Place;
  groups: Group[];
}

type Unknown = Record<string, unknown> | null | undefined;

function knownTimeZone(timeZone: unknown): boolean {
  try {
    return typeof timeZone === "string" && !!new Intl.DateTimeFormat("en", { timeZone });
  } catch {
    return false;
  }
}

/** Storage and files can hold anything. These functions throw unless everything is complete. */
function readPlace(value: unknown): Place {
  const { name, country, timeZone, lat, lon } = (value as Unknown) ?? {};
  const within = (n: unknown, limit: number) => typeof n === "number" && Math.abs(n) <= limit;
  if (typeof name !== "string" || !name || typeof country !== "string" || !/^[A-Z]{2}$/.test(country)) throw new Error("place");
  if (!knownTimeZone(timeZone) || !within(lat, 90) || !within(lon, 180)) throw new Error("place");
  return { name, country, timeZone, lat, lon } as Place;
}

function readGroups(value: unknown): Group[] {
  if (!Array.isArray(value)) throw new Error("groups");
  const groups = value.map((group: Unknown) => {
    const { id, name, sort, places } = group ?? {};
    if (typeof id !== "string" || typeof name !== "string" || !SORTS.includes(sort as Sort) || !Array.isArray(places)) {
      throw new Error("group");
    }
    return { id, name, sort: sort as Sort, places: places.map(readPlace) };
  });
  if (new Set(groups.map((g) => g.id)).size < groups.length) throw new Error("ids");
  return groups;
}

/** The content of a backup file, or null if it is something else. */
export function readBackup(text: string): Backup | null {
  try {
    const file = JSON.parse(text);
    if (file?.app !== "helioporeo") return null;
    return { home: readPlace(file.home), groups: readGroups(file.groups) };
  } catch {
    return null;
  }
}

function stored<T>(key: string, read: (value: unknown) => T, otherwise: () => T): T {
  try {
    return read(JSON.parse(load(key) ?? "null"));
  } catch {
    return otherwise();
  }
}

export class Library {
  #home = $state.raw(stored("home", readPlace, guessHome));
  #groups = $state.raw(stored("groups", readGroups, () => exampleGroups));

  get home() {
    return this.#home;
  }
  set home(place: Place) {
    this.#home = place;
    save("home", JSON.stringify(place));
  }

  get groups() {
    return this.#groups;
  }
  set groups(groups: Group[]) {
    this.#groups = groups;
    save("groups", JSON.stringify(groups));
  }

  #openId = $state(load("open-group"));

  /** The group whose places are shown. Exactly one is open, if there is any. */
  get open(): Group | undefined {
    return this.#groups.find((g) => g.id === this.#openId) ?? this.#groups[0];
  }

  show(id: string) {
    this.#openId = id;
    save("open-group", id);
  }

  /** Adds an empty group and returns its id. */
  addGroup(): string {
    const id = crypto.randomUUID();
    this.groups = [...this.#groups, { id, name: "", sort: "offset", places: [] }];
    return id;
  }

  changeGroup(id: string, change: Partial<Omit<Group, "id">>) {
    this.groups = this.#groups.map((group) => (group.id === id ? { ...group, ...change } : group));
  }

  removeGroup(id: string) {
    this.groups = this.#groups.filter((group) => group.id !== id);
  }

  addPlace(id: string, place: Place) {
    const group = this.#groups.find((g) => g.id === id);
    if (group && !group.places.some((p) => samePlace(p, place))) this.changeGroup(id, { places: [...group.places, place] });
  }

  backup(): string {
    return JSON.stringify({ app: "helioporeo", version: 1, home: this.#home, groups: this.#groups }, null, 2);
  }

  restore({ home, groups }: Backup) {
    this.home = home;
    this.groups = groups;
  }
}
