// Writes one small page per language into the finished build, such as "de/index.html". Links to a shared
// appointment lead there. Messengers read its title, text and picture, everybody else goes on to the app.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The finished site, and the folder that `npm run preview` serves.
const FOLDERS = ['build', '.svelte-kit/output/client'];
const TEXTS = 'src/lib/i18n';

const escape = text => text.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
// The same picture as for the app itself, see src/app.html.
const picture = readFileSync('build/index.html', 'utf8').match(/<meta (?:property="og:image|name="twitter:)[^>]*>/g).join('\n    ');

const languages = readdirSync(TEXTS).filter(file => file.endsWith('.json')).map(file => file.slice(0, -5));
for (const lang of languages) {
  const texts = JSON.parse(readFileSync(join(TEXTS, `${lang}.json`), 'utf8'));
  const title = escape(texts['link.title']);
  const description = escape(texts['link.description']);
  const page = `<!doctype html>
<html lang="${lang}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <link rel="icon" href="../favicon.png" />
    <title>${title}</title>
    <meta name="description" content="${description}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Helioporeo" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    ${picture}
    <script>location.replace("../" + location.hash);</script>
  </head>
  <body><a href="../">Helioporeo</a></body>
</html>
`;
  for (const folder of FOLDERS) {
    mkdirSync(join(folder, lang), { recursive: true });
    writeFileSync(join(folder, lang, 'index.html'), page);
  }
}
console.log(`Pages for shared appointments: ${languages.length} languages`);
