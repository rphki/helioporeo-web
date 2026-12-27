// Writes the list of third-party licenses into the finished build, so it ships with the app and works
// offline. The packages are those whose modules are in the bundle, recorded by the plugin in
// vite.config.ts. Stops at any license that is not in ACCEPTED.
import { lstatSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';

// The finished site, and the folder that `npm run preview` serves.
const FOLDERS = ['build', '.svelte-kit/output/client'];
// Written by the plugin in vite.config.ts.
const BUNDLED = '.svelte-kit/bundled-packages.json';
// Never add GPL, LGPL or an unclear license without asking the maintainer.
const ACCEPTED = ['Apache-2.0', 'MIT', 'ISC', 'BSD-2-Clause', 'BSD-3-Clause', '0BSD'];

// Packages without a license field. Checked by hand against the license file of that version.
const CHECKED = { 'suncalc 1.9.0': 'BSD-2-Clause' };

// Packages that ship without being in the bundle.
const COPIED = ['node_modules/country-flag-icons']; // static/flags.svg
const DATA = [{
  name: 'GeoNames (places in src/lib/zoneCities.json)', version: '', url: 'https://www.geonames.org',
  license: 'CC-BY-4.0', copyright: 'Data from GeoNames, reduced to a selection of places',
  text: 'Creative Commons Attribution 4.0 International: https://creativecommons.org/licenses/by/4.0/legalcode',
}];

const read = path => readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
const json = path => JSON.parse(read(path));

/** The licenses that apply under an SPDX expression, all of them accepted, or null. */
export function chooseLicenses(expression, accepted) {
  const tokens = (expression ?? '').match(/[()]|[^\s()]+/g) ?? [];
  let at = 0;
  const any = () => {
    const options = [all()];
    while (tokens[at] === 'OR') { at++; options.push(all()); }
    return options.find(Boolean) ?? null;
  };
  const all = () => {
    const parts = [one()];
    while (tokens[at] === 'AND') { at++; parts.push(one()); }
    return parts.every(Boolean) ? parts.flat() : null;
  };
  const one = () => {
    if (tokens[at] === '(') {
      at++;
      const inner = any();
      return tokens[at++] === ')' ? inner : null;
    }
    let id = tokens[at++];
    if (tokens[at] === 'WITH') { id += ' WITH ' + tokens[at + 1]; at += 2; }
    return accepted.includes(id) ? [id] : null;
  };
  const chosen = any();
  return at === tokens.length ? chosen : null;
}

/** Copyright lines of a license text, without the placeholders of license templates. */
export function copyrightLines(text) {
  return [...new Set(text.split('\n')
    .map(line => line.replace(/^[\s/*#>-]+|[\s*]+$/g, ''))
    .filter(line => /^(copyright\b|portions copyright|(\(c\)|©) *\d{4})/i.test(line) &&
      /\d{4}|©|\(c\)/i.test(line) && !/yyyy|[<{[]year|<copyright holders?>/i.test(line)))];
}

/** License and notice files of a package. */
function licenseFiles(dir) {
  return readdirSync(dir)
    .filter(file => /^(licen[cs]e|copying|copyright|notice)/i.test(file) && !/\.(spdx|html)$/i.test(file))
    .map(file => join(dir, file))
    .flatMap(path => lstatSync(path).isDirectory() ? readdirSync(path).map(f => join(path, f)) : [path])
    .filter(path => lstatSync(path).isFile())
    .map(path => ({ name: basename(path), text: read(path) }));
}

const isText = {
  'Apache-2.0': text => /Apache License\s+Version 2\.0/.test(text) && /TERMS AND CONDITIONS/.test(text),
  MIT: text => /Permission is hereby granted, free of charge/.test(text),
};

/** The list entry of the package in `dir`. */
export function entry(dir) {
  const pkg = json(join(dir, 'package.json'));
  const name = `${pkg.name} ${pkg.version}`;
  const expression = pkg.license ?? CHECKED[name];
  const chosen = chooseLicenses(expression, ACCEPTED);
  if (!chosen) throw new Error(`License of ${name} is not approved: ${expression ?? 'unknown'}`);
  // Vite's file continues with the licenses of its own build tools, which do not ship.
  const files = licenseFiles(dir).map(f => f.text.split('\n# Licenses of bundled dependencies')[0].trim());
  for (const id of chosen) {
    const found = files.some(text => isText[id]?.(text)) || (files.length === 1 && chosen.length === 1);
    if (!found) throw new Error(`No text of the ${id} license in ${name}`);
  }
  return {
    name: pkg.name,
    version: pkg.version,
    url: `https://www.npmjs.com/package/${pkg.name}/v/${pkg.version}`,
    license: chosen.join(' AND '),
    copyright: [...new Set(files.flatMap(copyrightLines))].join('\n') || pkg.author?.name || pkg.author || 'No copyright notice in the package',
    text: files.join('\n\n' + '-'.repeat(72) + '\n\n'),
  };
}

/** Stores every text once: many packages share the same one. */
export function compact(entries) {
  const texts = [], index = new Map();
  const packages = entries
    .sort((a, b) => a.name.localeCompare(b.name, 'en') || a.version.localeCompare(b.version, 'en'))
    .map(({ text, ...rest }) => {
      if (!index.has(text)) index.set(text, texts.push(text) - 1);
      return { ...rest, text: index.get(text) };
    });
  return { packages, texts };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const list = compact([...[...json(BUNDLED), ...COPIED].map(entry), ...DATA]);
    for (const folder of FOLDERS) writeFileSync(join(folder, 'third-party-licenses.json'), JSON.stringify(list));
    console.log(`Third-party licenses: ${list.packages.length} packages`);
  } catch (error) {
    console.error('Third-party licenses:', error.message);
    process.exitCode = 1;
  }
}
