// Writes the places for the search and the largest city of each time zone:
//   npm run places -- <folder>
// The folder holds two files from https://download.geonames.org/export/dump/: cities5000.txt (from
// cities5000.zip) and admin1CodesASCII.txt. Names in other languages come from exonyms.json.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fold } from '../src/lib/fold.ts';

const folder = process.argv[2];
if (!folder) throw new Error('Usage: npm run places -- <folder with the GeoNames files>');
const table = name => readFileSync(join(folder, name), 'utf8').split('\n').filter(Boolean).map(line => line.split('\t'));

const exonyms = JSON.parse(readFileSync('scripts/exonyms.json', 'utf8'));
// Too new for many browsers. This zone has had the same time since the new one exists.
const SAME_TIME = { 'America/Coyhaique': 'America/Punta_Arenas' };

const cities = table('cities5000.txt').map(([, name, ascii, others, lat, lon, , , country, , region, , , , population, , , timeZone]) => ({
  name, ascii, others: others.split(','), lat: Number(lat).toFixed(3), lon: Number(lon).toFixed(3),
  country, region: `${country}.${region}`, population: Number(population), timeZone: SAME_TIME[timeZone] ?? timeZone,
})).filter(city => city.timeZone).sort((a, b) => b.population - a.population);

/** Position in a list that grows with every new value. */
const indexIn = list => {
  const known = new Map();
  return value => {
    if (!known.has(value)) known.set(value, list.push(value) - 1);
    return known.get(value);
  };
};
const timeZones = [], regionCodes = [];
const zoneIndex = indexIn(timeZones), regionIndex = indexIn(regionCodes);

// The largest city of a name gets the translations: "Wien" is Vienna in Austria, not in Virginia.
const translations = new Map();
for (const [name, translated] of Object.entries(exonyms.cities)) {
  const city = cities.find(c => c.name === name || c.ascii === name);
  if (city) translations.set(city, translated);
}

const lines = cities.map(city => {
  const names = [city.name, city.ascii, ...Object.values(translations.get(city) ?? {}), ...city.others].map(fold).filter(Boolean);
  return [city.name, city.country, regionIndex(city.region), zoneIndex(city.timeZone), Number(city.lat), Number(city.lon),
    `|${[...new Set(names)].join('|')}|`].join('\t');
});

const regionNames = new Map(table('admin1CodesASCII.txt').map(([code, name]) => [code, name]));
const head = {
  timeZones,
  regions: regionCodes.map(code => regionNames.get(code) ?? ''),
  // By the number of the line, counted from 0 after this one.
  cityNames: Object.fromEntries([...translations].map(([city, translated]) => [cities.indexOf(city), translated])),
  regionNames: exonyms.regions,
};
writeFileSync('src/lib/places.txt', [JSON.stringify(head), ...lines].join('\n') + '\n');

const zones = {};
for (const city of cities) {
  zones[city.timeZone] ??= [city.name, city.country, Number(city.lat), Number(city.lon), ...(translations.has(city) ? [translations.get(city)] : [])];
}
const sorted = Object.keys(zones).sort().map(zone => `  ${JSON.stringify(zone)}: ${JSON.stringify(zones[zone])}`);
writeFileSync('src/lib/zoneCities.json', `{\n${sorted.join(',\n')}\n}\n`);
console.log(`${cities.length} places, ${timeZones.length} time zones`);
