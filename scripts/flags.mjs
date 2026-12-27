// Writes all country flags into static/flags.svg, one symbol per country code: npm run flags
// A single file loads and caches faster than 250 small ones. Needed after an update of
// country-flag-icons. Flag emojis are no alternative: Chrome on Windows does not show them.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const FOLDER = 'node_modules/country-flag-icons/3x2/';

const symbols = readdirSync(FOLDER).filter(file => /^[A-Z]{2}\.svg$/.test(file)).sort().map(file => {
  const svg = /^\s*<svg[^>]*viewBox="([^"]+)"[^>]*>(.*)<\/svg>\s*$/s.exec(readFileSync(FOLDER + file, 'utf8'));
  if (!svg) throw new Error('Unexpected content in ' + file);
  return `<symbol id="${file.slice(0, 2)}" viewBox="${svg[1]}" preserveAspectRatio="none">${svg[2]}</symbol>`;
});
writeFileSync('static/flags.svg', `<svg xmlns="http://www.w3.org/2000/svg">\n${symbols.join('\n')}\n</svg>\n`);
console.log(`${symbols.length} flags in static/flags.svg`);
