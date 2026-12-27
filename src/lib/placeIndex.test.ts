import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fold } from "./fold.ts";
import { PlaceIndex } from "./placeIndex.ts";

const languages = ["en", "de", "fr", "es", "pt", "it", "ja", "ko", "el"];
const text = readFileSync(new URL("places.txt", import.meta.url), "utf8");
const index = new PlaceIndex(text, "de", languages);
const names = (query: string) => index.search(query).map((p) => p.name);
const first = (query: string) => {
  const [place] = index.search(query, 1);
  return place && `${place.name}, ${place.region}, ${place.countryName}`;
};

test("fold ignores case, accents and punctuation", () => {
  assert.equal(fold("  São-Paulo "), "sao paulo");
  assert.equal(fold("Xi'an"), "xian");
  assert.equal(fold("St. Gallen"), "st gallen");
});

test("search finds names in other languages and scripts", () => {
  assert.equal(first("wien"), "Wien, Vienna, Österreich");
  for (const query of ["Munich", "münchen", "Muenchen", "monaco di baviera", "ミュンヘン"]) {
    assert.equal(first(query), "München, Bayern, Deutschland", query);
  }
  assert.equal(first("東京"), "Tokio, Tokyo, Japan");
  assert.equal(first("tromso")?.slice(0, 6), "Tromsø");
  assert.equal(first("tromsø")?.slice(0, 6), "Tromsø");
  assert.equal(first("Αθήνα")?.slice(0, 5), "Athen");
});

test("translations belong to the largest city of that name", () => {
  const vienna = index.search("Vienna, United States");
  assert.ok(vienna.length > 0);
  assert.ok(vienna.every((p) => p.name.startsWith("Vienna") && p.country === "US"));
});

test("search understands regions, countries and a part after a comma", () => {
  assert.deepEqual(names("Bayern").slice(0, 2), ["München", "Nürnberg"]);
  assert.deepEqual(names("Österreich").slice(0, 2), ["Wien", "Graz"]);
  assert.deepEqual(names("Autriche").slice(0, 2), ["Wien", "Graz"]);
  assert.equal(first("Paris, Texas"), "Paris, Texas, Vereinigte Staaten");
  assert.equal(first("Paris"), "Paris, Île-de-France, Frankreich");
});

test("search completes beginnings, larger places first", () => {
  assert.equal(names("hambu")[0], "Hamburg");
  assert.equal(names("rio de j")[0], "Rio de Janeiro");
  assert.ok(names("york").includes("New York City"));
});

test("search returns nothing for nothing", () => {
  assert.deepEqual(index.search(""), []);
  assert.deepEqual(index.search(" , "), []);
  assert.deepEqual(index.search("qqqqqq"), []);
});

test("nearest works everywhere, also across the date line and at the poles", () => {
  assert.ok(index.nearest(52.52, 13.41).some((p) => p.name === "Berlin"));
  const [place] = index.nearest(-16.5, -179.99, 1);
  assert.equal(place.country, "FJ");
  assert.ok(place.distance! < 200);
  assert.equal(index.nearest(90, 0).length, 5);
  assert.equal(index.nearest(-90, 0, 1)[0].lat < -50, true);
});
